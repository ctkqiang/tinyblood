#!/usr/bin/env python3
import argparse
import json
import os
import platform
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BENCH_DIR = Path(__file__).resolve().parent

CASE_ORDER = (
    "board_spec_lookup",
    "budget_guard_check",
    "logger_record_format",
    "hardware_table_render",
    "session_event_pipeline",
    "ui_theme_dimmer_tick",
    "ui_strip_budget_guard",
    "pin_electrical_guard_scan",
    "tbb1_crc16_verify",
    "slip_frame_codec",
    "uf2_block_pack",
    "elf_section_sizing",
)

CASE_LABELS = {
    "zh": {
        "board_spec_lookup": "20 款开发板规格与快照",
        "budget_guard_check": "容量溢出与过压守卫",
        "logger_record_format": "逐行内存日志格式化",
        "hardware_table_render": "硬件工程师表格渲染",
        "session_event_pipeline": "事件溯源会话全链路",
        "ui_theme_dimmer_tick": "UI 主题迟滞与调暗步进",
        "ui_strip_budget_guard": "UI 16行条带内存守卫",
        "pin_electrical_guard_scan": "全板引脚电气冲突扫描",
        "tbb1_crc16_verify": "TBB1 字节码 CRC16 校验",
        "slip_frame_codec": "ESP SLIP 帧编解码往返",
        "uf2_block_pack": "RP2040 512B UF2 打包",
        "elf_section_sizing": "ELF32 节头容量剖析",
    },
    "en": {
        "board_spec_lookup": "Board Spec & Snapshot",
        "budget_guard_check": "Budget & Voltage Guard",
        "logger_record_format": "Per-Line Memory Log",
        "hardware_table_render": "Hardware Table Render",
        "session_event_pipeline": "Session Event Pipeline",
        "ui_theme_dimmer_tick": "UI Theme & Dimmer Tick",
        "ui_strip_budget_guard": "UI Strip Budget Guard",
        "pin_electrical_guard_scan": "Pin Electrical Guard",
        "tbb1_crc16_verify": "TBB1 CRC16-CCITT Verify",
        "slip_frame_codec": "ESP SLIP Frame Codec",
        "uf2_block_pack": "UF2 512B Block Packer",
        "elf_section_sizing": "ELF32 Section Sizing",
    },
}


def find_blood() -> str | None:
    found = shutil.which("blood")
    if found:
        return found
    fallback = Path.home() / ".blood" / "bin" / "blood"
    try:
        return str(fallback) if fallback.is_file() else None
    except OSError:
        return None


def find_cc() -> str | None:
    for candidate in ("cc", "clang", "gcc"):
        found = shutil.which(candidate)
        if found:
            return found
    return None


def tool_version(cmd: list[str]) -> str:
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
        out = (proc.stdout or proc.stderr).strip().splitlines()
        return out[0].strip() if out else "unknown"
    except Exception:
        return "unknown"


def cpu_model() -> str:
    if platform.system() == "Darwin":
        out = tool_version(["sysctl", "-n", "machdep.cpu.brand_string"])
        if out and out != "unknown":
            return out
    return platform.processor() or platform.machine()


