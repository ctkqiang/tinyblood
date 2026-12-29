#!/usr/bin/env python3
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BENCH_DIR = Path(__file__).resolve().parent

CASE_ORDER = (
    "board_spec_lookup",
    "budget_guard_check",
    "logger_record_format",
    "hardware_table_render",
    "session_event_pipeline",
)

CASE_LABELS = {
    "zh": {
        "board_spec_lookup": "20 款开发板规格与快照",
        "budget_guard_check": "容量溢出与过压守卫",
        "logger_record_format": "逐行内存日志格式化",
        "hardware_table_render": "硬件工程师表格渲染",
        "session_event_pipeline": "事件溯源会话全链路",
    },
    "en": {
        "board_spec_lookup": "Board Spec & Snapshot",
        "budget_guard_check": "Budget & Voltage Guard",
        "logger_record_format": "Per-Line Memory Log",
        "hardware_table_render": "Hardware Table Render",
        "session_event_pipeline": "Session Event Pipeline",
    },
}


def find_blood() -> str | None:
    found = shutil.which("blood")
    if found:
        return found
    fallback = Path.home() / ".blood" / "bin" / "blood"
    return str(fallback) if fallback.is_file() else None


def find_cc() -> str | None:
    for candidate in ("cc", "clang", "gcc"):
        found = shutil.which(candidate)
        if found:
            return found
    return None


def parse_metrics(stdout: str) -> dict[str, dict[str, float | int]]:
    metrics: dict[str, dict[str, float | int]] = {}
    for line in stdout.splitlines():
        if not line.startswith("BENCH\t"):
            continue
        parts = line.split("\t")
        if len(parts) != 5:
            continue
        _, name, iters_s, elapsed_s, checksum_s = parts
        iters = int(iters_s)
        elapsed_ns = max(1, int(elapsed_s))
        ns_per_op = elapsed_ns / iters
        ops_per_sec = (iters * 1_000_000_000.0) / elapsed_ns
        metrics[name] = {
            "iterations": iters,
            "elapsed_ms": round(elapsed_ns / 1_000_000.0, 3),
            "ns_per_op": round(ns_per_op, 1),
            "ops_per_sec": int(ops_per_sec),
            "checksum": int(checksum_s),
        }
    return metrics


