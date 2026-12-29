#!/usr/bin/env python3
import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

CODEGEN_DIR = Path(__file__).resolve().parent
SUITE_SRC = CODEGEN_DIR / "suite.c"
BASELINES_DIR = CODEGEN_DIR / "baselines"

TARGETS = (
    "x86_64-unknown-none-elf",
    "aarch64-unknown-none-elf",
    "thumbv7em-none-eabihf",
)

EXPECTED_SYMBOLS = (
    "tb_check_flash_budget",
    "tb_check_sram_budget",
    "tb_is_high_memory",
    "tb_check_pin_overvoltage",
    "tb_memory_delta",
    "tb_board_flash_limit",
    "tb_crc16_ccitt",
)

FORBIDDEN_CALLS = (
    "memcpy",
    "memset",
    "memmove",
    "malloc",
    "free",
    "printf",
    "abort",
)

ORACLE_HARNESS_C = r"""
#include <inttypes.h>
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

uint32_t tb_check_flash_budget(uint64_t used_bytes, uint64_t limit_bytes);
uint32_t tb_check_sram_budget(uint64_t used_bytes, uint64_t limit_bytes);
uint32_t tb_is_high_memory(uint64_t used_bytes, uint64_t limit_bytes, uint64_t threshold_pct);
uint32_t tb_check_pin_overvoltage(uint32_t voltage_mv, uint32_t logic_voltage_mv);
int64_t tb_memory_delta(uint64_t current_bytes, uint64_t previous_bytes);
uint64_t tb_board_flash_limit(uint32_t board_index);
uint16_t tb_crc16_ccitt(const uint8_t *data, size_t len);

int main(void) {
    uint64_t acc = 0x9E3779B97F4A7C15ull;

    const uint64_t mem_pairs[][2] = {
        {0ull, 0ull},
        {1ull, 0ull},
        {0ull, 1ull},
        {32256ull, 32256ull},
        {32257ull, 32256ull},
        {4194304ull, 4194304ull},
        {20971520ull, 4194304ull},
        {UINT64_MAX - 1ull, UINT64_MAX},
        {UINT64_MAX, UINT64_MAX - 1ull},
        {UINT64_MAX, UINT64_MAX},
    };
    for (size_t i = 0; i < sizeof(mem_pairs) / sizeof(mem_pairs[0]); ++i) {
        uint32_t f = tb_check_flash_budget(mem_pairs[i][0], mem_pairs[i][1]);
        uint32_t s = tb_check_sram_budget(mem_pairs[i][0], mem_pairs[i][1]);
        uint32_t h = tb_is_high_memory(mem_pairs[i][0], mem_pairs[i][1], 80u);
        int64_t d = tb_memory_delta(mem_pairs[i][0], mem_pairs[i][1]);
        printf("MEM %" PRIu64 " %" PRIu64 " -> f=%u s=%u h=%u d=%" PRId64 "\n",
               mem_pairs[i][0], mem_pairs[i][1], f, s, h, d);
        acc ^= ((uint64_t)f << 32) ^ ((uint64_t)s << 16) ^ (uint64_t)h ^ (uint64_t)d;
        acc *= 1099511628211ull;
    }

    const uint32_t volt_pairs[][2] = {
        {0u, 3300u}, {3299u, 3300u}, {3300u, 3300u}, {3301u, 3300u},
        {4950u, 3300u}, {4950u, 5000u}, {5001u, 5000u}, {UINT32_MAX, 5000u},
    };
    for (size_t i = 0; i < sizeof(volt_pairs) / sizeof(volt_pairs[0]); ++i) {
        uint32_t ov = tb_check_pin_overvoltage(volt_pairs[i][0], volt_pairs[i][1]);
        printf("VOLT %u %u -> %u\n", volt_pairs[i][0], volt_pairs[i][1], ov);
        acc ^= (uint64_t)ov + (uint64_t)i;
        acc *= 1099511628211ull;
    }

    for (uint32_t b = 0; b <= 22; ++b) {
        uint64_t lim = tb_board_flash_limit(b);
        printf("BOARD %u -> %" PRIu64 "\n", b, lim);
        acc ^= lim + b;
        acc *= 1099511628211ull;
    }

    const uint8_t payload1[] = "123456789";
    const uint8_t payload2[] = "TinyBlood-ESP32-C3-Telemetry-Frame-v1";
    const uint8_t payload3[] = {0x00, 0xFF, 0x55, 0xAA, 0x10, 0x21};
    uint16_t c1 = tb_crc16_ccitt(payload1, 9);
    uint16_t c2 = tb_crc16_ccitt(payload2, sizeof(payload2) - 1);
    uint16_t c3 = tb_crc16_ccitt(payload3, sizeof(payload3));
    uint16_t c4 = tb_crc16_ccitt(payload1, 0);
    if (c1 != 0x29B1u) {
        fprintf(stderr, "CRC16-CCITT check value mismatch: got 0x%04X expected 0x29B1\n", c1);
        return 2;
    }
    printf("CRC 0x%04X 0x%04X 0x%04X 0x%04X\n", c1, c2, c3, c4);
    acc ^= ((uint64_t)c1 << 48) ^ ((uint64_t)c2 << 32) ^ ((uint64_t)c3 << 16) ^ c4;
    printf("ORACLE_DIGEST 0x%016" PRIX64 "\n", acc);
    return 0;
}
"""


