#!/usr/bin/env bash
set -euo pipefail

AUDIT_MODE="${AUDIT_MODE:-full}"
BASE_SHA="${BASE_SHA:-}"
PR_LABELS="${PR_LABELS:-${CI_MERGE_REQUEST_LABELS:-}}"

python3 ci/jobs/verify_lockfiles.py

if [ "${AUDIT_MODE}" = "diff" ] && [ -n "${BASE_SHA}" ]; then
  python3 ci/jobs/audit_ffi_capabilities.py \
    --mode diff \
    --base "${BASE_SHA}" \
    --head HEAD \
    --labels "${PR_LABELS}"
else
  python3 ci/jobs/audit_ffi_capabilities.py \
    --mode full \
    --labels "${PR_LABELS}"
fi
