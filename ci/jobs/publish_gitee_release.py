#!/usr/bin/env python3
import argparse
import concurrent.futures
import json
import mimetypes
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

GITEE_API_BASE = "https://gitee.com/api/v5"
GITHUB_API_BASE = "https://api.github.com"
RETRYABLE_HTTP_CODES = {408, 429, 500, 502, 503, 504}
MAX_ATTACHMENT_PAGES = 25


def _sanitize_text(text: str, secret: str = "") -> str:
    if not secret:
        return text
    return text.replace(secret, "***").replace(urllib.parse.quote(secret, safe=""), "***")


def _log(msg: str) -> None:
    print(msg, flush=True)


def _is_retryable_exc(exc: BaseException) -> bool:
    if isinstance(exc, urllib.error.HTTPError):
        return exc.code in RETRYABLE_HTTP_CODES
    return isinstance(exc, (urllib.error.URLError, TimeoutError, socket.timeout, OSError))


def _http_json(
    url: str,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    payload: dict | None = None,
    timeout: int = 45,
    retries: int = 4,
    backoff_base: float = 2.0,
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

    last_exc: BaseException | None = None
    attempts = max(1, retries)
    for attempt in range(1, attempts + 1):
        req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8")
                return resp.status, json.loads(raw) if raw.strip() else {}
        except Exception as exc:
            last_exc = exc
            if attempt >= attempts or not _is_retryable_exc(exc):
                raise
            time.sleep(backoff_base * (2 ** (attempt - 1)))
    assert last_exc is not None
    raise last_exc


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


def _curl_escape(value: str) -> str:
    return value.replace("\\", "\\\\").replace('"', '\\"').replace("\r", "").replace("\n", "")


def _upload_via_curl(
    url: str,
    token: str,
    file_path: Path,
    timeout: int = 300,
) -> tuple[int, str]:
    curl_bin = shutil.which("curl")
    if not curl_bin:
        raise FileNotFoundError("curl binary unavailable")

    resolved = str(file_path.resolve())
    file_form = f'file=@"{_curl_escape(resolved)}";filename="{_curl_escape(file_path.name)}"'
    config_lines = [
        f'url = "{_curl_escape(url)}"',
        'request = "POST"',
        'header = "User-Agent: tinyblood-gitee-release-sync"',
        'header = "Accept: application/json"',
        'header = "Expect:"',
        f'form = "access_token={_curl_escape(token)}"',
        f'form = "{_curl_escape(file_form)}"',
    ]
    cmd = [
        curl_bin,
        "--silent",
        "--show-error",
        "--http1.1",
        "--connect-timeout",
        "30",
        "--max-time",
        str(max(30, timeout)),
        "--speed-limit",
        "1024",
        "--speed-time",
        "60",
        "--write-out",
        "\n%{http_code}",
        "--config",
        "-",
    ]
    proc = subprocess.run(
        cmd,
        input="\n".join(config_lines) + "\n",
        capture_output=True,
        text=True,
        timeout=max(45, timeout + 30),
    )
    if proc.returncode != 0:
        err = _sanitize_text((proc.stderr or proc.stdout or f"curl exit {proc.returncode}").strip(), token)
        raise OSError(f"curl upload failed (exit={proc.returncode}): {err}")

    stdout = proc.stdout or ""
    if "\n" in stdout:
        body_text, status_text = stdout.rsplit("\n", 1)
    else:
        body_text, status_text = "", stdout
    try:
        status = int(status_text.strip())
    except ValueError as exc:
        raise OSError(f"curl upload returned invalid HTTP status: {status_text!r}") from exc
    return status, body_text


def _upload_via_urllib(
    url: str,
    token: str,
    file_path: Path,
    timeout: int = 300,
) -> tuple[int, str]:
    body_bytes, content_type = encode_multipart_file(
        fields={"access_token": token},
        file_field="file",
        filename=file_path.name,
        file_bytes=file_path.read_bytes(),
    )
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
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        err_body = ""
        try:
            err_body = exc.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        return exc.code, err_body


def _upload_gitee_attachment(
    owner: str,
    repo: str,
    release_id: int,
    token: str,
    file_path: Path,
    api_base: str = GITEE_API_BASE,
    timeout: int = 300,
    retries: int = 4,
    backoff_base: float = 3.0,
) -> dict:
    url = f"{api_base.rstrip('/')}/repos/{owner}/{repo}/releases/{release_id}/attach_files"
    size_kb = file_path.stat().st_size / 1024.0
    use_curl = shutil.which("curl") is not None
    attempts = max(1, retries)
    last_error = ""

    for attempt in range(1, attempts + 1):
        _log(
            f"[gitee] uploading {file_path.name} ({size_kb:.1f} KiB) "
            f"attempt {attempt}/{attempts} via {'curl' if use_curl else 'urllib'}"
        )
        try:
            if use_curl:
                status, body_text = _upload_via_curl(url, token, file_path, timeout=timeout)
            else:
                status, body_text = _upload_via_urllib(url, token, file_path, timeout=timeout)

            if 200 <= status < 300:
                return json.loads(body_text) if body_text.strip() else {}

            safe_body = _sanitize_text(body_text.strip()[:240], token)
            last_error = f"HTTP {status} uploading {file_path.name}: {safe_body}"
            if status not in RETRYABLE_HTTP_CODES or attempt >= attempts:
                raise RuntimeError(last_error)
        except Exception as exc:
            if isinstance(exc, RuntimeError) and str(exc) == last_error:
                raise
            last_error = _sanitize_text(f"{type(exc).__name__}: {exc}", token)
            if attempt >= attempts:
                raise RuntimeError(f"Failed uploading {file_path.name} after {attempts} attempts: {last_error}") from exc

        delay = backoff_base * (2 ** (attempt - 1))
        _log(f"[gitee] transient upload failure for {file_path.name}: {last_error}; retrying in {delay:.0f}s")
        time.sleep(delay)

    raise RuntimeError(f"Failed uploading {file_path.name}: {last_error}")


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


def _list_gitee_attachment_ids(
    owner: str,
    repo: str,
    release_id: int,
    token: str,
    api_base: str = GITEE_API_BASE,
) -> dict[str, list[int]]:
    grouped: dict[str, list[int]] = {}
    seen_ids: set[int] = set()
    base = api_base.rstrip("/")

    for page in range(1, MAX_ATTACHMENT_PAGES + 1):
        q = urllib.parse.urlencode({"access_token": token, "page": page, "per_page": 100})
        url = f"{base}/repos/{owner}/{repo}/releases/{release_id}/attach_files?{q}"
        try:
            _, data = _http_json(url, method="GET")
        except urllib.error.HTTPError:
            break
        if not isinstance(data, list) or not data:
            break
        new_in_page = 0
        for item in data:
            if not isinstance(item, dict) or not item.get("name") or item.get("id") is None:
                continue
            att_id = int(item["id"])
            if att_id in seen_ids:
                continue
            seen_ids.add(att_id)
            new_in_page += 1
            grouped.setdefault(str(item["name"]), []).append(att_id)
        if new_in_page == 0 or len(data) < 20:
            break
    return grouped


def _list_gitee_attachments(
    owner: str,
    repo: str,
    release_id: int,
    token: str,
    api_base: str = GITEE_API_BASE,
) -> dict[str, int]:
    grouped = _list_gitee_attachment_ids(owner, repo, release_id, token, api_base=api_base)
    return {name: ids[0] for name, ids in grouped.items() if ids}


def _delete_gitee_attachment(
    owner: str,
    repo: str,
    release_id: int,
    att_id: int,
    token: str,
    api_base: str = GITEE_API_BASE,
) -> None:
    q = urllib.parse.urlencode({"access_token": token})
    url = f"{api_base.rstrip('/')}/repos/{owner}/{repo}/releases/{release_id}/attach_files/{att_id}?{q}"
    try:
        _http_json(url, method="DELETE")
    except urllib.error.HTTPError as exc:
        if exc.code != 404:
            raise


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
    dedupe_assets: bool = True,
    workers: int = 4,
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
            "deduped_assets": 0,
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

    existing_grouped = _list_gitee_attachment_ids(owner, repo, release_id, token, api_base=api_base)
    deduped_count = 0
    if dedupe_assets:
        for name, ids in list(existing_grouped.items()):
            if len(ids) > 1:
                for dup_id in ids[1:]:
                    try:
                        _delete_gitee_attachment(owner, repo, release_id, dup_id, token, api_base=api_base)
                        deduped_count += 1
                    except Exception:
                        pass
                existing_grouped[name] = [ids[0]]

    to_upload: list[Path] = []
    skipped: list[str] = []
    for asset in assets:
        if not asset.is_file():
            continue
        if asset.name in existing_grouped:
            if not overwrite_assets:
                skipped.append(asset.name)
                continue
            for att_id in existing_grouped[asset.name]:
                try:
                    _delete_gitee_attachment(owner, repo, release_id, att_id, token, api_base=api_base)
                except Exception:
                    pass
        to_upload.append(asset)

    uploaded: list[str] = []
    max_workers = max(1, min(workers, len(to_upload))) if to_upload else 1
    if max_workers == 1:
        for asset in to_upload:
            _upload_gitee_attachment(owner, repo, release_id, token, asset, api_base=api_base)
            uploaded.append(asset.name)
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
            future_map = {
                pool.submit(_upload_gitee_attachment, owner, repo, release_id, token, asset, api_base=api_base): asset
                for asset in to_upload
            }
            for fut in concurrent.futures.as_completed(future_map):
                asset = future_map[fut]
                fut.result()
                uploaded.append(asset.name)
        order = {asset.name: idx for idx, asset in enumerate(to_upload)}
        uploaded.sort(key=lambda name: order.get(name, 0))

    return {
        "tag": tag,
        "action": action,
        "release_id": release_id,
        "uploaded_assets": uploaded,
        "skipped_assets": skipped,
        "deduped_assets": deduped_count,
    }


def _download_file(
    url: str,
    dest: Path,
    headers: dict[str, str] | None = None,
    timeout: int = 180,
    retries: int = 4,
    backoff_base: float = 2.0,
) -> None:
    req_headers = {"User-Agent": "tinyblood-gitee-release-sync"}
    if headers:
        req_headers.update(headers)
    attempts = max(1, retries)
    last_exc: BaseException | None = None
    for attempt in range(1, attempts + 1):
        req = urllib.request.Request(url, headers=req_headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp, dest.open("wb") as out:
                while True:
                    chunk = resp.read(65536)
                    if not chunk:
                        break
                    out.write(chunk)
            return
        except Exception as exc:
            last_exc = exc
            if attempt >= attempts or not _is_retryable_exc(exc):
                raise
            time.sleep(backoff_base * (2 ** (attempt - 1)))
    assert last_exc is not None
    raise last_exc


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
    dedupe_assets: bool = True,
    workers: int = 4,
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
                    _list_gitee_attachment_ids(
                        gitee_owner, gitee_repo, int(existing["id"]), gitee_token, api_base=gitee_api_base
                    )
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
                    _log(f"[gitee] downloading {tag}/{aname} ({size / 1024.0:.1f} KiB) from GitHub")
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
                dedupe_assets=dedupe_assets,
                workers=workers,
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
    parser.add_argument(
        "--dedupe-assets",
        action="store_true",
        default=True,
        help="Remove duplicate attachments sharing the same filename on Gitee",
    )
    parser.add_argument("--workers", type=int, default=4, help="Concurrent attachment upload workers")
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
                dedupe_assets=args.dedupe_assets,
                workers=args.workers,
            )
            for item in results:
                print(
                    f"GITEE_RELEASE_SYNC tag={item['tag']} action={item['action']} "
                    f"uploaded={len(item['uploaded_assets'])} skipped={len(item['skipped_assets'])} "
                    f"deduped={item.get('deduped_assets', 0)}"
                )
            summary_path = os.environ.get("GITHUB_STEP_SUMMARY", "").strip()
            if summary_path and results:
                with open(summary_path, "a", encoding="utf-8") as fh:
                    fh.write("\n### Gitee Releases Sync\n\n")
                    for item in results:
                        fh.write(
                            f"- `{item['tag']}`: `{item['action']}` "
                            f"(uploaded `{len(item['uploaded_assets'])}` asset(s), "
                            f"deduped `{item.get('deduped_assets', 0)}`)\n"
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
            dedupe_assets=args.dedupe_assets,
            workers=args.workers,
        )
        print(
            f"GITEE_RELEASE_OK tag={res['tag']} action={res['action']} "
            f"uploaded={len(res['uploaded_assets'])} skipped={len(res['skipped_assets'])} "
            f"deduped={res.get('deduped_assets', 0)}"
        )
        return 0
    except (OSError, RuntimeError, ValueError, urllib.error.URLError) as exc:
        print(f"GITEE_RELEASE_ERROR: {_sanitize_text(str(exc), token)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
