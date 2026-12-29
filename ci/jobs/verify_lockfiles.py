#!/usr/bin/env python3
import argparse
import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
MANIFEST_PATH = ROOT / "ci" / "lockfiles.sha256"

LOCKFILE_CANDIDATES = (
    "docs/package-lock.json",
    "package.blood.lock",
    "blood.lock",
    "package-lock.json",
)

SRI_RE = re.compile(r"^(sha256|sha384|sha512)-[A-Za-z0-9+/=]{32,}$")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def discover_lockfiles() -> list[Path]:
    found: list[Path] = []
    for rel in LOCKFILE_CANDIDATES:
        candidate = ROOT / rel
        if candidate.is_file():
            found.append(candidate)
    return sorted(found, key=lambda p: p.relative_to(ROOT).as_posix())


def validate_npm_lockfile(path: Path) -> list[str]:
    errors: list[str] = []
    data = json.loads(path.read_text(encoding="utf-8"))
    packages = data.get("packages")
    if not isinstance(packages, dict) or len(packages) == 0:
        errors.append(f"{path.relative_to(ROOT)}: missing non-empty 'packages' map")
        return errors

    checked = 0
    for pkg_key, entry in packages.items():
        if pkg_key == "" or not isinstance(entry, dict):
            continue
        if entry.get("link") is True:
            continue
        if entry.get("inBundle") is True and entry.get("resolved") is None:
            continue
        resolved = entry.get("resolved")
        integrity = entry.get("integrity")
        if resolved is not None:
            if not isinstance(resolved, str) or not resolved.startswith("https://"):
                errors.append(
                    f"{path.relative_to(ROOT)} [{pkg_key}]: non-HTTPS resolved URL: {resolved!r}"
                )
        if not isinstance(integrity, str) or not SRI_RE.match(integrity):
            errors.append(
                f"{path.relative_to(ROOT)} [{pkg_key}]: missing or invalid SRI hash: {integrity!r}"
            )
        checked += 1

    pkg_json_path = path.parent / "package.json"
    if pkg_json_path.is_file():
        pkg_json = json.loads(pkg_json_path.read_text(encoding="utf-8"))
        root_entry = packages.get("", {})
        for dep_group in ("dependencies", "devDependencies"):
            declared = pkg_json.get(dep_group, {})
            locked = root_entry.get(dep_group, {})
            for dep_name, dep_ver in declared.items():
                if locked.get(dep_name) != dep_ver:
                    errors.append(
                        f"{path.relative_to(ROOT)}: {dep_group}.{dep_name} mismatch "
                        f"(package.json={dep_ver!r} vs lockfile={locked.get(dep_name)!r})"
                    )

    if not errors:
        print(f"LOCKFILE_INTEGRITY_OK {path.relative_to(ROOT)} entries={checked}")
    return errors


def load_manifest() -> dict[str, str]:
    if not MANIFEST_PATH.is_file():
        return {}
    mapping: dict[str, str] = {}
    for raw in MANIFEST_PATH.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) != 2:
            raise ValueError(f"Malformed manifest line in {MANIFEST_PATH}: {raw}")
        digest, rel = parts
        mapping[rel] = digest
    return mapping


def write_manifest(lockfiles: list[Path]) -> None:
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        f"{sha256_file(path)}  {path.relative_to(ROOT).as_posix()}"
        for path in lockfiles
    ]
    MANIFEST_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify lockfile SHA-256 manifest and package integrity hashes")
    parser.add_argument("--update", action="store_true", help="Regenerate ci/lockfiles.sha256")
    args = parser.parse_args()

    lockfiles = discover_lockfiles()
    if not lockfiles:
        print("FAIL: no lockfiles discovered in repository", file=sys.stderr)
        return 1

    errors: list[str] = []
    for path in lockfiles:
        if path.name == "package-lock.json":
            errors.extend(validate_npm_lockfile(path))

    if errors:
        for err in errors:
            print(f"FAIL: {err}", file=sys.stderr)
        return 1

    if args.update:
        write_manifest(lockfiles)
        print(f"UPDATED {MANIFEST_PATH.relative_to(ROOT)} ({len(lockfiles)} lockfiles)")
        return 0

    expected = load_manifest()
    actual = {
        path.relative_to(ROOT).as_posix(): sha256_file(path)
        for path in lockfiles
    }

    for rel, digest in actual.items():
        if rel not in expected:
            errors.append(
                f"Untracked lockfile {rel} missing from ci/lockfiles.sha256 "
                f"(run `python3 ci/jobs/verify_lockfiles.py --update` under CODEOWNERS review)"
            )
        elif expected[rel] != digest:
            errors.append(
                f"Lockfile SHA-256 mismatch for {rel}: expected {expected[rel]}, got {digest}"
            )

    for rel in expected:
        if rel not in actual:
            errors.append(f"Expected lockfile {rel} listed in ci/lockfiles.sha256 is missing")

    if errors:
        for err in errors:
            print(f"FAIL: {err}", file=sys.stderr)
        return 1

    print(f"LOCKFILE_SHA_OK verified={len(actual)}")
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as fh:
            fh.write("\n### Lockfile SHA-256 & SRI Integrity Gate\n\n")
            for rel, digest in actual.items():
                fh.write(f"- `{rel}`: `{digest}` (SHA-256 + per-package SRI verified)\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