def run_blood(tmp: Path) -> tuple[dict[str, dict[str, float | int]], float] | None:
    blood = find_blood()
    if not blood:
        return None
    bin_path = tmp / "bench_blood"
    t0 = time.perf_counter()
    build = subprocess.run(
        [blood, "build", "--release", "tinyblood.benchmark.main", "-o", str(bin_path)],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    compile_ms = round((time.perf_counter() - t0) * 1000.0, 1)
    if build.returncode != 0:
        sys.stderr.write(f"[blood build failed]\n{build.stdout}\n{build.stderr}\n")
        return None
    proc = subprocess.run([str(bin_path)], capture_output=True, text=True, check=True)
    return parse_metrics(proc.stdout), compile_ms


def run_c(tmp: Path, scale: float) -> tuple[dict[str, dict[str, float | int]], float] | None:
    cc = find_cc()
    if not cc:
        return None
    bin_path = tmp / "bench_c"
    t0 = time.perf_counter()
    build = subprocess.run(
        [cc, "-O2", "-std=c11", "-Wall", "-Wextra", "-Werror", str(BENCH_DIR / "bench_native.c"), "-o", str(bin_path)],
        capture_output=True,
        text=True,
    )
    compile_ms = round((time.perf_counter() - t0) * 1000.0, 1)
    if build.returncode != 0:
        sys.stderr.write(f"[c build failed]\n{build.stderr}\n")
        return None
    proc = subprocess.run([str(bin_path), str(scale)], capture_output=True, text=True, check=True)
    return parse_metrics(proc.stdout), compile_ms


def run_python(scale: float) -> tuple[dict[str, dict[str, float | int]], float]:
    proc = subprocess.run(
        [sys.executable, str(BENCH_DIR / "bench_python.py"), str(scale)],
        capture_output=True,
        text=True,
        check=True,
    )
    return parse_metrics(proc.stdout), 0.0


def fmt_ns(entry: dict[str, float | int] | None) -> str:
    if not entry:
        return "-"
    val = float(entry["ns_per_op"])
    if val >= 1000.0:
        return f"{val / 1000.0:.2f} us"
    return f"{val:.1f} ns"


def fmt_speedup(base: dict[str, float | int] | None, target: dict[str, float | int] | None) -> str:
    if not base or not target:
        return "-"
    t_ns = float(target["ns_per_op"])
    if t_ns <= 0:
        return "-"
    ratio = float(base["ns_per_op"]) / t_ns
    return f"{ratio:.1f}x"


def display_width(text: str) -> int:
    return sum(2 if ord(ch) >= 128 else 1 for ch in text)


def pad(text: str, width: int, right: bool = False) -> str:
    gap = max(0, width - display_width(text))
    return (" " * gap) + text if right else text + (" " * gap)


def render_table(
    results: dict[str, dict[str, dict[str, float | int]]],
    compile_ms: dict[str, float],
    locale: str,
) -> str:
    zh = locale == "zh"
    labels = CASE_LABELS["zh" if zh else "en"]
    title = "TinyBlood 多语言性能基准报告" if zh else "TinyBlood Multi-Language Benchmark Report"
    h_case = "基准项目" if zh else "Benchmark"
    h_iter = "次数" if zh else "Iters"
    h_blood = "Blood (--release)"
    h_c = "C (-O2)"
    h_py = "Python 3"
    h_vs = "Blood vs Py"

    lines = [
        "=" * 94,
        f"{title}",
        "-" * 94,
        (
            f"{pad(h_case, 26)} | {pad(h_iter, 8, True)} | {pad(h_blood, 17, True)} | "
            f"{pad(h_c, 11, True)} | {pad(h_py, 11, True)} | {pad(h_vs, 11, True)}"
        ),
        "-" * 94,
    ]
    for case in CASE_ORDER:
        b_res = results.get("blood", {}).get(case)
        c_res = results.get("c", {}).get(case)
        p_res = results.get("python", {}).get(case)
        iters = (b_res or c_res or p_res or {}).get("iterations", 0)
        lines.append(
            f"{pad(labels[case], 26)} | {pad(str(iters), 8, True)} | "
            f"{pad(fmt_ns(b_res), 17, True)} | {pad(fmt_ns(c_res), 11, True)} | "
            f"{pad(fmt_ns(p_res), 11, True)} | {pad(fmt_speedup(p_res, b_res), 11, True)}"
        )
    lines.append("-" * 94)
    meta_parts = []
    if "blood" in compile_ms:
        meta_parts.append(f"Blood build: {compile_ms['blood']:.1f} ms")
    if "c" in compile_ms:
        meta_parts.append(f"C build: {compile_ms['c']:.1f} ms")
    if meta_parts:
        lines.append(" | ".join(meta_parts))
    lines.append("=" * 94)
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="TinyBlood clean multi-language benchmark runner")
    parser.add_argument("--only", default="blood,c,python", help="Comma-separated engines: blood,c,python")
    parser.add_argument("--quick", action="store_true", help="Run C and Python at 0.25x scale for faster smoke runs")
    parser.add_argument("--locale", choices=("zh", "en"), default="zh", help="Output language (default: zh)")
    parser.add_argument("--json", dest="json_out", help="Write JSON report to file path or '-' for stdout")
    args = parser.parse_args()

    wanted = {part.strip().lower() for part in args.only.split(",") if part.strip()}
    scale = 0.25 if args.quick else 1.0
    results: dict[str, dict[str, dict[str, float | int]]] = {}
    compile_ms: dict[str, float] = {}

    with tempfile.TemporaryDirectory(prefix="tinyblood-bench-") as tmp_str:
        tmp = Path(tmp_str)
        if "blood" in wanted:
            res = run_blood(tmp)
            if res:
                results["blood"], compile_ms["blood"] = res
        if "c" in wanted:
            res = run_c(tmp, scale)
            if res:
                results["c"], compile_ms["c"] = res
        if "python" in wanted:
            results["python"], compile_ms["python"] = run_python(scale)

    payload = {
        "compile_ms": compile_ms,
        "results": results,
    }
    if args.json_out == "-":
        print(json.dumps(payload, indent=2))
        return
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    print(render_table(results, compile_ms, args.locale))


if __name__ == "__main__":
    main()
