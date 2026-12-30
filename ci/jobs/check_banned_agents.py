#!/usr/bin/env python3
import argparse
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent

SKIP_DIRS = {".git", "node_modules", "dist", "__pycache__"}

POLICY_EXEMPT_FILES = {
    "LICENSE",
    "CONTRIBUTING.md",
    "AGENTS.md",
    ".ai/instructions.md",
    ".ai/rules.md",
    ".githooks/commit-msg",
    ".github/PULL_REQUEST_TEMPLATE.md",
    ".github/workflows/pr-triage.yml",
    "ci/jobs/check_banned_agents.py",
    "docs/public/robots.txt",
    "docs/src/data/stance.ts",
    "skills/install.sh",
    "test/test_ci_automation.py",
}

BANNED_PATH_RE = re.compile(r"(?:^|/)(?:\.claude(?:/|$)|claude\.md$)", re.IGNORECASE)

BANNED_CONTENT_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("co_authored_claude", re.compile(r"co-authored-by\s*:\s*.*claude", re.IGNORECASE)),
    ("anthropic_noreply", re.compile(r"noreply@anthropic\.com", re.IGNORECASE)),
    ("generated_by_claude", re.compile(r"generated\s+(?:with|by)\s+.*claude", re.IGNORECASE)),
    ("claude_code_ref", re.compile(r"\bclaude[-_\s]?code\b", re.IGNORECASE)),
    ("claude_ref", re.compile(r"\bclaude\b", re.IGNORECASE)),
    ("anthropic_ref", re.compile(r"\banthropic\b", re.IGNORECASE)),
)


def detect_banned_agent_usage(
    title: str = "",
    body: str = "",
    branch: str = "",
    filenames: list[str] | None = None,
    commit_messages: list[str] | None = None,
    commit_authors: list[str] | None = None,
) -> dict:
    reasons: list[str] = []

    for path in filenames or []:
        norm = path.replace("\\", "/")
        if BANNED_PATH_RE.search(norm):
            reasons.append(f"banned_path:{norm}")

    fields: list[tuple[str, str]] = [
        ("pr_title", title or ""),
        ("pr_body", body or ""),
        ("branch", branch or ""),
    ]
    for idx, msg in enumerate(commit_messages or []):
        fields.append((f"commit_msg[{idx}]", msg or ""))
    for idx, author in enumerate(commit_authors or []):
        fields.append((f"commit_author[{idx}]", author or ""))

    for source, text in fields:
        if not text:
            continue
        for rule_name, pattern in BANNED_CONTENT_PATTERNS:
            if pattern.search(text):
                reasons.append(f"{source}:{rule_name}")
                break

    return {
        "banned": len(reasons) > 0,
        "reasons": reasons,
    }


def scan_repo(root: Path = ROOT) -> list[str]:
    violations: list[str] = []

    license_path = root / "LICENSE"
    if not license_path.is_file():
        violations.append("LICENSE: missing MITNC-1.1 license file")
    else:
        license_text = license_path.read_text(encoding="utf-8", errors="ignore")
        if "MIT + No Capture License (MITNC-1.1)" not in license_text or "LicenseRef-MITNC-1.1" not in license_text:
            violations.append("LICENSE: must be MIT + No Capture License (MITNC-1.1)")

    robots_path = root / "docs" / "public" / "robots.txt"
    if robots_path.is_file():
        robots_text = robots_path.read_text(encoding="utf-8", errors="ignore")
        if re.search(r"User-agent:\s*ClaudeBot\s*\n\s*Allow:", robots_text, re.IGNORECASE):
            violations.append("docs/public/robots.txt: ClaudeBot must be disallowed, not allowed")

    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
        rel_dir = Path(dirpath).relative_to(root).as_posix()
        if rel_dir != "." and BANNED_PATH_RE.search(rel_dir):
            violations.append(f"{rel_dir}: banned directory path")
            continue
        for name in sorted(filenames):
            full = Path(dirpath) / name
            rel = full.relative_to(root).as_posix()
            if BANNED_PATH_RE.search(rel):
                violations.append(f"{rel}: banned file path")
                continue
            if rel in POLICY_EXEMPT_FILES:
                continue
            try:
                raw = full.read_bytes()
            except OSError:
                continue
            if b"\x00" in raw:
                continue
            try:
                text = raw.decode("utf-8")
            except UnicodeDecodeError:
                continue
            for line_no, line in enumerate(text.splitlines(), 1):
                for rule_name, pattern in BANNED_CONTENT_PATTERNS:
                    if pattern.search(line):
                        violations.append(f"{rel}:{line_no}: {rule_name}")
                        break

    return violations


def main() -> int:
    parser = argparse.ArgumentParser(description="Enforce MITNC-1.1 license and banned-agent policy")
    parser.add_argument("--mode", choices=("repo", "pr"), default="repo")
    parser.add_argument("--json-input", default="", help="Path to JSON payload for --mode pr")
    args = parser.parse_args()

    if args.mode == "pr":
        payload = json.loads(Path(args.json_input).read_text(encoding="utf-8"))
        result = detect_banned_agent_usage(
            title=payload.get("title", ""),
            body=payload.get("body", ""),
            branch=payload.get("branch", ""),
            filenames=payload.get("filenames", []),
            commit_messages=payload.get("commit_messages", []),
            commit_authors=payload.get("commit_authors", []),
        )
        print(json.dumps(result, indent=2))
        return 1 if result["banned"] else 0

    violations = scan_repo(ROOT)
    if violations:
        print("BANNED_AGENT_POLICY_FAILED:", file=sys.stderr)
        for item in violations:
            print(f"  - {item}", file=sys.stderr)
        return 1
    print("BANNED_AGENT_POLICY_OK license=LicenseRef-MITNC-1.1")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
