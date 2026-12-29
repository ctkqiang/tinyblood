#!/usr/bin/env bash
set -euo pipefail

DOCS_DIR="${DOCS_DIR:-docs}"
PACKAGE_ARCHIVE="${PACKAGE_ARCHIVE:-false}"
ARCHIVE_PATH="${ARCHIVE_PATH:-tinyblood-docs.tar.gz}"

(
  cd "${DOCS_DIR}"
  npm ci
  npm run build
)

for required in index.html robots.txt sitemap.xml llms.txt site.webmanifest images/og-card.png images/og-card.jpg; do
  if [ ! -f "${DOCS_DIR}/dist/${required}" ]; then
    echo "Missing expected build artifact: ${DOCS_DIR}/dist/${required}" >&2
    exit 1
  fi
done

python3 - "${DOCS_DIR}/dist" <<'PY'
import json, os, sys, xml.etree.ElementTree as ET
dist = sys.argv[1]
ET.parse(os.path.join(dist, "sitemap.xml"))
with open(os.path.join(dist, "site.webmanifest"), encoding="utf-8") as fh:
    json.load(fh)
print("DOCS_MANIFESTS_OK")
PY

if [ "${PACKAGE_ARCHIVE}" = "true" ]; then
  tar -czf "${ARCHIVE_PATH}" -C "${DOCS_DIR}/dist" .
fi
