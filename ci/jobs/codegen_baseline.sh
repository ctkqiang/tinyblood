#!/usr/bin/env bash
set -euo pipefail

TARGET_TRIPLE="${TARGET_TRIPLE:?TARGET_TRIPLE must be set}"
COMPILER_BIN="${COMPILER_BIN:-clang}"
CAPTURE_DIR="${CAPTURE_DIR:-codegen-output}"
STRICT_ASM="${STRICT_ASM:-false}"

ARGS=(
  --cc "${COMPILER_BIN}"
  --target "${TARGET_TRIPLE}"
  --capture-dir "${CAPTURE_DIR}"
)
if [ "${STRICT_ASM}" = "true" ]; then
  ARGS+=(--strict-asm)
fi

python3 test/codegen/verify_codegen.py "${ARGS[@]}"