def compiler_version(cc: str) -> str:
    proc = subprocess.run([cc, "--version"], capture_output=True, text=True, check=True)
    return proc.stdout.strip().splitlines()[0]


def strip_comment(line: str, target: str) -> str:
    if target.startswith("x86_64"):
        idx = line.find("#")
    elif target.startswith("aarch64"):
        idx = line.find("//")
    else:
        idx = line.find("@")
    if idx >= 0:
        return line[:idx].rstrip()
    return line.rstrip()


def normalize_assembly(raw_asm: str, target: str) -> str:
    drop_prefixes = (
        ".file",
        ".ident",
        ".addrsig",
        ".section\t.note",
        ".section .note",
        ".build_version",
        ".eabi_attribute",
        ".p2align",
        ".align",
        ".size",
        ".type",
        ".globl",
        ".text",
        ".syntax",
        ".cpu",
        ".fpu",
        ".code",
        ".thumb_func",
        ".fnstart",
        ".fnend",
        ".cantunwind",
        ".pad",
        ".save",
        ".setfp",
        ".cfi_",
    )
    out_lines: list[str] = []
    for raw in raw_asm.splitlines():
        cleaned = strip_comment(raw, target)
        stripped = cleaned.strip()
        if not stripped:
            continue
        if any(stripped.startswith(pref) for pref in drop_prefixes):
            continue
        if stripped.startswith(".Lfunc_end"):
            continue
        if re.match(r"^[A-Za-z_][A-Za-z0-9_]*:$", stripped):
            if out_lines:
                out_lines.append("")
            out_lines.append(stripped)
        elif re.match(r"^\.?L[A-Za-z0-9_.$]+:$", stripped):
            out_lines.append(stripped)
        else:
            collapsed = re.sub(r"\s+", " ", stripped)
            out_lines.append(f"  {collapsed}")
    return "\n".join(out_lines) + "\n"


def parse_functions(norm_asm: str) -> dict[str, list[str]]:
    funcs: dict[str, list[str]] = {}
    current: str | None = None
    for line in norm_asm.splitlines():
        if re.match(r"^[A-Za-z_][A-Za-z0-9_]*:$", line):
            current = line[:-1]
            funcs[current] = []
        elif current is not None and line.startswith("  "):
            funcs[current].append(line.strip())
    return funcs


