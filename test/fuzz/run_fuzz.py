#!/usr/bin/env python3
import argparse
import glob
import os
import platform
import random
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
BENCH_C = ROOT / "benchmark" / "bench_native.c"
BENCH_PY = ROOT / "benchmark" / "bench_python.py"
CODEGEN_C = ROOT / "test" / "codegen" / "suite.c"

FUZZ_C_DRIVER = r"""
#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>

uint32_t tb_check_flash_budget(uint64_t used_bytes, uint64_t limit_bytes);
uint32_t tb_check_sram_budget(uint64_t used_bytes, uint64_t limit_bytes);
uint32_t tb_is_high_memory(uint64_t used_bytes, uint64_t limit_bytes, uint64_t threshold_pct);
uint32_t tb_check_pin_overvoltage(uint32_t voltage_mv, uint32_t logic_voltage_mv);
int64_t tb_memory_delta(uint64_t current_bytes, uint64_t previous_bytes);
uint64_t tb_board_flash_limit(uint32_t board_index);
uint16_t tb_crc16_ccitt(const uint8_t *data, size_t len);

static uint64_t splitmix64(uint64_t *state) {
    uint64_t z = (*state += 0x9E3779B97F4A7C15ull);
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ull;
    z = (z ^ (z >> 27)) * 0x94D049BB133111EBull;
    return z ^ (z >> 31);
}

int main(int argc, char **argv) {
    uint64_t seed = argc > 1 ? strtoull(argv[1], NULL, 10) : 1337ull;
    uint64_t rounds = argc > 2 ? strtoull(argv[2], NULL, 10) : 50000ull;
    uint64_t state = seed;

    uint8_t buf[256];
    for (uint64_t i = 0; i < rounds; ++i) {
        uint64_t used = splitmix64(&state);
        uint64_t limit = splitmix64(&state);
        if ((i & 7u) == 0u) {
            limit = tb_board_flash_limit((uint32_t)(i % 24u));
            used = limit > 0 ? (used % (limit * 2u + 1u)) : used;
        }
        uint32_t flash_ov = tb_check_flash_budget(used, limit);
        if (flash_ov != (used > limit ? 1u : 0u)) {
            fprintf(stderr, "Flash guard invariant violated\n");
            return 2;
        }
        uint32_t sram_ov = tb_check_sram_budget(used, limit);
        if (sram_ov != flash_ov) {
            fprintf(stderr, "SRAM guard invariant violated\n");
            return 3;
        }
        uint32_t hi = tb_is_high_memory(used, limit, (uint64_t)(i % 101u));
        if (used >= limit && hi != 1u) {
            fprintf(stderr, "High-memory invariant violated\n");
            return 4;
        }
        uint32_t mv = (uint32_t)(splitmix64(&state) % 12000u);
        uint32_t rail = (i & 1u) ? 3300u : 5000u;
        uint32_t ov = tb_check_pin_overvoltage(mv, rail);
        if (ov != (mv > rail ? 1u : 0u)) {
            fprintf(stderr, "Over-voltage guard invariant violated\n");
            return 5;
        }
        int64_t delta = tb_memory_delta(used, limit);
        if (used == limit && delta != 0) {
            fprintf(stderr, "Zero delta invariant violated\n");
            return 6;
        }
        size_t n = (size_t)(i % sizeof(buf));
        for (size_t k = 0; k < n; ++k) {
            buf[k] = (uint8_t)(splitmix64(&state) & 0xFFu);
        }
        uint16_t crc_a = tb_crc16_ccitt(buf, n);
        uint16_t crc_b = tb_crc16_ccitt(buf, n);
        if (crc_a != crc_b) {
            fprintf(stderr, "CRC16 determinism violated\n");
            return 7;
        }
    }
    printf("FUZZ_C_OK rounds=%llu seed=%llu\n", (unsigned long long)rounds, (unsigned long long)seed);
    return 0;
}
"""


def parse_checksums(stdout: str) -> dict[str, int]:
    out: dict[str, int] = {}
    for line in stdout.splitlines():
        if not line.startswith("SAMPLE\t"):
            continue
        parts = line.split("\t")
        if len(parts) == 6:
            out[parts[1]] = int(parts[5])
    return out


def resolve_sanitizers(requested: str) -> list[str]:
    if requested == "none":
        return []
    if requested == "auto":
        return ["-fsanitize=address,undefined"] if platform.system() == "Linux" else ["-fsanitize=undefined"]
    return [f"-fsanitize={requested}"]


def sanitizer_env() -> dict[str, str]:
    env = os.environ.copy()
    env.setdefault("ASAN_OPTIONS", "detect_leaks=0:halt_on_error=1")
    env.setdefault("UBSAN_OPTIONS", "print_stacktrace=1:halt_on_error=1")
    return env


