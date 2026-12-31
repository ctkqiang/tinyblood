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
for bin in demo/*.bin demo/build/*.bin firmware/dist/*.bin firmware/dist/*.hex firmware/dist/*.uf2; do
  if [ -f "${bin}" ]; then
    cp "${bin}" "${OUTPUT_DIR}/"
  fi
done
if [ -f "firmware/dist/firmware-manifest.json" ]; then
  cp "firmware/dist/firmware-manifest.json" "${OUTPUT_DIR}/"
fi

python3 - "${OUTPUT_DIR}" <<'PY'
import glob, hashlib, json, os, pathlib, sys

out_dir = pathlib.Path(sys.argv[1])


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def flash_meta_for(name: str) -> tuple[str, str]:
    if name.startswith("stm32"):
        return ("0x08000000", "app")
    if name.startswith("rpi_pico"):
        return ("0x10000000", "merged")
    return ("0x0", "merged")


demos = []
for src in sorted(glob.glob("demo/*.blood")):
    if src.endswith("_tests.blood"):
        continue
    name = os.path.basename(src).removesuffix(".blood")
    bin_name = f"{name}.bin"
    bin_path = out_dir / bin_name
    available = bin_path.is_file()
    flash_address, image_kind = flash_meta_for(name)
    demos.append({
        "id": name,
        "source": f"/{src}",
        "binary": bin_name,
        "available": available,
        "image_kind": image_kind,
        "flash_address": flash_address,
        "size_bytes": bin_path.stat().st_size if available else 0,
        "sha256": sha256_file(bin_path) if available else None,
    })

manifest_path = out_dir / "demos-manifest.json"
manifest_path.write_text(json.dumps({"demos": demos}, indent=2) + "\n", encoding="utf-8")

sum_lines = []
for entry in sorted(out_dir.iterdir()):
    if entry.is_file() and entry.name != "SHA256SUMS":
        sum_lines.append(f"{sha256_file(entry)}  {entry.name}")
(out_dir / "SHA256SUMS").write_text("\n".join(sum_lines) + "\n", encoding="utf-8")

print(f"PACKAGE_RELEASE_OK tag={os.environ.get('RELEASE_TAG')} demos={len(demos)} checksums={len(sum_lines)}")
PY
