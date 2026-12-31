#!/usr/bin/env bash
set -euo pipefail

BENCH_LOCALE="${BENCH_LOCALE:-en}"
BENCH_SEED="${BENCH_SEED:-1337}"
BENCH_QUICK="${BENCH_QUICK:-true}"
BENCH_OUT_DIR="${BENCH_OUT_DIR:-.}"
BENCH_JSON="${BENCH_JSON:-${BENCH_OUT_DIR}/benchmark-report.json}"
BENCH_SUMMARY="${BENCH_SUMMARY:-${BENCH_OUT_DIR}/benchmark-summary.txt}"
BENCH_MARKDOWN="${BENCH_MARKDOWN:-${BENCH_OUT_DIR}/benchmark-report.md}"
BENCH_METRICS="${BENCH_METRICS:-${BENCH_OUT_DIR}/benchmark-metrics.txt}"

mkdir -p "${BENCH_OUT_DIR}" "$(dirname "${BENCH_JSON}")" "$(dirname "${BENCH_SUMMARY}")" "$(dirname "${BENCH_MARKDOWN}")" "$(dirname "${BENCH_METRICS}")"

ARGS=(
  --locale "${BENCH_LOCALE}"
  --seed "${BENCH_SEED}"
  --json "${BENCH_JSON}"
  --baseline benchmark/baseline.json
  --checksum-only
)
if [ "${BENCH_QUICK}" = "true" ]; then
  ARGS+=(--quick)
fi

python3 benchmark/run.py "${ARGS[@]}" | tee "${BENCH_SUMMARY}"

python3 - "${BENCH_JSON}" "${BENCH_MARKDOWN}" "${BENCH_METRICS}" "benchmark/baseline.json" <<'PY'
import json
import os
import pathlib
import sys

report_path = pathlib.Path(sys.argv[1])
md_path = pathlib.Path(sys.argv[2])
metrics_path = pathlib.Path(sys.argv[3])
baseline_path = pathlib.Path(sys.argv[4])

data = json.loads(report_path.read_text(encoding="utf-8"))
baseline = json.loads(baseline_path.read_text(encoding="utf-8")) if baseline_path.is_file() else {}
base_results = baseline.get("results", {})

meta = data.get("meta", {})
versions = data.get("versions", {})
results = data.get("results", {})
engines = list(results.keys())
cases = list(next(iter(results.values())).keys()) if engines else []

commit_sha = (
    os.environ.get("GITHUB_SHA")
    or os.environ.get("CI_COMMIT_SHA")
    or "local"
)[:12]
branch_name = (
    os.environ.get("GITHUB_REF_NAME")
    or os.environ.get("CI_COMMIT_REF_NAME")
    or "local"
)
platform_name = (
    "GitHub Actions" if os.environ.get("GITHUB_ACTIONS") == "true"
    else "GitLab CI" if os.environ.get("GITLAB_CI") == "true"
    else "Local"
)

def fmt_ns(ns: float) -> str:
    if ns >= 1000.0:
        return f"{ns / 1000.0:.2f} us"
    return f"{ns:.1f} ns"

lines: list[str] = [
    "### TinyBlood Strict Equivalence Benchmark Report",
    "",
    f"- **Platform**: `{platform_name}` · **Branch**: `{branch_name}` · **Commit**: `{commit_sha}`",
    f"- **Host**: `{meta.get('os', 'unknown')}` · **CPU**: `{meta.get('cpu', 'unknown')}` ({meta.get('cores', '?')} cores)",
    f"- **Seed**: `{meta.get('seed')}` · **Engines**: `{', '.join(engines)}` · **Equivalence**: `{'PASSED' if data.get('equivalence_verified') else 'FAILED'}` ({len(cases)}/{len(cases)} workloads)",
]
if versions:
    ver_summary = " · ".join(f"{k}: `{v}`" for k, v in versions.items())
    lines.append(f"- **Toolchains**: {ver_summary}")
lines.append("")

cols = ["Workload"] + [f"{eng} (median ± CV%)" for eng in engines]
if "c" in results and "python" in results:
    cols.append("C11 vs Py3")
if "blood" in results and "python" in results:
    cols.append("Blood vs Py3")
cols.append("Baseline Checksum")

lines.append("| " + " | ".join(cols) + " |")
lines.append("|" + "|".join("---" if i == 0 else "---:" for i in range(len(cols))) + "|")

metric_lines: list[str] = [
    "# HELP tinyblood_bench_median_ns_per_op Median nanoseconds per operation for TinyBlood benchmark workloads",
    "# TYPE tinyblood_bench_median_ns_per_op gauge",
    "# HELP tinyblood_bench_cv_percent Coefficient of variation percentage for TinyBlood benchmark workloads",
    "# TYPE tinyblood_bench_cv_percent gauge",
    "# HELP tinyblood_bench_ops_per_sec Median operations per second for TinyBlood benchmark workloads",
    "# TYPE tinyblood_bench_ops_per_sec gauge",
]

for case in cases:
    row = [f"`{case}`"]
    for eng in engines:
        m = results[eng][case]
        med = float(m["median_ns_per_op"])
        cv = float(m["cv_percent"])
        ops = int(m.get("ops_per_sec", 0))
        row.append(f"{fmt_ns(med)} (±{cv:.1f}%)")
        metric_lines.append(
            f'tinyblood_bench_median_ns_per_op{{engine="{eng}",workload="{case}"}} {med:.3f}'
        )
        metric_lines.append(
            f'tinyblood_bench_cv_percent{{engine="{eng}",workload="{case}"}} {cv:.2f}'
        )
        metric_lines.append(
            f'tinyblood_bench_ops_per_sec{{engine="{eng}",workload="{case}"}} {ops}'
        )
    if "c" in results and "python" in results:
        c_ns = float(results["c"][case]["median_ns_per_op"])
        py_ns = float(results["python"][case]["median_ns_per_op"])
        ratio = (py_ns / c_ns) if c_ns > 0 else 0.0
        row.append(f"{ratio:.2f}x")
    if "blood" in results and "python" in results:
        b_ns = float(results["blood"][case]["median_ns_per_op"])
        py_ns = float(results["python"][case]["median_ns_per_op"])
        ratio = (py_ns / b_ns) if b_ns > 0 else 0.0
        row.append(f"{ratio:.2f}x")

    base_ok = True
    for eng in engines:
        if eng in base_results and case in base_results[eng]:
            if int(results[eng][case]["checksum"]) != int(base_results[eng][case]["checksum"]):
                base_ok = False
    row.append("OK" if base_ok else "MISMATCH")
    lines.append("| " + " | ".join(row) + " |")

lines.append("")
md_text = "\n".join(lines) + "\n"
md_path.write_text(md_text, encoding="utf-8")
metrics_path.write_text("\n".join(metric_lines) + "\n", encoding="utf-8")

print(f"BENCHMARK_REPORTS_OK md={md_path} json={report_path} metrics={metrics_path}")
PY

if [ -n "${GITHUB_STEP_SUMMARY:-}" ] && [ -f "${BENCH_MARKDOWN}" ]; then
  cat "${BENCH_MARKDOWN}" >> "${GITHUB_STEP_SUMMARY}"
fi
