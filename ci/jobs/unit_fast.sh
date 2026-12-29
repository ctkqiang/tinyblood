#!/usr/bin/env bash
set -euo pipefail

COMPILER_BIN="${COMPILER_BIN:-clang}"
python3 test/codegen/verify_codegen.py --cc "${COMPILER_BIN}" --oracle-only
python3 test/test_ci_automation.py

python3 - <<'PY'
import glob, pathlib, sys
demos = sorted(glob.glob("demo/*.blood"))
if len(demos) < 20:
    sys.exit(f"Expected >= 20 demos, found {len(demos)}")
for path in demos:
    text = pathlib.Path(path).read_text(encoding="utf-8")
    if "MonitorSession.new(" not in text or "stage_image(" not in text:
        sys.exit(f"Demo missing MonitorSession/stage_image lifecycle: {path}")
print(f"UNIT_FAST_OK demos={len(demos)}")
PY
