#!/usr/bin/env python3
import argparse
import os
import platform
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent


def resolve_compiler(preferred: str | None) -> str:
    candidates = [preferred] if preferred else []
    candidates.extend(["clang", "gcc", "cc"])
    for cand in candidates:
        if cand and shutil.which(cand):
            return cand
    raise RuntimeError("No supported C compiler found (tried clang, gcc, cc).")


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile and execute TinyBlood native binaries across platforms.")
    parser.add_argument("--cc", default=None, help="Preferred C compiler (auto-detected if omitted)")
    parser.add_argument("--seed", type=int, default=1337)
    args = parser.parse_args()

    cc = resolve_compiler(args.cc)
    exe_suffix = ".exe" if os.name == "nt" else ""

    with tempfile.TemporaryDirectory() as tmp:
        bench_bin = Path(tmp) / f"tinyblood_bench_native{exe_suffix}"
        compile_cmd = [
            cc,
            "-O2",
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            str(ROOT / "benchmark" / "bench_native.c"),
            "-o",
            str(bench_bin),
        ]
        cproc = subprocess.run(compile_cmd, capture_output=True, text=True)
        if cproc.returncode != 0:
            print(f"Native compile failed on {platform.system()} ({cc}):\n{cproc.stderr}", file=sys.stderr)
            return 1

        bproc = subprocess.run(
            [str(bench_bin), str(args.seed), "1", "1", "20"],
            capture_output=True,
            text=True,
        )
        if bproc.returncode != 0:
            print(f"Native binary execution failed:\n{bproc.stderr}", file=sys.stderr)
            return 1

        cases_seen: dict[str, int] = {}
        for line in bproc.stdout.splitlines():
            parts = line.split("\t")
            if len(parts) == 6 and parts[0] == "SAMPLE":
                case_name = parts[1]
                iters = int(parts[3])
                elapsed_ns = int(parts[4])
                checksum = int(parts[5])
                if iters <= 0 or elapsed_ns < 0 or checksum == 0:
                    print(f"Invalid native sample row: {line}", file=sys.stderr)
                    return 1
                cases_seen[case_name] = checksum

        expected_cases = {
            "board_spec_lookup",
            "budget_guard_check",
            "logger_record_format",
            "hardware_table_render",
            "session_event_pipeline",
            "ui_theme_dimmer_tick",
            "ui_strip_budget_guard",
            "pin_electrical_guard_scan",
        }
        if not expected_cases.issubset(cases_seen):
            print(f"Missing native benchmark cases: {sorted(expected_cases - set(cases_seen))}", file=sys.stderr)
            return 1

        serial_obj = Path(tmp) / "tb_serial.o"
        serial_cmd = [
            cc,
            "-O2",
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-c",
            str(ROOT / "native" / "tb_serial.c"),
            "-o",
            str(serial_obj),
        ]
        sproc = subprocess.run(serial_cmd, capture_output=True, text=True)
        if sproc.returncode != 0:
            print(f"native/tb_serial.c compile failed on {platform.system()} ({cc}):\n{sproc.stderr}", file=sys.stderr)
            return 1

        vm_bin = Path(tmp) / f"tb_vm_c_smoke{exe_suffix}"
        vm_cmd = [
            cc,
            "-O2",
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            f"-I{ROOT / 'firmware' / 'esp-idf' / 'main'}",
            str(ROOT / "test" / "test_vm_c_smoke.c"),
            "-o",
            str(vm_bin),
        ]
        vcproc = subprocess.run(vm_cmd, capture_output=True, text=True)
        if vcproc.returncode != 0:
            print(f"test_vm_c_smoke.c compile failed on {platform.system()} ({cc}):\n{vcproc.stderr}", file=sys.stderr)
            return 1
        vrproc = subprocess.run([str(vm_bin)], capture_output=True, text=True)
        if vrproc.returncode != 0 or "TB_VM_C_SMOKE_OK" not in vrproc.stdout:
            print(f"test_vm_c_smoke execution failed:\n{vrproc.stdout}\n{vrproc.stderr}", file=sys.stderr)
            return 1

    oracle_proc = subprocess.run(
        [sys.executable, str(ROOT / "test" / "codegen" / "verify_codegen.py"), "--cc", cc, "--oracle-only"],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    if oracle_proc.returncode != 0 or "0x1BC8CD0E63102078" not in oracle_proc.stdout:
        print(f"Oracle verification failed:\n{oracle_proc.stdout}\n{oracle_proc.stderr}", file=sys.stderr)
        return 1

    unit_proc = subprocess.run(
        [sys.executable, str(ROOT / "test" / "test_ci_automation.py")],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    if unit_proc.returncode != 0:
        print(f"Cross-platform unit tests failed:\n{unit_proc.stdout}\n{unit_proc.stderr}", file=sys.stderr)
        return 1

    print(
        f"CROSS_PLATFORM_OK os={platform.system()} arch={platform.machine()} "
        f"compiler={cc} bench_cases={len(cases_seen)} serial_ffi=ok vm_c=ok oracle=0x1BC8CD0E63102078"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
