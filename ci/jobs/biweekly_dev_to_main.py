#!/usr/bin/env python3
import argparse
import datetime
import json
import os
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent


def run_git(args: list[str], cwd: Path = ROOT) -> tuple[int, str, str]:
    proc = subprocess.run(
        ["git", *args],
        cwd=cwd,
        capture_output=True,
        text=True,
    )
    return proc.returncode, proc.stdout.strip(), proc.stderr.strip()


def is_biweekly_run_week(now_utc: datetime.datetime) -> tuple[bool, int]:
    iso_week = now_utc.isocalendar().week
    return (iso_week % 2 == 0), iso_week


def collect_dev_delta(base_ref: str, head_ref: str, cwd: Path = ROOT) -> dict:
    rc_base, _, _ = run_git(["rev-parse", "--verify", base_ref], cwd)
    rc_head, _, _ = run_git(["rev-parse", "--verify", head_ref], cwd)
    if rc_base != 0:
        return {"status": "bypass_missing_base", "commit_count": 0, "commits": [], "diffstat": ""}
    if rc_head != 0:
        return {"status": "bypass_missing_head", "commit_count": 0, "commits": [], "diffstat": ""}

    rc_cnt, out_cnt, err_cnt = run_git(["rev-list", "--count", f"{base_ref}..{head_ref}"], cwd)
    if rc_cnt != 0:
        raise RuntimeError(f"git rev-list failed: {err_cnt}")

    commit_count = int(out_cnt or "0")
    if commit_count == 0:
        return {"status": "bypass_no_changes", "commit_count": 0, "commits": [], "diffstat": ""}

    _, log_out, _ = run_git(
        ["log", "--no-merges", "--pretty=format:%h %s (%an)", f"{base_ref}..{head_ref}", "-n", "100"],
        cwd,
    )
    _, stat_out, _ = run_git(["diff", "--stat", f"{base_ref}...{head_ref}"], cwd)
    commits = [line for line in log_out.splitlines() if line.strip()]
    return {
        "status": "ready",
        "commit_count": commit_count,
        "commits": commits,
        "diffstat": stat_out,
    }


def build_mr_payload(delta: dict, now_utc: datetime.datetime, source_branch: str, target_branch: str) -> dict:
    date_tag = now_utc.strftime("%Y-%m-%d")
    iso_week = now_utc.isocalendar().week
    title = f"chore(release-train): bi-weekly {source_branch} to {target_branch} sync ({date_tag})"

    commit_bullets = "\n".join(f"- `{c}`" for c in delta["commits"][:50])
    if len(delta["commits"]) > 50:
        commit_bullets += f"\n- _...and {len(delta['commits']) - 50} more commit(s)_"

    diffstat_block = delta["diffstat"] or "(no diffstat available)"
    body = (
        f"## 双周发布列车合并请求 / Bi-Weekly Release Train (`{source_branch}` → `{target_branch}`)\n\n"
        f"- **周期 / Cycle**: ISO Week `{iso_week}` ({date_tag}, Friday)\n"
        f"- **领先提交数 / Commits ahead**: `{delta['commit_count']}`\n\n"
        f"### 变更提交清单 / Included Commits\n\n"
        f"{commit_bullets}\n\n"
        f"### 变更统计 / Diffstat\n\n"
        f"```text\n{diffstat_block}\n```\n\n"
        f"### 合并前强门禁检查清单 / Heavy Gate Checklist (`{target_branch}`)\n\n"
        f"- [ ] `verify-repo` 与 `security-gates`（锁文件校验 + FFI/能力白名单审查）通过\n"
        f"- [ ] `fuzz`（差分模糊测试）与 `codegen-baseline`（三目标架构汇编基线校验）通过\n"
        f"- [ ] `benchmark` 性能基线无回退\n"
        f"- [ ] CodeQL 静态扫描无新增高危告警\n"
    )
    return {
        "title": title,
        "body": body,
        "source_branch": source_branch,
        "target_branch": target_branch,
        "labels": ["release-train", "biweekly-merge"],
    }