def compile_target_asm(cc: str, target: str, out_dir: Path) -> str:
    asm_path = out_dir / f"{target}.raw.s"
    cmd = [
        cc,
        f"--target={target}",
        "-std=c11",
        "-O2",
        "-ffreestanding",
        "-fno-builtin",
        "-fno-ident",
        "-fomit-frame-pointer",
        "-fno-asynchronous-unwind-tables",
        "-fno-unwind-tables",
        "-fno-stack-protector",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-S",
        str(SUITE_SRC),
        "-o",
        str(asm_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Compilation failed for {target}:\n{proc.stderr}")
    return normalize_assembly(asm_path.read_text(encoding="utf-8"), target)


def build_manifest(target: str, cc_ver: str, norm_asm: str) -> dict:
    funcs = parse_functions(norm_asm)
    fn_summary = {}
    for sym in EXPECTED_SYMBOLS:
        insns = funcs.get(sym, [])
        mnemonics = sorted({line.split()[0] for line in insns if line})
        fn_summary[sym] = {
            "instruction_count": len(insns),
            "max_instruction_budget": max(len(insns) + 12, int(len(insns) * 1.5)),
            "mnemonics": mnemonics,
        }
    return {
        "target": target,
        "compiler_baseline": cc_ver,
        "expected_symbols": list(EXPECTED_SYMBOLS),
        "forbidden_calls": list(FORBIDDEN_CALLS),
        "functions": fn_summary,
    }


def check_invariants(target: str, norm_asm: str, manifest: dict) -> list[str]:
    errors: list[str] = []
    funcs = parse_functions(norm_asm)
    for sym in manifest["expected_symbols"]:
        if sym not in funcs:
            errors.append(f"[{target}] missing exported symbol: {sym}")
            continue
        insns = funcs[sym]
        if not insns:
            errors.append(f"[{target}] empty instruction body for symbol: {sym}")
            continue
        spec = manifest["functions"][sym]
        max_budget = spec["max_instruction_budget"]
        if len(insns) > max_budget:
            errors.append(
                f"[{target}] codegen bloat in {sym}: {len(insns)} insns > budget {max_budget}"
            )
        joined = "\n".join(insns)
        for forbidden in manifest["forbidden_calls"]:
            if re.search(rf"\b{re.escape(forbidden)}\b", joined):
                errors.append(
                    f"[{target}] forbidden external call '{forbidden}' emitted in {sym}"
                )
    return errors


def run_differential_oracle(cc: str) -> str:
    outputs: dict[str, str] = {}
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        harness = tmp_path / "oracle_main.c"
        harness.write_text(ORACLE_HARNESS_C, encoding="utf-8")
        exe_suffix = ".exe" if os.name == "nt" else ""
        for opt in ("-O0", "-O2", "-Os"):
            bin_path = tmp_path / f"oracle_{opt.lstrip('-')}{exe_suffix}"
            compile_cmd = [
                cc,
                "-std=c11",
                opt,
                "-Wall",
                "-Wextra",
                "-Werror",
                str(SUITE_SRC),
                str(harness),
                "-o",
                str(bin_path),
            ]
            cproc = subprocess.run(compile_cmd, capture_output=True, text=True)
            if cproc.returncode != 0:
                raise RuntimeError(f"Oracle compile failed ({opt}):\n{cproc.stderr}")
            rproc = subprocess.run([str(bin_path)], capture_output=True, text=True)
            if rproc.returncode != 0:
                raise RuntimeError(f"Oracle run failed ({opt}):\n{rproc.stderr}")
            outputs[opt] = rproc.stdout

    baseline_out = outputs["-O0"]
    for opt in ("-O2", "-Os"):
        if outputs[opt] != baseline_out:
            diff = "\n".join(
                difflib.unified_diff(
                    baseline_out.splitlines(),
                    outputs[opt].splitlines(),
                    fromfile="oracle(-O0)",
                    tofile=f"oracle({opt})",
                    lineterm="",
                )
            )
            raise RuntimeError(f"Silent miscompilation detected between -O0 and {opt}:\n{diff}")
    digest_line = [ln for ln in baseline_out.splitlines() if ln.startswith("ORACLE_DIGEST")][-1]
    return digest_line


def main() -> int:
    parser = argparse.ArgumentParser(description="TinyBlood cross-target codegen baseline verifier")
    parser.add_argument("--cc", default="clang", help="Compiler executable (default: clang)")
    parser.add_argument(
        "--target",
        action="append",
        choices=TARGETS,
        help="Target triple to check (repeatable; defaults to all targets)",
    )
    parser.add_argument("--update", action="store_true", help="Regenerate committed baseline files")
    parser.add_argument(
        "--strict-asm",
        action="store_true",
        help="Fail on any normalized assembly diff even across different compiler versions",
    )
    parser.add_argument("--oracle-only", action="store_true", help="Run only -O0/-O2/-Os oracle")
    parser.add_argument("--capture-dir", type=Path, help="Optional directory to write generated .s files")
    args = parser.parse_args()

    cc_ver = compiler_version(args.cc)
    print(f"Compiler: {cc_ver}")

    digest = run_differential_oracle(args.cc)
    print(f"Differential Oracle (-O0 == -O2 == -Os): PASS ({digest})")
    if args.oracle_only:
        return 0

    selected_targets = tuple(args.target) if args.target else TARGETS
    BASELINES_DIR.mkdir(parents=True, exist_ok=True)
    if args.capture_dir:
        args.capture_dir.mkdir(parents=True, exist_ok=True)

    summary_rows: list[str] = []
    had_failure = False

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        for target in selected_targets:
            norm_asm = compile_target_asm(args.cc, target, tmp_path)
            if args.capture_dir:
                (args.capture_dir / f"{target}.generated.s").write_text(norm_asm, encoding="utf-8")

            base_s = BASELINES_DIR / f"{target}.base.s"
            manifest_path = BASELINES_DIR / f"{target}.manifest.json"

            if args.update:
                base_s.write_text(norm_asm, encoding="utf-8")
                manifest = build_manifest(target, cc_ver, norm_asm)
                manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
                print(f"UPDATED baseline: {base_s.relative_to(CODEGEN_DIR.parent.parent)}")
                continue

            if not base_s.is_file() or not manifest_path.is_file():
                print(f"FAIL [{target}]: missing baseline files; run with --update first", file=sys.stderr)
                had_failure = True
                continue

            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            inv_errors = check_invariants(target, norm_asm, manifest)
            if inv_errors:
                for err in inv_errors:
                    print(f"FAIL {err}", file=sys.stderr)
                had_failure = True

            expected_asm = base_s.read_text(encoding="utf-8")
            same_asm = norm_asm == expected_asm
            same_compiler = manifest.get("compiler_baseline") == cc_ver

            if same_asm:
                status = "EXACT MATCH"
                print(f"PASS [{target}]: exact normalized assembly match ({len(norm_asm.splitlines())} lines)")
            else:
                diff = "\n".join(
                    difflib.unified_diff(
                        expected_asm.splitlines(),
                        norm_asm.splitlines(),
                        fromfile=str(base_s.name),
                        tofile=f"{target}.generated.s",
                        lineterm="",
                    )
                )
                if args.strict_asm or same_compiler:
                    status = "ASM DRIFT (FAILED)"
                    print(f"FAIL [{target}]: normalized assembly drifted from committed baseline!\n{diff}", file=sys.stderr)
                    had_failure = True
                else:
                    status = "INVARIANTS OK (CROSS-VERSION DIFF)"
                    print(
                        f"WARN [{target}]: compiler differs ({manifest.get('compiler_baseline')} vs {cc_ver}); "
                        f"structural invariants passed. Diff preview:\n{diff[:1600]}"
                    )

            funcs = parse_functions(norm_asm)
            total_insns = sum(len(v) for v in funcs.values())
            summary_rows.append(f"| `{target}` | {len(funcs)} | {total_insns} | {status} |")

    step_summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if step_summary and summary_rows:
        with open(step_summary, "a", encoding="utf-8") as fh:
            fh.write("\n### Cross-Target Codegen Baseline Verification\n\n")
            fh.write(f"- Compiler: `{cc_ver}`\n")
            fh.write(f"- Differential Oracle (`-O0 == -O2 == -Os`): `{digest}`\n\n")
            fh.write("| Target Triple | Symbols | Instructions | Result |\n")
            fh.write("|---|---:|---:|---|\n")
            for row in summary_rows:
                fh.write(row + "\n")

    return 1 if had_failure else 0


if __name__ == "__main__":
    raise SystemExit(main())
