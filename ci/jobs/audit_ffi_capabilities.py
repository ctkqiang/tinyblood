#!/usr/bin/env python3
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
ALLOWLIST_PATH = ROOT / "ci" / "capability-allowlist.json"

SKIP_DIRS = {".git", "node_modules", "dist", "__pycache__"}
SKIP_FILES = {
    "ci/jobs/audit_ffi_capabilities.py",
    "ci/capability-allowlist.json",
}

SCAN_EXTENSIONS = {".blood", ".c", ".h", ".ts", ".tsx", ".js", ".py", ".sh"}

BLOOD_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("blood_capability_needs", re.compile(r"\bneeds\s*\{[^}]+\}")),
    ("blood_capability_provide", re.compile(r"\bprovide\s*\{[^}]+\}")),
    ("blood_service_decl", re.compile(r"\b(?:pub\s+|priv\s+)?service\s+[A-Za-z_][A-Za-z0-9_]*")),
    ("blood_layer_decl", re.compile(r"\b(?:pub\s+|priv\s+)?layer\s+[A-Za-z_][A-Za-z0-9_]*")),
    ("blood_ffi_boundary", re.compile(r'(?:\bextern\s+"[^"]+"|@extern\b|\bunsafe\b|\bffi\b)')),
)

NATIVE_WEB_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("ffi_boundary", re.compile(r'(?:\bextern\s+"[^"]+"|\bdlopen\b|\bdlsym\b|\bctypes\b|\bcffi\b)')),
    ("unsafe_exec_grant", re.compile(r"\b(?:child_process|new\s+Function)\b")),
)

APPROVAL_LABELS = {"security-reviewed", "ffi-approved", "capability-approved"}


def fingerprint(rel_path: str, rule: str, normalized_line: str) -> str:
    payload = f"{rel_path}|{rule}|{normalized_line}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()[:16]


def scan_lines(rel_path: str, lines: list[tuple[int, str]]) -> list[dict]:
    if rel_path in SKIP_FILES:
        return []
    ext = Path(rel_path).suffix.lower()
    if ext not in SCAN_EXTENSIONS:
        return []
    if rel_path.startswith("docs/src/data/"):
        return []

    rules = BLOOD_RULES if ext == ".blood" else NATIVE_WEB_RULES
    findings: list[dict] = []
    for line_no, raw in lines:
        normalized = " ".join(raw.strip().split())
        if not normalized:
            continue
        for rule_name, pattern in rules:
            if pattern.search(normalized):
                findings.append(
                    {
                        "file": rel_path,
                        "line": line_no,
                        "rule": rule_name,
                        "snippet": normalized,
                        "fingerprint": fingerprint(rel_path, rule_name, normalized),
                    }
                )
    return findings


def scan_full_repo() -> list[dict]:
    all_findings: list[dict] = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
        for name in sorted(filenames):
            full = Path(dirpath) / name
            rel = full.relative_to(ROOT).as_posix()
            if rel in SKIP_FILES or full.suffix.lower() not in SCAN_EXTENSIONS:
                continue
            try:
                text = full.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            numbered = list(enumerate(text.splitlines(), 1))
            all_findings.extend(scan_lines(rel, numbered))
    return all_findings


def scan_git_diff(base_ref: str, head_ref: str) -> list[dict]:
    proc = subprocess.run(
        ["git", "diff", "--unified=0", "--no-color", f"{base_ref}...{head_ref}"],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"git diff failed for {base_ref}...{head_ref}: {proc.stderr.strip()}")

    current_file: str | None = None
    current_line = 0
    added_by_file: dict[str, list[tuple[int, str]]] = {}

    for raw in proc.stdout.splitlines():
        if raw.startswith("+++ b/"):
            current_file = raw[6:]
            continue
        if raw.startswith("@@ "):
            m = re.search(r"\+(\d+)", raw)
            if m:
                current_line = int(m.group(1))
            continue
        if raw.startswith("+") and not raw.startswith("+++"):
            if current_file is not None:
                added_by_file.setdefault(current_file, []).append((current_line, raw[1:]))
            current_line += 1

    findings: list[dict] = []
    for rel_path in sorted(added_by_file):
        findings.extend(scan_lines(rel_path, added_by_file[rel_path]))
    return findings


