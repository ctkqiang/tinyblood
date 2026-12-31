#!/usr/bin/env python3
import argparse
import json
import mimetypes
import os
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

GITEE_API_BASE = "https://gitee.com/api/v5"
GITHUB_API_BASE = "https://api.github.com"


def _http_json(
    url: str,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    payload: dict | None = None,
    timeout: int = 30,
) -> tuple[int, object]:
    req_headers = {
        "User-Agent": "tinyblood-gitee-release-sync",
        "Accept": "application/json",
    }
    if headers:
        req_headers.update(headers)
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json;charset=UTF-8")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
        return resp.status, json.loads(raw) if raw.strip() else {}


def encode_multipart_file(
    fields: dict[str, str],
    file_field: str,
    filename: str,
    file_bytes: bytes,
    boundary: str = "",
) -> tuple[bytes, str]:
    b = boundary or f"----TinyBloodBoundary{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for key, val in fields.items():
        chunks.append(f"--{b}\r\n".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{key}"\r\n\r\n'.encode("utf-8"))
        chunks.append(f"{val}\r\n".encode("utf-8"))
    ctype = mimetypes.guess_type(filename)[0] or "application/octet-stream"
    chunks.append(f"--{b}\r\n".encode("utf-8"))
    chunks.append(
        f'Content-Disposition: form-data; name="{file_field}"; filename="{filename}"\r\n'.encode("utf-8")
    )
    chunks.append(f"Content-Type: {ctype}\r\n\r\n".encode("utf-8"))
    chunks.append(file_bytes)
    chunks.append(f"\r\n--{b}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={b}"


def _upload_gitee_attachment(
    owner: str,
    repo: str,
    release_id: int,
    token: str,
    file_path: Path,
    api_base: str = GITEE_API_BASE,
    timeout: int = 120,
) -> dict:
    body_bytes, content_type = encode_multipart_file(
        fields={"access_token": token},
        file_field="file",
        filename=file_path.name,
        file_bytes=file_path.read_bytes(),
    )
    url = f"{api_base.rstrip('/')}/repos/{owner}/{repo}/releases/{release_id}/attach_files"
    req = urllib.request.Request(
        url,
        data=body_bytes,
        headers={
            "User-Agent": "tinyblood-gitee-release-sync",
            "Content-Type": content_type,
            "Accept": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw) if raw.strip() else {}


def _get_gitee_release_by_tag(
    owner: str,
    repo: str,
    tag: str,
    token: str,
    api_base: str = GITEE_API_BASE,
) -> dict | None:
    enc_tag = urllib.parse.quote(tag, safe="")
    q = urllib.parse.urlencode({"access_token": token})
    url = f"{api_base.rstrip('/')}/repos/{owner}/{repo}/releases/tags/{enc_tag}?{q}"
    try:
        _, data = _http_json(url, method="GET")
        return data if isinstance(data, dict) and data.get("id") else None
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            return None
        raise


def _list_gitee_attachments(
    owner: str,
    repo: str,
    release_id: int,
    token: str,
    api_base: str = GITEE_API_BASE,
) -> dict[str, int]:
    q = urllib.parse.urlencode({"access_token": token, "per_page": 100})
    url = f"{api_base.rstrip('/')}/repos/{owner}/{repo}/releases/{release_id}/attach_files?{q}"
    try:
        _, data = _http_json(url, method="GET")
    except urllib.error.HTTPError:
        return {}
    mapping: dict[str, int] = {}
    if isinstance(data, list):
        for item in data:
            if isinstance(item, dict) and item.get("name") and item.get("id") is not None:
                mapping[str(item["name"])] = int(item["id"])
    return mapping


def upsert_gitee_release(
    owner: str,
    repo: str,
    tag: str,
    title: str,
    body: str,
    prerelease: bool,
    target_commitish: str,
    token: str,
    assets: list[Path],
    overwrite_assets: bool = False,
    dry_run: bool = False,
    api_base: str = GITEE_API_BASE,
) -> dict:
    existing = _get_gitee_release_by_tag(owner, repo, tag, token, api_base=api_base)
    release_body = body.strip() or f"TinyBlood {tag}"
    if dry_run:
        return {
            "tag": tag,
            "action": "dry_run_update" if existing else "dry_run_create",
            "release_id": existing.get("id") if existing else None,
            "uploaded_assets": [p.name for p in assets],
            "skipped_assets": [],
        }

    base = api_base.rstrip("/")
    if existing:
        release_id = int(existing["id"])
        _http_json(
            f"{base}/repos/{owner}/{repo}/releases/{release_id}",
            method="PATCH",
            payload={
                "access_token": token,
                "tag_name": tag,
                "name": title or tag,
                "body": release_body,
                "prerelease": prerelease,
            },
        )
        action = "updated"
    else:
        _, created = _http_json(
            f"{base}/repos/{owner}/{repo}/releases",
            method="POST",
            payload={
                "access_token": token,
                "tag_name": tag,
                "name": title or tag,
                "body": release_body,
                "prerelease": prerelease,
                "target_commitish": target_commitish or "main",
            },
        )
        if not isinstance(created, dict) or not created.get("id"):
            raise RuntimeError(f"Gitee release create returned unexpected payload for {tag}")
        release_id = int(created["id"])
        action = "created"

    existing_attachments = _list_gitee_attachments(owner, repo, release_id, token, api_base=api_base)
    uploaded: list[str] = []
    skipped: list[str] = []
    for asset in assets:
        if not asset.is_file():
            continue
        if asset.name in existing_attachments:
            if not overwrite_assets:
                skipped.append(asset.name)
                continue
            att_id = existing_attachments[asset.name]
            q = urllib.parse.urlencode({"access_token": token})
            try:
                _http_json(
                    f"{base}/repos/{owner}/{repo}/releases/{release_id}/attach_files/{att_id}?{q}",
                    method="DELETE",
                )
            except urllib.error.HTTPError:
                pass
        _upload_gitee_attachment(owner, repo, release_id, token, asset, api_base=api_base)
        uploaded.append(asset.name)

    return {
        "tag": tag,
        "action": action,
        "release_id": release_id,
        "uploaded_assets": uploaded,
        "skipped_assets": skipped,
    }


def _download_file(url: str, dest: Path, headers: dict[str, str] | None = None, timeout: int = 120) -> None:
    req_headers = {"User-Agent": "tinyblood-gitee-release-sync"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        dest.write_bytes(resp.read())


def sync_releases_from_github(
    github_repo: str,
    gitee_owner: str,
    gitee_repo: str,
    gitee_token: str,
    github_token: str = "",
    limit: int = 10,
    dry_run: bool = False,
    github_api_base: str = GITHUB_API_BASE,
    gitee_api_base: str = GITEE_API_BASE,
) -> list[dict]:
    gh_headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if github_token:
        gh_headers["Authorization"] = f"Bearer {github_token}"

    _, releases = _http_json(
        f"{github_api_base.rstrip('/')}/repos/{github_repo}/releases?per_page={limit}",
        headers=gh_headers,
    )
    if not isinstance(releases, list):
        return []

    results: list[dict] = []
    for rel in reversed(releases):
        if not isinstance(rel, dict) or rel.get("draft"):
            continue
        tag = str(rel.get("tag_name") or "").strip()
        if not tag:
            continue
        title = str(rel.get("name") or tag)
        body = str(rel.get("body") or f"TinyBlood {tag}")
        prerelease = bool(rel.get("prerelease", False))
        target_commitish = str(rel.get("target_commitish") or "main")
        gh_assets = rel.get("assets") if isinstance(rel.get("assets"), list) else []

        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            local_assets: list[Path] = []
            if not dry_run:
                existing = _get_gitee_release_by_tag(gitee_owner, gitee_repo, tag, gitee_token, api_base=gitee_api_base)
                existing_att = (
                    _list_gitee_attachments(gitee_owner, gitee_repo, int(existing["id"]), gitee_token, api_base=gitee_api_base)
                    if existing
                    else {}
                )
                for a in gh_assets:
                    if not isinstance(a, dict):
                        continue
                    aname = str(a.get("name") or "").strip()
                    dl_url = str(a.get("browser_download_url") or "").strip()
                    size = int(a.get("size") or 0)
                    if not aname or not dl_url or size > 95 * 1024 * 1024:
                        continue
                    if aname in existing_att:
                        continue
                    dest = tmp_dir / aname
                    _download_file(dl_url, dest)
                    local_assets.append(dest)
            else:
                for a in gh_assets:
                    if isinstance(a, dict) and a.get("name"):
                        local_assets.append(tmp_dir / str(a["name"]))

            res = upsert_gitee_release(
                owner=gitee_owner,
                repo=gitee_repo,
                tag=tag,
                title=title,
                body=body,
                prerelease=prerelease,
                target_commitish=target_commitish,
                token=gitee_token,
                assets=local_assets,
                overwrite_assets=False,
                dry_run=dry_run,
                api_base=gitee_api_base,
            )
            results.append(res)
    return results


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Publish or backfill Gitee Releases and attachments via Gitee Open API v5."
    )
    parser.add_argument("--owner", default="ctkqiang", help="Gitee repository owner")
    parser.add_argument("--repo", default="tinyblood", help="Gitee repository name")
    parser.add_argument("--sync-from-github", default="", help="Sync all published GitHub releases from owner/repo")
    parser.add_argument("--limit", type=int, default=10, help="Max GitHub releases to sync")
    parser.add_argument("--tag", default="", help="Single release tag to publish")
    parser.add_argument("--title", default="", help="Release title")
    parser.add_argument("--body-file", default="", help="Optional markdown file containing release notes")
    parser.add_argument("--prerelease", default="false", help="true or false")
    parser.add_argument("--target-commitish", default="main", help="Target branch or commit SHA")
    parser.add_argument("--assets-dir", default="", help="Directory of files to attach to the release")
    parser.add_argument("--overwrite-assets", action="store_true", help="Replace existing attachments of the same name")
    parser.add_argument("--dry-run", action="store_true", help="Plan release sync without writing to Gitee")
    args = parser.parse_args()

    token = (os.environ.get("GITEE_API_TOKEN") or os.environ.get("GITEE_PUSH_TOKEN") or "").strip()
    if not token:
        print("GITEE_RELEASE_SKIPPED reason=missing_token")
        return 0

    try:
        if args.sync_from_github.strip():
            results = sync_releases_from_github(
                github_repo=args.sync_from_github.strip(),
                gitee_owner=args.owner,
                gitee_repo=args.repo,
                gitee_token=token,
                github_token=os.environ.get("GITHUB_TOKEN", "").strip(),
                limit=args.limit,
                dry_run=args.dry_run,
            )
            for item in results:
                print(
                    f"GITEE_RELEASE_SYNC tag={item['tag']} action={item['action']} "
                    f"uploaded={len(item['uploaded_assets'])} skipped={len(item['skipped_assets'])}"
                )
            summary_path = os.environ.get("GITHUB_STEP_SUMMARY", "").strip()
            if summary_path and results:
                with open(summary_path, "a", encoding="utf-8") as fh:
                    fh.write("\n### Gitee Releases Sync\n\n")
                    for item in results:
                        fh.write(
                            f"- `{item['tag']}`: `{item['action']}` "
                            f"(uploaded `{len(item['uploaded_assets'])}` asset(s))\n"
                        )
            return 0

        if not args.tag.strip():
            print("GITEE_RELEASE_ERROR: provide --tag or --sync-from-github", file=sys.stderr)
            return 2

        body = ""
        if args.body_file and Path(args.body_file).is_file():
            body = Path(args.body_file).read_text(encoding="utf-8")

        assets: list[Path] = []
        if args.assets_dir and Path(args.assets_dir).is_dir():
            assets = sorted(p for p in Path(args.assets_dir).iterdir() if p.is_file())

        is_pre = args.prerelease.strip().lower() in ("1", "true", "yes")
        res = upsert_gitee_release(
            owner=args.owner,
            repo=args.repo,
            tag=args.tag.strip(),
            title=args.title.strip() or f"TinyBlood {args.tag.strip()}",
            body=body,
            prerelease=is_pre,
            target_commitish=args.target_commitish.strip() or "main",
            token=token,
            assets=assets,
            overwrite_assets=args.overwrite_assets,
            dry_run=args.dry_run,
        )
        print(
            f"GITEE_RELEASE_OK tag={res['tag']} action={res['action']} "
            f"uploaded={len(res['uploaded_assets'])} skipped={len(res['skipped_assets'])}"
        )
        return 0
    except (OSError, RuntimeError, ValueError, urllib.error.URLError) as exc:
        print(f"GITEE_RELEASE_ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
