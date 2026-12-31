#!/usr/bin/env python3
import argparse
import dataclasses
import datetime
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_VERSION_FILE = ROOT / ".blood-version"
DEFAULT_BASELINE_FILE = ROOT / "benchmark" / "baseline.json"
DEFAULT_UPSTREAM_REPO = "anomalyco/blood"
TRACKER_MARKER = "<!-- tinyblood-blood-version-tracker -->"
TITLE_PREFIX = "chore(toolchain): Blood compiler update available"
ISSUE_LABELS = ("toolchain", "dependencies", "ci-cd")
LABEL_PALETTE = {
    "toolchain": ("1d76db", "Blood compiler toolchain version tracking"),
    "dependencies": ("0366d6", "Upstream dependency or toolchain update"),
    "ci-cd": ("bfdadc", "CI/CD pipeline automation"),
}

SEMVER_RE = re.compile(
    r"(?<![0-9A-Za-z])v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?"
)


@dataclasses.dataclass(frozen=True)
class SemVer:
    major: int
    minor: int
    patch: int
    prerelease: tuple[str, ...] = ()

    @property
    def canonical(self) -> str:
        base = f"{self.major}.{self.minor}.{self.patch}"
        if self.prerelease:
            return f"{base}-{'.'.join(self.prerelease)}"
        return base

    @property
    def is_prerelease(self) -> bool:
        return bool(self.prerelease)

    def _sort_key(self) -> tuple:
        if not self.prerelease:
            return (self.major, self.minor, self.patch, 1, ())
        parts = []
        for token in self.prerelease:
            if token.isdigit():
                parts.append((0, int(token), ""))
            else:
                parts.append((1, 0, token))
        return (self.major, self.minor, self.patch, 0, tuple(parts))

    def __lt__(self, other: object) -> bool:
        if not isinstance(other, SemVer):
            return NotImplemented
        return self._sort_key() < other._sort_key()

    def __le__(self, other: object) -> bool:
        if not isinstance(other, SemVer):
            return NotImplemented
        return self._sort_key() <= other._sort_key()

    def __gt__(self, other: object) -> bool:
        if not isinstance(other, SemVer):
            return NotImplemented
        return self._sort_key() > other._sort_key()

    def __ge__(self, other: object) -> bool:
        if not isinstance(other, SemVer):
            return NotImplemented
        return self._sort_key() >= other._sort_key()


def parse_semver(raw: str) -> SemVer:
    match = SEMVER_RE.search((raw or "").strip())
    if not match:
        raise ValueError(f"Unable to parse semantic version from {raw!r}")
    major, minor, patch = int(match.group(1)), int(match.group(2)), int(match.group(3))
    pre_raw = match.group(4) or ""
    prerelease = tuple(p for p in pre_raw.split(".") if p) if pre_raw else ()
    return SemVer(major=major, minor=minor, patch=patch, prerelease=prerelease)


def target_marker(version: str) -> str:
    return f"<!-- tinyblood-blood-target:{version} -->"


