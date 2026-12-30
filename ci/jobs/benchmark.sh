#!/usr/bin/env bash
set -euo pipefail

BENCH_LOCALE="${BENCH_LOCALE:-en}"
BENCH_SEED="${BENCH_SEED:-1337}"
BENCH_QUICK="${BENCH_QUICK:-true}"
BENCH_JSON="${BENCH_JSON:-benchmark-report.json}"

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

python3 benchmark/run.py "${ARGS[@]}" | tee benchmark-summary.txt

if [ -n "${GITHUB_STEP_SUMMARY:-}" ] && [ -f "${BENCH_JSON}" ]; then
  python3 - "${BENCH_JSON}" >> "${GITHUB_STEP_SUMMARY}" <<'PY'
import json, sys
data = json.load(open(sys.argv[1], encoding="utf-8"))
results = data.get("results", {})
engines = list(results.keys())
print("\n### Performance Benchmark Gate (Cross-Language Checksums Verified)\n")
print(f"- Seed: `{data.get('meta', {}).get('seed')}` · Engines: `{', '.join(engines)}`\n")
header = "| Workload | " + " | ".join(f"{e} (ns/op)" for e in engines) + " |"
sep = "|---|" + "|".join("---:" for _ in engines) + "|"
print(header)
print(sep)
cases = list(next(iter(results.values())).keys()) if engines else []
for case in cases:
    cols = []
    for eng in engines:
        m = results[eng][case]
        cols.append(f"{m['median_ns_per_op']} (±{m['cv_percent']}%)")
    print(f"| `{case}` | " + " | ".join(cols) + " |")
PY
fi
