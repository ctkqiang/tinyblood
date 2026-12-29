#!/usr/bin/env bash
set -euo pipefail

DOCS_ARCHIVE="${DOCS_ARCHIVE:-tinyblood-docs.tar.gz}"
OUTPUT_DIR="${OUTPUT_DIR:-release-assets}"
RELEASE_TAG="${RELEASE_TAG:?RELEASE_TAG must be set}"

if [[ ! "${RELEASE_TAG}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+([.-][0-9A-Za-z.-]+)?$ ]]; then
  echo "Invalid release tag format: ${RELEASE_TAG}" >&2
  exit 1
fi

mkdir -p "${OUTPUT_DIR}"
cp "${DOCS_ARCHIVE}" "${OUTPUT_DIR}/"
for bin in demo/*.bin demo/build/*.bin; do
  if [ -f "${bin}" ]; then
    cp "${bin}" "${OUTPUT_DIR}/"
  fi
done

python3 - "${OUTPUT_DIR}" <<'PY'
import glob, json, os, sys
out_dir = sys.argv[1]
demos = []
for src in sorted(glob.glob("demo/*.blood")):
    if src.endswith("_tests.blood"):
        continue
    name = os.path.basename(src).removesuffix(".blood")
    bin_name = f"{name}.bin"
    bin_path = os.path.join(out_dir, bin_name)
    demos.append({
        "id": name,
        "source": f"/{src}",
        "binary": bin_name,
        "available": os.path.isfile(bin_path),
        "flash_address": "0x0",
    })
with open(os.path.join(out_dir, "demos-manifest.json"), "w", encoding="utf-8") as fh:
    json.dump({"demos": demos}, fh, indent=2)
print(f"PACKAGE_RELEASE_OK tag={os.environ.get('RELEASE_TAG')} demos={len(demos)}")
PY