def _read_baseline_blood_version(baseline_path: Path) -> tuple[str | None, str]:
    if not baseline_path.is_file():
        return None, ""
    try:
        data = json.loads(baseline_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None, ""
    raw = str(data.get("versions", {}).get("blood", "")).strip()
    if not raw:
        return None, ""
    try:
        return parse_semver(raw).canonical, raw
    except ValueError:
        return None, raw


def _read_version_file(version_file: Path) -> tuple[str | None, str]:
    if not version_file.is_file():
        return None, ""
    for line in version_file.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        return parse_semver(stripped).canonical, stripped
    return None, ""


def _read_cli_blood_version() -> tuple[str | None, str]:
    try:
        proc = subprocess.run(
            ["blood", "--version"],
            capture_output=True,
            text=True,
            timeout=10,
        )
    except (OSError, subprocess.SubprocessError):
        return None, ""
    if proc.returncode != 0:
        return None, ""
    raw = (proc.stdout or proc.stderr).strip()
    if not raw:
        return None, ""
    try:
        return parse_semver(raw).canonical, raw
    except ValueError:
        return None, raw


def detect_current_version(
    version_file: Path = DEFAULT_VERSION_FILE,
    baseline_path: Path = DEFAULT_BASELINE_FILE,
    explicit_version: str = "",
) -> dict:
    baseline_ver, baseline_raw = _read_baseline_blood_version(baseline_path)

    if explicit_version.strip():
        ver = parse_semver(explicit_version).canonical
        return {
            "version": ver,
            "raw": explicit_version.strip(),
            "source": "cli_override",
            "baseline_version": baseline_ver,
            "baseline_raw": baseline_raw,
            "baseline_in_sync": baseline_ver == ver if baseline_ver else True,
        }

    file_ver, file_raw = _read_version_file(version_file)
    if file_ver:
        rel_source = (
            version_file.relative_to(ROOT).as_posix()
            if version_file.is_relative_to(ROOT)
            else str(version_file)
        )
        return {
            "version": file_ver,
            "raw": file_raw,
            "source": rel_source,
            "baseline_version": baseline_ver,
            "baseline_raw": baseline_raw,
            "baseline_in_sync": baseline_ver == file_ver if baseline_ver else True,
        }

    if baseline_ver:
        rel_source = (
            baseline_path.relative_to(ROOT).as_posix()
            if baseline_path.is_relative_to(ROOT)
            else str(baseline_path)
        )
        return {
            "version": baseline_ver,
            "raw": baseline_raw,
            "source": rel_source,
            "baseline_version": baseline_ver,
            "baseline_raw": baseline_raw,
            "baseline_in_sync": True,
        }

    cli_ver, cli_raw = _read_cli_blood_version()
    if cli_ver:
        return {
            "version": cli_ver,
            "raw": cli_raw,
            "source": "blood_cli",
            "baseline_version": baseline_ver,
            "baseline_raw": baseline_raw,
            "baseline_in_sync": baseline_ver == cli_ver if baseline_ver else True,
        }

    raise RuntimeError(
        "Unable to determine current Blood compiler version from .blood-version, "
        "benchmark/baseline.json, or `blood --version`."
    )


def _http_json(
    url: str,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    payload: dict | None = None,
    timeout: int = 20,
) -> tuple[int, object]:
    req_headers = {
        "User-Agent": "tinyblood-blood-version-watcher",
        "Accept": "application/json",
    }
    if headers:
        req_headers.update(headers)
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
        return resp.status, json.loads(raw) if raw.strip() else {}


def fetch_latest_upstream(
    upstream_repo: str = DEFAULT_UPSTREAM_REPO,
    github_token: str = "",
    include_prerelease: bool = False,
    api_base: str = "https://api.github.com",
    timeout: int = 20,
) -> dict:
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"

    base = api_base.rstrip("/")
    candidates: list[tuple[SemVer, dict]] = []

    if not include_prerelease:
        try:
            _, latest = _http_json(
                f"{base}/repos/{upstream_repo}/releases/latest",
                headers=headers,
                timeout=timeout,
            )
            if isinstance(latest, dict) and latest.get("tag_name"):
                sv = parse_semver(str(latest["tag_name"]))
                if not sv.is_prerelease:
                    return {
                        "version": sv.canonical,
                        "tag": str(latest["tag_name"]),
                        "name": str(latest.get("name") or latest["tag_name"]),
                        "url": str(
                            latest.get("html_url")
                            or f"https://github.com/{upstream_repo}/releases/tag/{latest['tag_name']}"
                        ),
                        "published_at": str(latest.get("published_at") or ""),
                        "notes": str(latest.get("body") or ""),
                        "prerelease": bool(latest.get("prerelease", False)),
                        "source": "github_releases_latest",
                    }
        except (urllib.error.HTTPError, ValueError):
            pass

    try:
        _, releases = _http_json(
            f"{base}/repos/{upstream_repo}/releases?per_page=20",
            headers=headers,
            timeout=timeout,
        )
        if isinstance(releases, list):
            for rel in releases:
                if not isinstance(rel, dict) or rel.get("draft"):
                    continue
                if not include_prerelease and rel.get("prerelease"):
                    continue
                tag = str(rel.get("tag_name") or "")
                try:
                    sv = parse_semver(tag)
                except ValueError:
                    continue
                if not include_prerelease and sv.is_prerelease:
                    continue
                candidates.append(
                    (
                        sv,
                        {
                            "version": sv.canonical,
                            "tag": tag,
                            "name": str(rel.get("name") or tag),
                            "url": str(
                                rel.get("html_url")
                                or f"https://github.com/{upstream_repo}/releases/tag/{tag}"
                            ),
                            "published_at": str(rel.get("published_at") or ""),
                            "notes": str(rel.get("body") or ""),
                            "prerelease": bool(rel.get("prerelease", False) or sv.is_prerelease),
                            "source": "github_releases_list",
                        },
                    )
                )
    except urllib.error.HTTPError:
        pass

    if not candidates:
        _, tags = _http_json(
            f"{base}/repos/{upstream_repo}/tags?per_page=30",
            headers=headers,
            timeout=timeout,
        )
        if isinstance(tags, list):
            for item in tags:
                if not isinstance(item, dict):
                    continue
                tag = str(item.get("name") or "")
                try:
                    sv = parse_semver(tag)
                except ValueError:
                    continue
                if not include_prerelease and sv.is_prerelease:
                    continue
                candidates.append(
                    (
                        sv,
                        {
                            "version": sv.canonical,
                            "tag": tag,
                            "name": tag,
                            "url": f"https://github.com/{upstream_repo}/releases/tag/{tag}",
                            "published_at": "",
                            "notes": "",
                            "prerelease": sv.is_prerelease,
                            "source": "github_tags",
                        },
                    )
                )

    if not candidates:
        raise RuntimeError(f"No valid Blood compiler releases or tags found in {upstream_repo}")

    candidates.sort(key=lambda pair: pair[0], reverse=True)
    return candidates[0][1]


def sanitize_release_notes(notes: str, max_chars: int = 1200) -> str:
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", notes or "").strip()
    if not cleaned:
        return ""
    if len(cleaned) <= max_chars:
        return cleaned
    return cleaned[:max_chars].rstrip() + "\n\n..._(truncated; see full upstream release notes)_"


def build_issue_payload(
    current: dict,
    latest: dict,
    upstream_repo: str = DEFAULT_UPSTREAM_REPO,
    checked_at_utc: str = "",
) -> dict:
    cur_ver = current["version"]
    lat_ver = latest["version"]
    tag = latest.get("tag") or f"v{lat_ver}"
    release_url = latest.get("url") or f"https://github.com/{upstream_repo}/releases/tag/{tag}"
    published = latest.get("published_at") or "N/A"
    baseline_display = current.get("baseline_version") or "N/A"
    checked = checked_at_utc or datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    title = f"{TITLE_PREFIX} (v{cur_ver} -> v{lat_ver})"
    notes_excerpt = sanitize_release_notes(latest.get("notes", ""))
    notes_block = ""
    if notes_excerpt:
        notes_block = (
            "### 上游发行说明摘要 / Upstream Release Notes Excerpt\n\n"
            "<details>\n"
            f"<summary>查看 Blood {tag} 变更摘要 / View Blood {tag} release notes</summary>\n\n"
            f"{notes_excerpt}\n\n"
            "</details>\n\n"
        )

    latest_display = f"`{tag}`" if tag == f"v{lat_ver}" else f"`{tag}` (`v{lat_ver}`)"
    body = (
        f"{TRACKER_MARKER}\n"
        f"{target_marker(lat_ver)}\n"
        f"## Blood 编译器新版本可用 / Blood Compiler Update Available (`v{cur_ver}` → `v{lat_ver}`)\n\n"
        f"自动工具链巡检检测到上游 Blood 编程语言仓库 (`{upstream_repo}`) 已发布新版本 **`{tag}`**，"
        f"而 TinyBlood 当前固定版本仍为 **`v{cur_ver}`**（来源：`{current['source']}`）。\n\n"
        f"Automated CI toolchain tracking detected a newer Blood compiler release **`{tag}`** from `{upstream_repo}`, "
        f"while TinyBlood is currently pinned to **`v{cur_ver}`** (source: `{current['source']}`).\n\n"
        f"| 字段 / Field | 当前值 / Value |\n"
        f"| --- | --- |\n"
        f"| 当前固定版本 / Pinned Version | `v{cur_ver}` (`{current['source']}`) |\n"
        f"| 基准测试记录版本 / Benchmark Baseline | `v{baseline_display}` |\n"
        f"| 上游最新版本 / Latest Upstream | {latest_display} |\n"
        f"| 发布时间 / Published (UTC) | `{published}` |\n"
        f"| 检查时间 / Checked (UTC) | `{checked}` |\n"
        f"| 官方发布页面 / Official Release | [{upstream_repo} {tag}]({release_url}) |\n\n"
        f"{notes_block}"
        f"### 升级与验证检查清单 / Upgrade & Verification Checklist\n\n"
        f"- [ ] 更新本地 Blood 编译器至 `{tag}` 并确认 `blood --version` 输出\n"
        f"- [ ] 更新仓库根目录 `.blood-version` 为 `{lat_ver}`\n"
        f"- [ ] 运行完整编译器门禁：`blood check && blood lint && blood test`\n"
        f"- [ ] 运行 `make bench` 刷新 `benchmark/baseline.json` 并确认 12/12 跨语言校验和完全一致\n"
        f"- [ ] 运行仓库与安全门禁：`./ci/jobs/verify_repo.sh && python3 ci/jobs/verify_lockfiles.py && python3 ci/jobs/audit_ffi_capabilities.py --mode full`\n"
        f"- [ ] 如有语言语法、标准库签名或 `store vintage` 破坏性变更，同步更新 `skills/` 与文档\n\n"
        f"---\n"
        f"_此议题由 `ci/jobs/check_blood_version.py` 自动维护：在同一目标版本存续期间不会重复创建新议题；"
        f"当上游发布更新版本时会自动刷新本议题；当 `.blood-version` 升级完成后会自动关闭。_\n"
    )

    return {
        "title": title,
        "body": body,
        "labels": list(ISSUE_LABELS),
        "target_version": lat_ver,
    }


def decide_tracker_action(
    is_outdated: bool,
    latest_version: str,
    existing_issue: dict | None,
) -> dict:
    if not is_outdated:
        if existing_issue is not None:
            return {
                "operation": "close_resolved",
                "issue_number": existing_issue.get("number") or existing_issue.get("iid"),
            }
        return {"operation": "noop_up_to_date", "issue_number": None}

    if existing_issue is None:
        return {"operation": "create", "issue_number": None}

    body = str(existing_issue.get("body") or existing_issue.get("description") or "")
    number = existing_issue.get("number") or existing_issue.get("iid")
    if target_marker(latest_version) in body:
        return {"operation": "noop_already_tracked", "issue_number": number}

    return {"operation": "update", "issue_number": number}


def _find_tracker_issue(issues: list[dict], body_key: str) -> dict | None:
    for item in issues:
        if not isinstance(item, dict):
            continue
        if "pull_request" in item:
            continue
        body = str(item.get(body_key) or "")
        title = str(item.get("title") or "")
        if TRACKER_MARKER in body or title.startswith(TITLE_PREFIX):
            return item
    return None


def _ensure_github_labels(api_base: str, repo: str, headers: dict[str, str], labels: list[str]) -> None:
    try:
        _, existing = _http_json(
            f"{api_base}/repos/{repo}/labels?per_page=100",
            headers=headers,
        )
        existing_names = {
            str(lbl.get("name")) for lbl in existing if isinstance(lbl, dict) and lbl.get("name")
        } if isinstance(existing, list) else set()
    except urllib.error.HTTPError:
        return

    for label in labels:
        if label in existing_names:
            continue
        color, desc = LABEL_PALETTE.get(label, ("ededed", "Automated toolchain tracking"))
        try:
            _http_json(
                f"{api_base}/repos/{repo}/labels",
                method="POST",
                headers=headers,
                payload={"name": label, "color": color, "description": desc},
            )
        except urllib.error.HTTPError:
            pass


def upsert_github_issue(
    is_outdated: bool,
    current: dict,
    latest: dict,
    payload: dict | None,
    dry_run: bool = False,
) -> str:
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    api_base = os.environ.get("GITHUB_API_URL", "https://api.github.com").rstrip("/")
    assignee = os.environ.get("BLOOD_ISSUE_ASSIGNEE", "ctkqiang").strip()

    if not token or not repo:
        return "bypass_missing_github_credentials"

    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    _, open_issues = _http_json(
        f"{api_base}/repos/{repo}/issues?state=open&per_page=100",
        headers=headers,
    )
    existing = _find_tracker_issue(open_issues if isinstance(open_issues, list) else [], "body")
    decision = decide_tracker_action(is_outdated, latest["version"], existing)
    op = decision["operation"]
    num = decision["issue_number"]

    if op in ("noop_up_to_date", "noop_already_tracked"):
        return f"{op}:#{num}" if num else op

    if dry_run:
        return f"dry_run_{op}:#{num}" if num else f"dry_run_{op}"

    if op == "close_resolved" and num:
        comment = (
            f"### 已升级至最新版本 / Blood Toolchain Up To Date (`v{current['version']}`)\n\n"
            f"TinyBlood 当前固定版本 `v{current['version']}` 已不低于上游最新版本 `v{latest['version']}`，"
            f"自动关闭此跟踪议题。\n\n"
            f"TinyBlood is now pinned to `v{current['version']}` (upstream latest: `v{latest['version']}`). "
            f"Closing this tracking issue automatically.\n"
        )
        _http_json(
            f"{api_base}/repos/{repo}/issues/{num}/comments",
            method="POST",
            headers=headers,
            payload={"body": comment},
        )
        _http_json(
            f"{api_base}/repos/{repo}/issues/{num}",
            method="PATCH",
            headers=headers,
            payload={"state": "closed", "state_reason": "completed"},
        )
        return f"closed_resolved:#{num}"

    assert payload is not None
    if op == "update" and num:
        _http_json(
            f"{api_base}/repos/{repo}/issues/{num}",
            method="PATCH",
            headers=headers,
            payload={"title": payload["title"], "body": payload["body"]},
        )
        comment = (
            f"上游 Blood 编译器发布了更新版本 **`{latest['tag']}`**（`v{latest['version']}`），"
            f"已同步更新本跟踪议题内容与升级检查清单。\n\n"
            f"A newer upstream Blood release **`{latest['tag']}`** (`v{latest['version']}`) is available; "
            f"this tracking issue has been updated in place."
        )
        _http_json(
            f"{api_base}/repos/{repo}/issues/{num}/comments",
            method="POST",
            headers=headers,
            payload={"body": comment},
        )
        return f"updated_issue:#{num}"

    _ensure_github_labels(api_base, repo, headers, payload["labels"])
    issue_body: dict[str, object] = {
        "title": payload["title"],
        "body": payload["body"],
        "labels": payload["labels"],
    }
    if assignee:
        issue_body["assignees"] = [assignee]
    try:
        _, created = _http_json(
            f"{api_base}/repos/{repo}/issues",
            method="POST",
            headers=headers,
            payload=issue_body,
        )
    except urllib.error.HTTPError:
        issue_body.pop("assignees", None)
        _, created = _http_json(
            f"{api_base}/repos/{repo}/issues",
            method="POST",
            headers=headers,
            payload=issue_body,
        )
    created_num = created.get("number") if isinstance(created, dict) else "?"
    created_url = created.get("html_url", "") if isinstance(created, dict) else ""
    return f"created_issue:#{created_num}:{created_url}"


def upsert_gitlab_issue(
    is_outdated: bool,
    current: dict,
    latest: dict,
    payload: dict | None,
    dry_run: bool = False,
) -> str:
    api_url = os.environ.get("CI_API_V4_URL", "").rstrip("/")
    project_id = os.environ.get("CI_PROJECT_ID", "").strip()
    token = (
        os.environ.get("GITLAB_ISSUE_TOKEN", "").strip()
        or os.environ.get("GITLAB_MR_TOKEN", "").strip()
        or os.environ.get("GITLAB_TOKEN", "").strip()
    )
    if not api_url or not project_id or not token:
        return "bypass_missing_gitlab_credentials"

    headers = {"PRIVATE-TOKEN": token}
    query = urllib.parse.urlencode({"state": "opened", "per_page": 100})
    _, open_issues = _http_json(
        f"{api_url}/projects/{project_id}/issues?{query}",
        headers=headers,
    )
    existing = _find_tracker_issue(open_issues if isinstance(open_issues, list) else [], "description")
    decision = decide_tracker_action(is_outdated, latest["version"], existing)
    op = decision["operation"]
    iid = decision["issue_number"]

    if op in ("noop_up_to_date", "noop_already_tracked"):
        return f"{op}:#{iid}" if iid else op

    if dry_run:
        return f"dry_run_{op}:#{iid}" if iid else f"dry_run_{op}"

    if op == "close_resolved" and iid:
        note = (
            f"TinyBlood 当前固定版本 `v{current['version']}` 已不低于上游最新版本 `v{latest['version']}`，"
            f"自动关闭此跟踪议题 / Closing automatically as pinned version is up to date."
        )
        _http_json(
            f"{api_url}/projects/{project_id}/issues/{iid}/notes",
            method="POST",
            headers=headers,
            payload={"body": note},
        )
        _http_json(
            f"{api_url}/projects/{project_id}/issues/{iid}",
            method="PUT",
            headers=headers,
            payload={"state_event": "close"},
        )
        return f"closed_resolved:#{iid}"

    assert payload is not None
    if op == "update" and iid:
        _http_json(
            f"{api_url}/projects/{project_id}/issues/{iid}",
            method="PUT",
            headers=headers,
            payload={
                "title": payload["title"],
                "description": payload["body"],
                "labels": ",".join(payload["labels"]),
            },
        )
        return f"updated_issue:#{iid}"

    _, created = _http_json(
        f"{api_url}/projects/{project_id}/issues",
        method="POST",
        headers=headers,
        payload={
            "title": payload["title"],
            "description": payload["body"],
            "labels": ",".join(payload["labels"]),
        },
    )
    created_iid = created.get("iid") if isinstance(created, dict) else "?"
    created_url = created.get("web_url", "") if isinstance(created, dict) else ""
    return f"created_issue:#{created_iid}:{created_url}"


def write_step_summary(result: dict) -> None:
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY", "").strip()
    if not summary_path:
        return
    status_badge = "UPDATE AVAILABLE" if result["outdated"] else "UP TO DATE"
    lines = [
        "### Blood Toolchain Version Check",
        "",
        "| Field | Value |",
        "| --- | --- |",
        f"| Status | **{status_badge}** |",
        f"| Current Pinned | `v{result['current']['version']}` (`{result['current']['source']}`) |",
        f"| Latest Upstream | `{result['latest']['tag']}` (`v{result['latest']['version']}`) |",
        f"| Upstream Repo | `{result['upstream_repo']}` |",
        f"| Release URL | {result['latest']['url']} |",
        f"| Platform Action | `{result['platform_result']}` |",
        "",
    ]
    with open(summary_path, "a", encoding="utf-8") as fh:
        fh.write("\n".join(lines))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check upstream Blood programming language releases and raise a deduplicated Git issue when outdated."
    )
    parser.add_argument(
        "--version-file",
        default=str(DEFAULT_VERSION_FILE),
        help="Path to the pinned Blood version file (default: .blood-version)",
    )
    parser.add_argument(
        "--baseline-file",
        default=str(DEFAULT_BASELINE_FILE),
        help="Path to benchmark/baseline.json for fallback & sync reporting",
    )
    parser.add_argument(
        "--current-version",
        default="",
        help="Explicitly override current pinned Blood version (for testing)",
    )
    parser.add_argument(
        "--upstream-repo",
        default=DEFAULT_UPSTREAM_REPO,
        help=f"Upstream Blood compiler GitHub repo (default: {DEFAULT_UPSTREAM_REPO})",
    )
    parser.add_argument(
        "--latest-version",
        default="",
        help="Explicitly override latest upstream Blood version (offline testing)",
    )
    parser.add_argument(
        "--release-url",
        default="",
        help="Optional override release URL when --latest-version is supplied",
    )
    parser.add_argument(
        "--release-notes",
        default="",
        help="Optional override release notes when --latest-version is supplied",
    )
    parser.add_argument(
        "--include-prerelease",
        action="store_true",
        help="Include pre-release versions when querying upstream releases",
    )
    parser.add_argument(
        "--platform",
        choices=("plan", "github", "gitlab"),
        default="plan",
        help="Target issue tracker platform (plan = report only without API writes)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Compute version delta and tracker decision without creating/updating issues",
    )
    parser.add_argument(
        "--fail-on-outdated",
        action="store_true",
        help="Exit with code 1 when an upstream Blood update is available",
    )
    parser.add_argument(
        "--json-out",
        default="",
        help="Optional path to write machine-readable JSON result",
    )
    args = parser.parse_args()

    try:
        current = detect_current_version(
            version_file=Path(args.version_file),
            baseline_path=Path(args.baseline_file),
            explicit_version=args.current_version,
        )
        if args.latest_version.strip():
            lat_sv = parse_semver(args.latest_version)
            tag = args.latest_version.strip()
            if not tag.startswith("v"):
                tag = f"v{lat_sv.canonical}"
            latest = {
                "version": lat_sv.canonical,
                "tag": tag,
                "name": tag,
                "url": args.release_url or f"https://github.com/{args.upstream_repo}/releases/tag/{tag}",
                "published_at": "",
                "notes": args.release_notes,
                "prerelease": lat_sv.is_prerelease,
                "source": "cli_override",
            }
        else:
            latest = fetch_latest_upstream(
                upstream_repo=args.upstream_repo,
                github_token=os.environ.get("GITHUB_TOKEN", "").strip(),
                include_prerelease=args.include_prerelease,
            )
    except (OSError, RuntimeError, ValueError, urllib.error.URLError) as exc:
        print(f"BLOOD_VERSION_ERROR: {exc}", file=sys.stderr)
        return 2

    cur_sv = parse_semver(current["version"])
    lat_sv = parse_semver(latest["version"])
    is_outdated = lat_sv > cur_sv
    payload = build_issue_payload(current, latest, args.upstream_repo) if is_outdated else None

    platform_result = "plan_outdated" if is_outdated else "plan_up_to_date"
    try:
        if args.platform == "github":
            platform_result = upsert_github_issue(
                is_outdated=is_outdated,
                current=current,
                latest=latest,
                payload=payload,
                dry_run=args.dry_run,
            )
        elif args.platform == "gitlab":
            platform_result = upsert_gitlab_issue(
                is_outdated=is_outdated,
                current=current,
                latest=latest,
                payload=payload,
                dry_run=args.dry_run,
            )
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", "ignore")
        print(f"BLOOD_VERSION_API_ERROR: HTTP {exc.code} {err_body}", file=sys.stderr)
        return 1

    result = {
        "status": "outdated" if is_outdated else "up_to_date",
        "outdated": is_outdated,
        "upstream_repo": args.upstream_repo,
        "current": current,
        "latest": latest,
        "platform": args.platform,
        "dry_run": args.dry_run,
        "platform_result": platform_result,
        "issue_payload": payload,
    }

    if args.json_out:
        out_path = Path(args.json_out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    write_step_summary(result)

    print(
        f"BLOOD_VERSION_CHECK status={result['status']} "
        f"current={current['version']} latest={latest['version']} "
        f"platform={args.platform} result={platform_result}"
    )

    if args.fail_on_outdated and is_outdated:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