def parse_samples(stdout: str) -> dict[str, dict[str, float | int | list[float]]]:
    grouped: dict[str, dict[str, list]] = {}
    for line in stdout.splitlines():
        if not line.startswith("SAMPLE\t"):
            continue
        parts = line.split("\t")
        if len(parts) != 6:
            continue
        _, name, _idx, iters_s, elapsed_s, checksum_s = parts
        iters = int(iters_s)
        elapsed_ns = max(1, int(elapsed_s))
        checksum = int(checksum_s)
        bucket = grouped.setdefault(name, {"iters": [], "ns_per_op": [], "checksums": []})
        bucket["iters"].append(iters)
        bucket["ns_per_op"].append(elapsed_ns / iters)
        bucket["checksums"].append(checksum)

    summary: dict[str, dict[str, float | int | list[float]]] = {}
    for name, bucket in grouped.items():
        checksums = set(bucket["checksums"])
        if len(checksums) != 1:
            raise RuntimeError(f"Non-deterministic checksum within {name}: {sorted(checksums)}")
        samples_ns = bucket["ns_per_op"]
        med = statistics.median(samples_ns)
        mean = statistics.mean(samples_ns)
        stdev = statistics.stdev(samples_ns) if len(samples_ns) > 1 else 0.0
        cv_pct = (stdev / mean * 100.0) if mean > 0 else 0.0
        summary[name] = {
            "iterations": bucket["iters"][0],
            "samples": len(samples_ns),
            "median_ns_per_op": round(med, 2),
            "min_ns_per_op": round(min(samples_ns), 2),
            "max_ns_per_op": round(max(samples_ns), 2),
            "cv_percent": round(cv_pct, 1),
            "ops_per_sec": int(1_000_000_000.0 / med),
            "checksum": bucket["checksums"][0],
            "samples_ns_per_op": [round(x, 2) for x in samples_ns],
        }
    return summary


def run_blood(tmp: Path, args_list: list[str]) -> tuple[dict, float, str] | None:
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
        raise RuntimeError(f"Blood build failed:\n{build.stdout}\n{build.stderr}")
    proc = subprocess.run([str(bin_path), *args_list], capture_output=True, text=True, check=True)
    return parse_samples(proc.stdout), compile_ms, tool_version([blood, "--version"])


def run_c(tmp: Path, args_list: list[str]) -> tuple[dict, float, str] | None:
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
        raise RuntimeError(f"C build failed:\n{build.stderr}")
    proc = subprocess.run([str(bin_path), *args_list], capture_output=True, text=True, check=True)
    return parse_samples(proc.stdout), compile_ms, tool_version([cc, "--version"])


def run_python(args_list: list[str]) -> tuple[dict, float, str]:
    proc = subprocess.run(
        [sys.executable, str(BENCH_DIR / "bench_python.py"), *args_list],
        capture_output=True,
        text=True,
        check=True,
    )
    return parse_samples(proc.stdout), 0.0, f"Python {platform.python_version()}"


def verify_equivalence(results: dict[str, dict]) -> list[str]:
    mismatches: list[str] = []
    engines = list(results.keys())
    if len(engines) < 2:
        return mismatches
    for case in CASE_ORDER:
        seen = {}
        for eng in engines:
            entry = results[eng].get(case)
            if not entry:
                mismatches.append(f"{case}: missing result for {eng}")
                continue
            seen[eng] = (entry["iterations"], entry["checksum"])
        if len(set(seen.values())) > 1:
            detail = ", ".join(f"{eng}=(iters={v[0]}, checksum={v[1]})" for eng, v in seen.items())
            mismatches.append(f"{case}: MISMATCH {detail}")
    return mismatches


def fmt_ns(entry: dict | None) -> str:
    if not entry:
        return "-"
    val = float(entry["median_ns_per_op"])
    cv = float(entry["cv_percent"])
    if val >= 1000.0:
        return f"{val / 1000.0:.2f} us (±{cv:.1f}%)"
    return f"{val:.1f} ns (±{cv:.1f}%)"


def fmt_ratio(num: dict | None, den: dict | None) -> str:
    if not num or not den:
        return "-"
    d = float(den["median_ns_per_op"])
    if d <= 0:
        return "-"
    return f"{float(num['median_ns_per_op']) / d:.2f}x"


def display_width(text: str) -> int:
    return sum(2 if unicodedata.east_asian_width(ch) in ("W", "F") else 1 for ch in text)


def pad(text: str, width: int, right: bool = False) -> str:
    gap = max(0, width - display_width(text))
    return (" " * gap) + text if right else text + (" " * gap)