def fuzz_sanitized_c(cc: str, san_flags: list[str], seed: int, rounds: int) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        drv = tmp_path / "fuzz_drv.c"
        drv.write_text(FUZZ_C_DRIVER, encoding="utf-8")
        out_bin = tmp_path / "fuzz_drv"
        cmd = [
            cc,
            "-std=c11",
            "-O1",
            "-g",
            *san_flags,
            "-fno-omit-frame-pointer",
            "-Wall",
            "-Wextra",
            "-Werror",
            str(CODEGEN_C),
            str(drv),
            "-o",
            str(out_bin),
        ]
        cproc = subprocess.run(cmd, capture_output=True, text=True)
        if cproc.returncode != 0:
            raise RuntimeError(f"Sanitized fuzz driver compile failed:\n{cproc.stderr}")
        rproc = subprocess.run(
            [str(out_bin), str(seed), str(rounds)],
            capture_output=True,
            text=True,
            env=sanitizer_env(),
        )
        if rproc.returncode != 0:
            raise RuntimeError(f"Sanitized fuzz driver failed:\n{rproc.stdout}\n{rproc.stderr}")
        print(rproc.stdout.strip())


def fuzz_differential_engines(cc: str, san_flags: list[str], seed: int, seed_count: int) -> None:
    rng = random.Random(seed)
    seeds = [rng.randint(1, 0x7FFFFFFF) for _ in range(seed_count)]
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        bench_bin = tmp_path / "bench_san"
        cmd = [
            cc,
            "-std=c11",
            "-O1",
            "-g",
            *san_flags,
            "-fno-omit-frame-pointer",
            "-Wall",
            "-Wextra",
            "-Werror",
            str(BENCH_C),
            "-o",
            str(bench_bin),
        ]
        cproc = subprocess.run(cmd, capture_output=True, text=True)
        if cproc.returncode != 0:
            raise RuntimeError(f"Sanitized bench_native.c compile failed:\n{cproc.stderr}")

        for run_seed in seeds:
            c_out = subprocess.run(
                [str(bench_bin), str(run_seed), "0", "1", "50"],
                capture_output=True,
                text=True,
                env=sanitizer_env(),
                check=True,
            )
            py_out = subprocess.run(
                [sys.executable, str(BENCH_PY), str(run_seed), "0", "1", "50"],
                capture_output=True,
                text=True,
                check=True,
            )
            c_map = parse_checksums(c_out.stdout)
            py_map = parse_checksums(py_out.stdout)
            if c_map != py_map or len(c_map) != 12:
                raise RuntimeError(
                    f"Differential mismatch on fuzz seed {run_seed}: C={c_map} vs Python={py_map}"
                )
        san_label = ",".join(san_flags) if san_flags else "none"
        print(f"FUZZ_DIFF_OK seeds={seed_count} workloads=12 sanitizers={san_label} (C11 == Python3)")


def check_demo_invariants() -> None:
    demos = sorted(glob.glob(str(ROOT / "demo" / "*.blood")))
    if len(demos) < 20:
        raise RuntimeError(f"Expected >= 20 demo firmwares, found {len(demos)}")
    for path in demos:
        text = Path(path).read_text(encoding="utf-8")
        if "MonitorSession.new(" not in text or "stage_image(" not in text:
            raise RuntimeError(f"Demo missing required TinyBlood lifecycle calls: {path}")
    print(f"DEMO_INVARIANTS_OK count={len(demos)}")


def main() -> int:
    parser = argparse.ArgumentParser(description="TinyBlood differential fuzzing & sanitizer suite")
    parser.add_argument("--cc", default="clang", help="C compiler with ASan/UBSan support")
    parser.add_argument("--seed", type=int, default=20261229, help="Master PRNG seed")
    parser.add_argument("--rounds", type=int, default=50000, help="Sanitized C invariant fuzz rounds")
    parser.add_argument("--diff-seeds", type=int, default=12, help="Randomized C vs Python parity seeds")
    parser.add_argument(
        "--sanitizers",
        default="auto",
        help="Sanitizers to enable (auto, address,undefined, undefined, none)",
    )
    args = parser.parse_args()

    san_flags = resolve_sanitizers(args.sanitizers)
    fuzz_sanitized_c(args.cc, san_flags, args.seed, args.rounds)
    fuzz_differential_engines(args.cc, san_flags, args.seed, args.diff_seeds)
    check_demo_invariants()

    step_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if step_summary:
        with open(step_summary, "a", encoding="utf-8") as fh:
            fh.write("\n### Differential Fuzzing & Sanitizers (ASan + UBSan)\n\n")
            fh.write(f"- Sanitized C11 invariant rounds: `{args.rounds}` (seed `{args.seed}`)\n")
            fh.write(f"- Randomized C11 vs Python 3 differential seeds: `{args.diff_seeds}` × 12 workloads (`0` mismatches)\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
