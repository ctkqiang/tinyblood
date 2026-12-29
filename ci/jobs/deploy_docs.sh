#!/usr/bin/env bash
set -euo pipefail

DOCS_DIR="${DOCS_DIR:-docs}"
CLOUDFLARE_PAGES_PROJECT="${CLOUDFLARE_PAGES_PROJECT:-tinyblood-docs}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] || [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  echo "Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID" >&2
  exit 1
fi

(
  cd "${DOCS_DIR}"
  npx --yes wrangler@4 pages project create "${CLOUDFLARE_PAGES_PROJECT}" --production-branch=main || true
  npx --yes wrangler@4 pages deploy dist \
    --project-name="${CLOUDFLARE_PAGES_PROJECT}" \
    --branch="${DEPLOY_BRANCH}"
)
