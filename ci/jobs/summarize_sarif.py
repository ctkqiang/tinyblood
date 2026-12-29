#!/usr/bin/env python3
import argparse
import glob
import json
import sys
from pathlib import Path

MARKER = "<!-- tinyblood-codeql-summary -->"
SEVERITY_ORDER = {"error": 0, "warning": 1, "note": 2}


def normalize_level(raw: str | None, rule_default: str | None) -> str:
    value = (raw or rule_default or "warning").lower()
    if value in ("error", "high", "critical"):
        return "error"
    if value in ("warning", "medium"):
        return "warning"
    return "note"


def parse_sarif_files(paths: list[Path]) -> dict:
    findings: list[dict] = []
    tools_seen: list[str] = []

    for path in paths:
        if not path.is_file():
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        for run in data.get("runs", []):
            driver = run.get("tool", {}).get("driver", {})
            tool_name = driver.get("name", "CodeQL")
            if tool_name not in tools_seen:
                tools_seen.append(tool_name)

            rule_levels: dict[str, str] = {}
            for rule in driver.get("rules", []):
                rid = rule.get("id")
                if rid:
                    default_lvl = rule.get("defaultConfiguration", {}).get("level")
                    rule_levels[rid] = default_lvl or "warning"

            for result in run.get("results", []):
                rule_id = result.get("ruleId") or "unknown-rule"
                level = normalize_level(result.get("level"), rule_levels.get(rule_id))
                message = (result.get("message", {}).get("text") or "").strip()
                location = "-"
                line = 0
                locations = result.get("locations") or []
                if locations:
                    phys = locations[0].get("physicalLocation", {})
                    uri = phys.get("artifactLocation", {}).get("uri")
                    region = phys.get("region", {})
                    if uri:
                        location = uri
                    if isinstance(region.get("startLine"), int):
                        line = region["startLine"]
                findings.append(
                    {
                        "tool": tool_name,
                        "rule_id": rule_id,
                        "level": level,
                        "location": location,
                        "line": line,
                        "message": " ".join(message.split())[:220],
                    }
                )

    findings.sort(key=lambda item: (SEVERITY_ORDER.get(item["level"], 9), item["location"], item["line"], item["rule_id"]))
    counts = {
        "error": sum(1 for item in findings if item["level"] == "error"),
        "warning": sum(1 for item in findings if item["level"] == "warning"),
        "note": sum(1 for item in findings if item["level"] == "note"),
    }
    return {
        "tools": tools_seen or ["CodeQL"],
        "total": len(findings),
        "counts": counts,
        "findings": findings,
    }


def render_markdown(summary: dict, target_branch: str, languages: str) -> str:
    counts = summary["counts"]
    total = summary["total"]
    status_zh = "未发现安全告警" if total == 0 else f"发现 {total} 项安全告警"
    status_en = "No security alerts found" if total == 0 else f"{total} security alert(s) detected"
    badge = "PASS" if counts["error"] == 0 else "ACTION REQUIRED"

    lines = [
        MARKER,
        f"### CodeQL 静态安全扫描报告 / CodeQL Security Summary (`{badge}`)",
        "",
        f"- **目标分支 / Target branch**: `{target_branch}`",
        f"- **扫描语言 / Languages**: `{languages}`",
        f"- **扫描结果 / Result**: {status_zh} / {status_en}",
        f"- **分级统计 / Breakdown**: Error `{counts['error']}` | Warning `{counts['warning']}` | Note `{counts['note']}`",
    ]

    if total > 0:
        lines.extend(
            [
                "",
                "| Severity | Rule | Location | Message |",
                "| :--- | :--- | :--- | :--- |",
            ]
        )
        for item in summary["findings"][:20]:
            loc = f"`{item['location']}:{item['line']}`" if item["line"] else f"`{item['location']}`"
            msg = item["message"].replace("|", "\\|")
            lines.append(f"| `{item['level']}` | `{item['rule_id']}` | {loc} | {msg} |")
        if total > 20:
            lines.append("")
            lines.append(f"_仅展示前 20 条，完整结果请查看 Security → Code scanning。 / Showing top 20 of {total}; see Security → Code scanning for full details._")
    else:
        lines.append("")
        lines.append("所有已扫描源码未检出高危或中危静态安全缺陷。 / All scanned source files passed static analysis without alerts.")

    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Summarize SARIF files into JSON and bilingual Markdown.")
    parser.add_argument("--sarif-glob", required=True, help="Glob pattern matching SARIF files")
    parser.add_argument("--target-branch", default="dev", help="PR target branch name")
    parser.add_argument("--languages", default="javascript-typescript, python, c-cpp, actions")
    parser.add_argument("--json-out", help="Optional path to write JSON summary")
    parser.add_argument("--markdown-out", help="Optional path to write Markdown comment")
    parser.add_argument("--fail-on-error", action="store_true", help="Exit non-zero if error-level findings exist")
    args = parser.parse_args()

    matched = [Path(p) for p in sorted(glob.glob(args.sarif_glob, recursive=True))]
    summary = parse_sarif_files(matched)
    markdown = render_markdown(summary, args.target_branch, args.languages)

    if args.json_out:
        out = Path(args.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if args.markdown_out:
        out = Path(args.markdown_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(markdown, encoding="utf-8")
    else:
        sys.stdout.write(markdown)

    if args.fail_on_error and summary["counts"]["error"] > 0:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
