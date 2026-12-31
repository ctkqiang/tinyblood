#!/usr/bin/env bash
set -euo pipefail

sh -n skills/install.sh
for hook in .githooks/commit-msg .githooks/prepare-commit-msg .githooks/pre-push; do
  if [ -f "${hook}" ]; then
    sh -n "${hook}"
  fi
done
for script in ci/jobs/*.sh; do
  bash -n "${script}"
done

python3 - <<'PY'
import ast, pathlib
for path in (
    "benchmark/run.py",
    "benchmark/bench_python.py",
    "test/codegen/verify_codegen.py",
    "test/fuzz/run_fuzz.py",
    "test/test_ci_automation.py",
    "ci/jobs/verify_lockfiles.py",
    "ci/jobs/audit_ffi_capabilities.py",
    "ci/jobs/verify_ci_mirror.py",
    "ci/jobs/summarize_sarif.py",
    "ci/jobs/biweekly_dev_to_main.py",
    "ci/jobs/triage_issue.py",
    "ci/jobs/verify_cross_platform.py",
    "ci/jobs/check_banned_agents.py",
    "ci/jobs/check_blood_version.py",
    "ci/jobs/publish_gitee_release.py",
    "ci/jobs/update_license_year.py",
    "ci/jobs/bin_to_uf2.py",
):
    ast.parse(pathlib.Path(path).read_text(encoding="utf-8"), filename=path)
PY

python3 ci/jobs/verify_ci_mirror.py
python3 ci/jobs/check_banned_agents.py --mode repo

cc -O2 -std=c11 -Wall -Wextra -Werror benchmark/bench_native.c -o /tmp/tinyblood_bench_check
rm -f /tmp/tinyblood_bench_check
cc -O2 -std=c11 -Wall -Wextra -Werror -c native/tb_serial.c -o /tmp/tinyblood_serial_check.o
rm -f /tmp/tinyblood_serial_check.o
cc -O2 -std=c11 -Wall -Wextra -Werror -Ifirmware/esp-idf/main test/test_vm_c_smoke.c -o /tmp/tinyblood_vm_check
/tmp/tinyblood_vm_check
rm -f /tmp/tinyblood_vm_check

python3 - <<'PY'
import os, sys
violations = []
skip_dirs = {".git", "node_modules", "dist", "test"}
for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if d not in skip_dirs]
    for name in files:
        if "test" in name.lower():
            violations.append(os.path.join(root, name))
if violations:
    print("Files containing 'test' must live inside test/:", file=sys.stderr)
    for item in violations:
        print(f"  - {item}", file=sys.stderr)
    sys.exit(1)
print("VERIFY_REPO_OK")
PY