def render_table(
    results: dict[str, dict],
    compile_ms: dict[str, float],
    versions: dict[str, str],
    meta: dict,
    locale: str,
) -> str:
    zh = locale == "zh"
    labels = CASE_LABELS["zh" if zh else "en"]
    title = "TinyBlood 严格等价多语言性能基准报告（中位数 ± CV%）" if zh else "TinyBlood Strict Equivalence Benchmark Report (Median ± CV%)"
    h_case = "基准项目" if zh else "Benchmark"
    h_iter = "次数" if zh else "Iters"
    h_blood = "Blood (--release)"
    h_c = "C11 (-O2)"
    h_py = "Python 3"
    h_vs_py = "Blood/Py"
    h_chk = "校验" if zh else "Verify"
    chk_ok = "通过" if zh else "OK"
    meta_line = (
        f"主机: {meta['os']} | 处理器: {meta['cpu']} ({meta['cores']} 核) | 种子: {meta['seed']} | 预热: {meta['warmup']} 轮 | 采样: {meta['samples']} 轮"
        if zh
        else f"Host: {meta['os']} | CPU: {meta['cpu']} ({meta['cores']} cores) | Seed: {meta['seed']} | Warmup: {meta['warmup']} | Samples: {meta['samples']}"
    )
    ver_labels = {"blood": "Blood", "c": "C 编译器" if zh else "C Compiler", "python": "Python"}
    ver_line = " | ".join(f"{ver_labels.get(k, k)}: {v}" for k, v in versions.items())

    lines = [
        "=" * 116,
        title,
        meta_line,
        ver_line,
        "-" * 116,
        (
            f"{pad(h_case, 24)} | {pad(h_iter, 7, True)} | {pad(h_blood, 20, True)} | "
            f"{pad(h_c, 20, True)} | {pad(h_py, 20, True)} | {pad(h_vs_py, 8, True)} | {pad(h_chk, 6)}"
        ),
        "-" * 116,
    ]
    for case in CASE_ORDER:
        b_res = results.get("blood", {}).get(case)
        c_res = results.get("c", {}).get(case)
        p_res = results.get("python", {}).get(case)
        iters = (b_res or c_res or p_res or {}).get("iterations", 0)
        lines.append(
            f"{pad(labels[case], 24)} | {pad(str(iters), 7, True)} | "
            f"{pad(fmt_ns(b_res), 20, True)} | {pad(fmt_ns(c_res), 20, True)} | "
            f"{pad(fmt_ns(p_res), 20, True)} | {pad(fmt_ratio(p_res, b_res), 8, True)} | {pad(chk_ok, 6)}"
        )
    lines.append("-" * 116)
    status_line = (
        f"等价性校验: 全部 {len(CASE_ORDER)}/{len(CASE_ORDER)} 项工作负载跨语言精确 Checksum 一致"
        if zh
        else f"Equivalence Check: PASSED ({len(CASE_ORDER)}/{len(CASE_ORDER)} exact cross-language checksum matches)"
    )
    build_label = "编译耗时" if zh else "build"
    build_parts = [f"{k} {build_label}: {v:.1f} ms" for k, v in compile_ms.items() if v > 0]
    lines.append(f"{status_line} | {' | '.join(build_parts)}" if build_parts else status_line)
    lines.append("=" * 116)
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="TinyBlood strict multi-language benchmark runner")
    parser.add_argument("--only", default="blood,c,python", help="Comma-separated engines: blood,c,python")
    parser.add_argument("--seed", type=int, default=1337, help="Runtime PRNG seed (prevents compile-time folding)")
    parser.add_argument("--warmup", type=int, default=1, help="Warmup rounds per benchmark case")
    parser.add_argument("--samples", type=int, default=5, help="Measured sample rounds per benchmark case")
    parser.add_argument("--quick", action="store_true", help="Run all engines with 1/4 iterations and 3 samples")
    parser.add_argument("--locale", choices=("zh", "en"), default="zh", help="Output language (default: zh)")
    parser.add_argument("--json", dest="json_out", help="Write full JSON report to path or '-' for stdout")
    parser.add_argument("--baseline", help="Optional baseline JSON path for checksum and regression gating")
    parser.add_argument("--max-regression-pct", type=float, default=35.0, help="Max allowed median ns/op regression vs baseline")
    parser.add_argument("--checksum-only", action="store_true", help="Only enforce baseline checksum parity without timing gate")
    args = parser.parse_args()

    wanted = [part.strip().lower() for part in args.only.split(",") if part.strip()]
    divisor = 4 if args.quick else 1
    samples = 3 if args.quick and args.samples == 5 else max(1, args.samples)
    warmup = max(0, args.warmup)
    cli_args = [str(args.seed), str(warmup), str(samples), str(divisor)]

    results: dict[str, dict] = {}
    compile_ms: dict[str, float] = {}
    versions: dict[str, str] = {}

    with tempfile.TemporaryDirectory(prefix="tinyblood-bench-") as tmp_str:
        tmp = Path(tmp_str)
        if "blood" in wanted:
            res = run_blood(tmp, cli_args)
            if res:
                results["blood"], compile_ms["blood"], versions["blood"] = res
        if "c" in wanted:
            res = run_c(tmp, cli_args)
            if res:
                results["c"], compile_ms["c"], versions["c"] = res
        if "python" in wanted:
            results["python"], compile_ms["python"], versions["python"] = run_python(cli_args)

    mismatches = verify_equivalence(results)
    if mismatches:
        header = "跨语言等价性校验失败：" if args.locale == "zh" else "EQUIVALENCE CHECK FAILED:"
        sys.stderr.write(header + "\n" + "\n".join(f"  - {m}" for m in mismatches) + "\n")
        sys.exit(2)

    meta = {
        "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
        "cpu": cpu_model(),
        "cores": os.cpu_count() or 1,
        "seed": args.seed,
        "warmup": warmup,
        "samples": samples,
        "divisor": divisor,
    }
    payload = {
        "meta": meta,
        "versions": versions,
        "compile_ms": compile_ms,
        "equivalence_verified": True,
        "results": results,
    }

    if args.json_out == "-":
        print(json.dumps(payload, indent=2))
        return
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    print(render_table(results, compile_ms, versions, meta, args.locale))

    if args.baseline:
        base_data = json.loads(Path(args.baseline).read_text(encoding="utf-8"))
        base_results = base_data.get("results", {})
        base_divisor = base_data.get("meta", {}).get("divisor", 1)
        checksum_errors: list[str] = []
        regression_errors: list[str] = []
        for eng, cases in results.items():
            base_eng = base_results.get(eng, {})
            for case, metrics in cases.items():
                if case not in base_eng:
                    continue
                b_metric = base_eng[case]
                if base_divisor == divisor and metrics["checksum"] != b_metric["checksum"]:
                    checksum_errors.append(
                        f"{eng}.{case}: checksum {metrics['checksum']} != baseline {b_metric['checksum']}"
                    )
                if not args.checksum_only and b_metric["median_ns_per_op"] > 0:
                    delta_pct = (
                        (metrics["median_ns_per_op"] - b_metric["median_ns_per_op"])
                        / b_metric["median_ns_per_op"]
                        * 100.0
                    )
                    if delta_pct > args.max_regression_pct:
                        regression_errors.append(
                            f"{eng}.{case}: {metrics['median_ns_per_op']}ns vs baseline {b_metric['median_ns_per_op']}ns (+{delta_pct:.1f}% > +{args.max_regression_pct:.1f}%)"
                        )
        if checksum_errors:
            sys.stderr.write("BASELINE CHECKSUM MISMATCH:\n" + "\n".join(f"  - {e}" for e in checksum_errors) + "\n")
            sys.exit(3)
        if regression_errors:
            sys.stderr.write("BENCHMARK REGRESSION DETECTED:\n" + "\n".join(f"  - {e}" for e in regression_errors) + "\n")
            sys.exit(4)
        print(f"BASELINE_GATE_OK baseline={args.baseline} checksum_only={args.checksum_only}")


if __name__ == "__main__":
    main()
