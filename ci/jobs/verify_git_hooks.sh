#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
REPO_DIR="${REPO_DIR:-${ROOT_DIR}}"
BASE_SHA="${BASE_SHA:-}"
HEAD_SHA="${HEAD_SHA:-HEAD}"

HOOKS=(
  ".githooks/commit-msg"
  ".githooks/prepare-commit-msg"
  ".githooks/pre-push"
)

for hook in "${HOOKS[@]}"; do
  full="${ROOT_DIR}/${hook}"
  if [ ! -f "${full}" ]; then
    echo "Missing required git hook: ${hook}" >&2
    exit 1
  fi
  if [ ! -x "${full}" ]; then
    echo "Git hook is not executable: ${hook}" >&2
    exit 1
  fi
  sh -n "${full}"
done

PRE_PUSH_FILE="${ROOT_DIR}/.githooks/pre-push"
REQUIRED_PRE_PUSH_REFS=(
  "make verify"
  "make test-release"
  "ci/jobs/verify_repo.sh"
  "ci/jobs/verify_git_hooks.sh"
  "ci/jobs/security_gates.sh"
  "ci/jobs/unit_fast.sh"
  "ci/jobs/fuzz.sh"
  "test/codegen/verify_codegen.py"
  "ci/jobs/benchmark.sh"
)

for ref in "${REQUIRED_PRE_PUSH_REFS[@]}"; do
  if ! grep -Fq "${ref}" "${PRE_PUSH_FILE}"; then
    echo "Git hook .githooks/pre-push missing required shared gate reference: ${ref}" >&2
    exit 1
  fi
done

COMMITS_TO_CHECK=()
if [ -n "${BASE_SHA}" ] && git -C "${REPO_DIR}" cat-file -e "${BASE_SHA}^{commit}" 2>/dev/null; then
  while IFS= read -r sha; do
    if [ -n "${sha}" ]; then
      COMMITS_TO_CHECK+=("${sha}")
    fi
  done < <(git -C "${REPO_DIR}" rev-list --no-merges "${BASE_SHA}..${HEAD_SHA}")
else
  parent_count="$(git -C "${REPO_DIR}" rev-list --parents -n 1 "${HEAD_SHA}" | wc -w | tr -d ' ')"
  if [ "${parent_count}" -le 2 ]; then
    head_resolved="$(git -C "${REPO_DIR}" rev-parse "${HEAD_SHA}")"
    COMMITS_TO_CHECK+=("${head_resolved}")
  fi
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

CHECKED=0
for sha in "${COMMITS_TO_CHECK[@]}"; do
  subject="$(git -C "${REPO_DIR}" show -s --format=%s "${sha}")"
  case "${subject}" in
    "Merge pull request "*|"Merge branch "*|"Merge remote-tracking branch "*|"Revert "*)
      continue
      ;;
  esac
  msg_file="${TMP_DIR}/${sha}.msg"
  git -C "${REPO_DIR}" show -s --format=%B "${sha}" > "${msg_file}"
  if ! "${ROOT_DIR}/.githooks/commit-msg" "${msg_file}"; then
    echo "Commit ${sha} failed .githooks/commit-msg enforcement." >&2
    exit 1
  fi
  CHECKED=$((CHECKED + 1))
done

echo "GIT_HOOKS_PARITY_OK hooks=${#HOOKS[@]} commits_checked=${CHECKED}"