def upsert_gitlab_mr(payload: dict) -> str:
    api_url = os.environ.get("CI_API_V4_URL", "").rstrip("/")
    project_id = os.environ.get("CI_PROJECT_ID", "")
    token = os.environ.get("GITLAB_MR_TOKEN", "")
    if not api_url or not project_id or not token:
        return "bypass_missing_gitlab_credentials"

    headers = {
        "PRIVATE-TOKEN": token,
        "Content-Type": "application/json",
    }
    query = urllib.parse.urlencode(
        {
            "state": "opened",
            "source_branch": payload["source_branch"],
            "target_branch": payload["target_branch"],
        }
    )
    list_url = f"{api_url}/projects/{project_id}/merge_requests?{query}"
    req = urllib.request.Request(list_url, headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=20) as resp:
        existing = json.loads(resp.read().decode("utf-8"))

    body_bytes = json.dumps(
        {
            "source_branch": payload["source_branch"],
            "target_branch": payload["target_branch"],
            "title": payload["title"],
            "description": payload["body"],
            "labels": ",".join(payload["labels"]),
            "remove_source_branch": False,
        }
    ).encode("utf-8")

    if existing:
        iid = existing[0]["iid"]
        update_url = f"{api_url}/projects/{project_id}/merge_requests/{iid}"
        put_req = urllib.request.Request(update_url, data=body_bytes, headers=headers, method="PUT")
        with urllib.request.urlopen(put_req, timeout=20) as resp:
            updated = json.loads(resp.read().decode("utf-8"))
        return f"updated_mr:{updated.get('web_url', iid)}"

    create_url = f"{api_url}/projects/{project_id}/merge_requests"
    post_req = urllib.request.Request(create_url, data=body_bytes, headers=headers, method="POST")
    with urllib.request.urlopen(post_req, timeout=20) as resp:
        created = json.loads(resp.read().decode("utf-8"))
    return f"created_mr:{created.get('web_url', created.get('iid'))}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Bi-weekly Friday dev -> main MR/PR planner and GitLab runner.")
    parser.add_argument("--base-ref", default="origin/main")
    parser.add_argument("--head-ref", default="origin/dev")
    parser.add_argument("--source-branch", default="dev")
    parser.add_argument("--target-branch", default="main")
    parser.add_argument("--force", action="store_true", help="Ignore even-week parity check")
    parser.add_argument("--date", help="Override UTC date (YYYY-MM-DD) for deterministic tests")
    parser.add_argument("--platform", choices=("plan", "gitlab"), default="plan")
    parser.add_argument("--json-out", help="Path to write JSON plan")
    args = parser.parse_args()

    if args.date:
        now_utc = datetime.datetime.strptime(args.date, "%Y-%m-%d").replace(tzinfo=datetime.timezone.utc)
    else:
        now_utc = datetime.datetime.now(datetime.timezone.utc)

    due, iso_week = is_biweekly_run_week(now_utc)
    if not args.force and not due:
        result = {
            "action": "bypass",
            "reason": "off_week",
            "iso_week": iso_week,
            "commit_count": 0,
        }
    else:
        delta = collect_dev_delta(args.base_ref, args.head_ref)
        if delta["status"] != "ready":
            result = {
                "action": "bypass",
                "reason": delta["status"],
                "iso_week": iso_week,
                "commit_count": 0,
            }
        else:
            payload = build_mr_payload(delta, now_utc, args.source_branch, args.target_branch)
            result = {
                "action": "open_or_update",
                "reason": "commits_ahead",
                "iso_week": iso_week,
                "commit_count": delta["commit_count"],
                "payload": payload,
            }
            if args.platform == "gitlab":
                try:
                    result["gitlab_result"] = upsert_gitlab_mr(payload)
                except urllib.error.HTTPError as exc:
                    print(f"GitLab MR API error: {exc.code} {exc.read().decode('utf-8', 'ignore')}", file=sys.stderr)
                    return 1

    if args.json_out:
        out = Path(args.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"BIWEEKLY_SYNC action={result['action']} reason={result['reason']} week={iso_week} commits={result['commit_count']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
