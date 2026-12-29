#!/usr/bin/env bash
set -euo pipefail

COMPILER_BIN="${COMPILER_BIN:-clang}"
FUZZ_SEED="${FUZZ_SEED:-20261229}"
FUZZ_ROUNDS="${FUZZ_ROUNDS:-50000}"
FUZZ_DIFF_SEEDS="${FUZZ_DIFF_SEEDS:-12}"

python3 test/fuzz/run_fuzz.py \
  --cc "${COMPILER_BIN}" \
  --seed "${FUZZ_SEED}" \
  --rounds "${FUZZ_ROUNDS}" \
  --diff-seeds "${FUZZ_DIFF_SEEDS}"
