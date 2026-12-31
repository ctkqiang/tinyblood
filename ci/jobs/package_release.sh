#!/usr/bin/env bash
set -euo pipefail

DOCS_ARCHIVE="${DOCS_ARCHIVE:-tinyblood-docs.tar.gz}"
OUTPUT_DIR="${OUTPUT_DIR:-release-assets}"
RELEASE_TAG="${RELEASE_TAG:?RELEASE_TAG must be set}"
REPO_DIR="${REPO_DIR:-.}"
RELEASE_SHA="${RELEASE_SHA:-HEAD}"
RELEASE_BRANCH="${RELEASE_BRANCH:-}"

if [[ "${RELEASE_TAG}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  RELEASE_CHANNEL="stable"
  IS_PRERELEASE="false"
elif [[ "${RELEASE_TAG}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+-[0-9A-Za-z.-]+$ ]]; then
  RELEASE_CHANNEL="beta"
  IS_PRERELEASE="true"
else
  echo "Invalid release tag format: ${RELEASE_TAG} (expected vX.Y.Z for main stable or vX.Y.Z-beta.N for dev prerelease)" >&2
  exit 1
fi

if [ "${RELEASE_CHANNEL}" = "stable" ]; then
  if [ -n "${RELEASE_BRANCH}" ] && [ "${RELEASE_BRANCH}" != "main" ]; then
    echo "Policy violation: stable release ${RELEASE_TAG} is only allowed on main (got branch ${RELEASE_BRANCH})." >&2
    exit 1
  fi
  MAIN_REF=""
  for cand in origin/main main; do
    if git -C "${REPO_DIR}" rev-parse --verify "${cand}" >/dev/null 2>&1; then
      MAIN_REF="${cand}"
      break
    fi
  done
  if [ -z "${MAIN_REF}" ]; then
    echo "Cannot verify stable release policy: neither origin/main nor main ref found." >&2
    exit 1
  fi
  if ! git -C "${REPO_DIR}" merge-base --is-ancestor "${RELEASE_SHA}" "${MAIN_REF}"; then
    echo "Policy violation: stable release ${RELEASE_TAG} must point to a commit on main (beta/dev branches cannot publish stable releases)." >&2
    exit 1
  fi
else
  if [ "${RELEASE_BRANCH}" = "main" ]; then
    echo "Policy violation: beta/prerelease ${RELEASE_TAG} is forbidden on main; publish beta releases from dev/develop only." >&2
    exit 1
  fi
  DEV_OK="false"
  for cand in origin/dev origin/develop dev develop; do
    if git -C "${REPO_DIR}" rev-parse --verify "${cand}" >/dev/null 2>&1; then
      if git -C "${REPO_DIR}" merge-base --is-ancestor "${RELEASE_SHA}" "${cand}"; then
        DEV_OK="true"
        break
      fi
    fi
  done
  if [ "${DEV_OK}" != "true" ]; then
    echo "Policy violation: beta/prerelease ${RELEASE_TAG} must point to a commit on dev or develop (main only publishes stable vX.Y.Z releases)." >&2
    exit 1
  fi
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

export RELEASE_CHANNEL IS_PRERELEASE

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

manifest_payload = {
    "tag": os.environ.get("RELEASE_TAG"),
    "channel": os.environ.get("RELEASE_CHANNEL"),
    "prerelease": os.environ.get("IS_PRERELEASE") == "true",
    "demos": demos,
}
manifest_path = out_dir / "demos-manifest.json"
manifest_path.write_text(json.dumps(manifest_payload, indent=2) + "\n", encoding="utf-8")

sum_lines = []
for entry in sorted(out_dir.iterdir()):
    if entry.is_file() and entry.name != "SHA256SUMS":
        sum_lines.append(f"{sha256_file(entry)}  {entry.name}")
(out_dir / "SHA256SUMS").write_text("\n".join(sum_lines) + "\n", encoding="utf-8")

print(
    f"PACKAGE_RELEASE_OK tag={os.environ.get('RELEASE_TAG')} "
    f"channel={os.environ.get('RELEASE_CHANNEL')} "
    f"prerelease={os.environ.get('IS_PRERELEASE')} "
    f"demos={len(demos)} checksums={len(sum_lines)}"
)
PY