def load_allowlist() -> set[str]:
    if not ALLOWLIST_PATH.is_file():
        return set()
    data = json.loads(ALLOWLIST_PATH.read_text(encoding="utf-8"))
    return {entry["fingerprint"] for entry in data.get("approved_grants", [])}


def write_allowlist(findings: list[dict]) -> None:
    ALLOWLIST_PATH.parent.mkdir(parents=True, exist_ok=True)
    seen: set[str] = set()
    entries: list[dict] = []
    for item in findings:
        fp = item["fingerprint"]
        if fp in seen:
            continue
        seen.add(fp)
        entries.append(
            {
                "fingerprint": fp,
                "file": item["file"],
                "rule": item["rule"],
                "snippet": item["snippet"],
            }
        )
    payload = {
        "policy": "Any new FFI boundary or Blood capability grant requires maintainer security review (security-reviewed label or CODEOWNERS allowlist update).",
        "approved_grants": entries,
    }
    ALLOWLIST_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def parse_labels(raw: str) -> set[str]:
    if not raw:
        return set()
    return {tok.strip().lower() for tok in re.split(r"[,;\n]+", raw) if tok.strip()}


def main() -> int:
    parser = argparse.ArgumentParser(description="Reject PRs with unreviewed FFI or capability grants")
    parser.add_argument("--mode", choices=("full", "diff"), default="full")
    parser.add_argument("--base", default="", help="Base commit/ref for diff mode")
    parser.add_argument("--head", default="HEAD", help="Head commit/ref for diff mode")
    parser.add_argument("--labels", default="", help="Comma-separated PR/MR labels")
    parser.add_argument("--update", action="store_true", help="Regenerate ci/capability-allowlist.json")
    args = parser.parse_args()

    if args.update:
        findings = scan_full_repo()
        write_allowlist(findings)
        print(f"UPDATED {ALLOWLIST_PATH.relative_to(ROOT)} ({len(findings)} reviewed grants)")
        return 0

    if args.mode == "diff" and args.base:
        findings = scan_git_diff(args.base, args.head)
    else:
        findings = scan_full_repo()

    allowlist = load_allowlist()
    unreviewed = [item for item in findings if item["fingerprint"] not in allowlist]

    env_labels = os.environ.get("PR_LABELS", "") or os.environ.get("CI_MERGE_REQUEST_LABELS", "")
    active_labels = parse_labels(args.labels) | parse_labels(env_labels)
    approved_by_label = bool(active_labels & APPROVAL_LABELS)

    if unreviewed and not approved_by_label:
        print(
            "FAIL: unreviewed FFI boundary or Blood capability grant detected!",
            file=sys.stderr,
        )
        for item in unreviewed:
            print(
                f"  - {item['file']}:{item['line']} [{item['rule']}] {item['snippet']}",
                file=sys.stderr,
            )
        print(
            "\nRemediation: request a security review from CODEOWNERS. "
            "Apply the 'security-reviewed' PR/MR label or update ci/capability-allowlist.json "
            "via `python3 ci/jobs/audit_ffi_capabilities.py --update`.",
            file=sys.stderr,
        )
        return 1

    if unreviewed and approved_by_label:
        print(
            f"FFI_CAPABILITY_GATE_OK approved_by_label=true new_grants={len(unreviewed)}"
        )
    else:
        print(
            f"FFI_CAPABILITY_GATE_OK mode={args.mode} checked={len(findings)} unreviewed=0"
        )

    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as fh:
            fh.write("\n### FFI & Capability Grant Security Gate\n\n")
            fh.write(
                f"- Mode: `{args.mode}` · Scanned grants: `{len(findings)}` · "
                f"Unreviewed: `{len(unreviewed)}` · Label override: `{approved_by_label}`\n"
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
