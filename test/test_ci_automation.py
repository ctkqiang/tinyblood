#!/usr/bin/env python3
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "ci" / "jobs"))

import biweekly_dev_to_main  # noqa: E402
import check_banned_agents  # noqa: E402
import check_blood_version  # noqa: E402
import publish_gitee_release  # noqa: E402
import summarize_sarif  # noqa: E402
import triage_issue  # noqa: E402
import update_license_year  # noqa: E402
from unittest import mock  # noqa: E402


class TestIssueTriageAntiSpam(unittest.TestCase):
    def test_blocks_gambling_spam_and_locks_issue(self) -> None:
        res = triage_issue.evaluate_item(
            kind="issue",
            title="Best slot gacor online casino jackpot bonus",
            body="Join now https://spam1.example https://spam2.example whatsapp +1234567890",
            author="spammer99",
            author_association="NONE",
        )
        self.assertEqual(res["verdict"], "spam")
        self.assertTrue(res["should_close"])
        self.assertTrue(res["should_lock"])
        self.assertEqual(res["lock_reason"], "spam")
        self.assertIn("spam", res["labels_to_add"])

    def test_blocks_duplicate_issue_flood(self) -> None:
        res = triage_issue.evaluate_item(
            kind="issue",
            title="Need help with ESP8266 board",
            body="Please check my ESP8266 setup when flashing wifi scanner firmware.",
            author="flooder",
            author_association="NONE",
            recent_author_titles=["Need help with ESP8266 board"],
        )
        self.assertEqual(res["verdict"], "spam")
        self.assertTrue(res["should_close"])
        self.assertTrue(res["should_lock"])

    def test_minimizes_spam_comment(self) -> None:
        res = triage_issue.evaluate_item(
            kind="comment",
            title="",
            body="Claim free usdt airdrop claim here https://scam.example",
            author="bot123",
            author_association="NONE",
        )
        self.assertEqual(res["verdict"], "spam")
        self.assertTrue(res["should_minimize_comment"])

    def test_maintainer_is_never_auto_closed(self) -> None:
        res = triage_issue.evaluate_item(
            kind="issue",
            title="test",
            body="quick note",
            author="ctkqiang",
            author_association="OWNER",
        )
        self.assertEqual(res["verdict"], "valid")
        self.assertFalse(res["should_close"])
        self.assertFalse(res["should_lock"])

    def test_valid_board_bug_gets_labeled_properly(self) -> None:
        res = triage_issue.evaluate_item(
            kind="issue",
            title="fix(esp8266): crash when SRAM exceeds 80KB",
            body="Running demo/esp8266_wifi_scanner.blood on NodeMCU triggers an unexpected error at line 42.",
            author="hardware_dev",
            author_association="FIRST_TIME_CONTRIBUTOR",
        )
        self.assertEqual(res["verdict"], "valid")
        self.assertFalse(res["should_close"])
        self.assertIn("bug", res["labels_to_add"])
        self.assertIn("board-support", res["labels_to_add"])
        self.assertIn("triage", res["labels_to_add"])

    def test_short_issue_requests_more_info(self) -> None:
        res = triage_issue.evaluate_item(
            kind="issue",
            title="ESP32 upload failed",
            body="broken",
            author="new_user",
            author_association="NONE",
        )
        self.assertEqual(res["verdict"], "needs_info")
        self.assertFalse(res["should_close"])
        self.assertIn("needs-info", res["labels_to_add"])


class TestBiweeklyDevToMain(unittest.TestCase):
    def test_iso_week_parity(self) -> None:
        even_fri = datetime.datetime(2026, 1, 9, 9, 0, tzinfo=datetime.timezone.utc)
        odd_fri = datetime.datetime(2026, 1, 2, 9, 0, tzinfo=datetime.timezone.utc)
        self.assertTrue(biweekly_dev_to_main.is_biweekly_run_week(even_fri)[0])
        self.assertFalse(biweekly_dev_to_main.is_biweekly_run_week(odd_fri)[0])

    def test_bypass_when_no_commits_and_ready_when_ahead(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
            subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=repo, check=True)
            subprocess.run(["git", "config", "user.name", "Test"], cwd=repo, check=True)
            (repo / "README.md").write_text("init\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(["git", "commit", "-m", "chore(init): seed"], cwd=repo, check=True, capture_output=True)

            missing = biweekly_dev_to_main.collect_dev_delta("main", "dev", cwd=repo)
            self.assertEqual(missing["status"], "bypass_missing_head")

            subprocess.run(["git", "checkout", "-b", "dev"], cwd=repo, check=True, capture_output=True)
            same = biweekly_dev_to_main.collect_dev_delta("main", "dev", cwd=repo)
            self.assertEqual(same["status"], "bypass_no_changes")

            (repo / "feature.txt").write_text("new work\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(["git", "commit", "-m", "feat(monitor): add feature"], cwd=repo, check=True, capture_output=True)

            ahead = biweekly_dev_to_main.collect_dev_delta("main", "dev", cwd=repo)
            self.assertEqual(ahead["status"], "ready")
            self.assertEqual(ahead["commit_count"], 1)
            payload = biweekly_dev_to_main.build_mr_payload(
                ahead,
                datetime.datetime(2026, 1, 9, 9, 0, tzinfo=datetime.timezone.utc),
                "dev",
                "main",
            )
            self.assertIn("dev to main sync", payload["title"])
            self.assertIn("feat(monitor): add feature", payload["body"])


class TestSarifSummarizer(unittest.TestCase):
    def test_parses_sarif_and_renders_bilingual_markdown(self) -> None:
        sample_sarif = {
            "version": "2.1.0",
            "runs": [
                {
                    "tool": {
                        "driver": {
                            "name": "CodeQL",
                            "rules": [
                                {"id": "py/command-line-injection", "defaultConfiguration": {"level": "error"}}
                            ],
                        }
                    },
                    "results": [
                        {
                            "ruleId": "py/command-line-injection",
                            "message": {"text": "Unsanitized user input flows into subprocess."},
                            "locations": [
                                {
                                    "physicalLocation": {
                                        "artifactLocation": {"uri": "ci/jobs/example.py"},
                                        "region": {"startLine": 42},
                                    }
                                }
                            ],
                        }
                    ],
                }
            ],
        }
        with tempfile.TemporaryDirectory() as tmp:
            sarif_path = Path(tmp) / "python.sarif"
            sarif_path.write_text(json.dumps(sample_sarif), encoding="utf-8")
            summary = summarize_sarif.parse_sarif_files([sarif_path])
            self.assertEqual(summary["total"], 1)
            self.assertEqual(summary["counts"]["error"], 1)
            md = summarize_sarif.render_markdown(summary, "dev", "python")
            self.assertIn("ACTION REQUIRED", md)
            self.assertIn("ci/jobs/example.py:42", md)


class TestBannedAgentAndLicensePolicy(unittest.TestCase):
    def test_rejects_claude_code_pr_signals(self) -> None:
        coauthor = check_banned_agents.detect_banned_agent_usage(
            title="feat(monitor): improve pin table",
            body="Looks good",
            branch="feat/pin-table",
            filenames=["monitor/session.blood"],
            commit_messages=["feat(monitor): add table\n\nCo-Authored-By: Claude <noreply@anthropic.com>"],
        )
        self.assertTrue(coauthor["banned"])
        self.assertTrue(any("commit_msg[0]" in r for r in coauthor["reasons"]))

        dot_claude = check_banned_agents.detect_banned_agent_usage(
            title="chore(skills): add skill",
            filenames=[".claude/skills/tinyblood/SKILL.md"],
        )
        self.assertTrue(dot_claude["banned"])
        self.assertTrue(any("banned_path" in r for r in dot_claude["reasons"]))

        claude_md = check_banned_agents.detect_banned_agent_usage(
            title="docs(ai): update rules",
            filenames=["CLAUDE.md"],
        )
        self.assertTrue(claude_md["banned"])

        body_signal = check_banned_agents.detect_banned_agent_usage(
            title="fix(logger): clamp delta",
            body="Generated with Claude Code",
            filenames=["logger/memory.blood"],
        )
        self.assertTrue(body_signal["banned"])

    def test_allows_clean_non_banned_pr(self) -> None:
        clean = check_banned_agents.detect_banned_agent_usage(
            title="feat(demo): add lora mesh transceiver firmware",
            body="Tested with blood check, blood lint, and blood test on ESP32.",
            branch="feat/lora-demo",
            filenames=["demo/esp32_lora_mesh_node.blood", "test/demo_boards_tests.blood"],
            commit_messages=["feat(demo): add lora mesh transceiver firmware\n\nVerified locally."],
            commit_authors=["ctkqiang <johnmelodymel@qq.com>"],
        )
        self.assertFalse(clean["banned"])
        self.assertEqual(clean["reasons"], [])

    def test_install_script_rejects_banned_harness(self) -> None:
        proc = subprocess.run(
            ["sh", str(ROOT / "skills" / "install.sh"), "--harness", "claude-code", "--scope", "project"],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("MITNC-1.1", proc.stderr)

    def test_repo_passes_mitnc_and_banned_agent_scan(self) -> None:
        violations = check_banned_agents.scan_repo(ROOT)
        self.assertEqual(violations, [])


class TestLicenseYearAutomation(unittest.TestCase):
    SAMPLE_SINGLE = (
        "MIT + No Capture License (MITNC-1.1)\n"
        "SPDX-License-Identifier: LicenseRef-MITNC-1.1\n\n"
        "Copyright (c) 2026 ctkqiang\n\n"
        "Body text.\n"
    )

    def test_extends_single_year_to_range_and_advances_annually(self) -> None:
        updated_2027, res_2027 = update_license_year.compute_updated_license(self.SAMPLE_SINGLE, 2027)
        self.assertTrue(res_2027["changed"])
        self.assertEqual(res_2027["updated_line"], "Copyright (c) 2026-2027 ctkqiang")
        self.assertIn("Copyright (c) 2026-2027 ctkqiang", updated_2027)
        self.assertIn("Body text.\n", updated_2027)

        updated_2028, res_2028 = update_license_year.compute_updated_license(updated_2027, 2028)
        self.assertTrue(res_2028["changed"])
        self.assertEqual(res_2028["updated_line"], "Copyright (c) 2026-2028 ctkqiang")

    def test_is_idempotent_and_never_downgrades(self) -> None:
        updated_2027, _ = update_license_year.compute_updated_license(self.SAMPLE_SINGLE, 2027)

        same_text, same_res = update_license_year.compute_updated_license(updated_2027, 2027)
        self.assertFalse(same_res["changed"])
        self.assertEqual(same_text, updated_2027)

        older_text, older_res = update_license_year.compute_updated_license(updated_2027, 2026)
        self.assertFalse(older_res["changed"])
        self.assertEqual(older_text, updated_2027)

    def test_cli_check_and_write_modes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            lic = Path(tmp) / "LICENSE"
            lic.write_text(self.SAMPLE_SINGLE, encoding="utf-8")

            check_behind = subprocess.run(
                [sys.executable, str(ROOT / "ci" / "jobs" / "update_license_year.py"), "--license", str(lic), "--year", "2027", "--check"],
                capture_output=True,
                text=True,
            )
            self.assertEqual(check_behind.returncode, 1)
            self.assertEqual(lic.read_text(encoding="utf-8"), self.SAMPLE_SINGLE)

            apply_run = subprocess.run(
                [sys.executable, str(ROOT / "ci" / "jobs" / "update_license_year.py"), "--license", str(lic), "--year", "2027"],
                capture_output=True,
                text=True,
            )
            self.assertEqual(apply_run.returncode, 0)
            self.assertIn("Copyright (c) 2026-2027 ctkqiang", lic.read_text(encoding="utf-8"))

            check_ok = subprocess.run(
                [sys.executable, str(ROOT / "ci" / "jobs" / "update_license_year.py"), "--license", str(lic), "--year", "2027", "--check"],
                capture_output=True,
                text=True,
            )
            self.assertEqual(check_ok.returncode, 0)

    def test_repo_license_covers_2027(self) -> None:
        result = update_license_year.update_license_file(ROOT / "LICENSE", target_year=2027, dry_run=True)
        self.assertFalse(result["changed"])
        self.assertEqual(result["updated_line"], "Copyright (c) 2026-2027 ctkqiang")


@unittest.skipIf(os.name == "nt" or shutil.which("bash") is None, "POSIX bash unavailable on this host")
class TestGitHooksCiEnforcement(unittest.TestCase):
    VALID_BODY = (
        "Add deterministic hardware telemetry and pre-flash safety validation across all supported "
        "embedded boards while preserving zero dynamic allocation inside interrupt paths and full "
        "CI mirror parity between GitHub Actions and GitLab CI."
    )

    def _init_repo(self, repo: Path) -> str:
        subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
        subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=repo, check=True)
        subprocess.run(["git", "config", "user.name", "Test User"], cwd=repo, check=True)
        (repo / "README.md").write_text("seed\n", encoding="utf-8")
        subprocess.run(["git", "add", "."], cwd=repo, check=True)
        subprocess.run(
            ["git", "commit", "-m", "chore(init): seed initial repository state", "-m", self.VALID_BODY],
            cwd=repo,
            check=True,
            capture_output=True,
        )
        return subprocess.run(
            ["git", "rev-parse", "HEAD"], cwd=repo, check=True, capture_output=True, text=True
        ).stdout.strip()

    def test_accepts_valid_commit_range_and_rejects_short_commit(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            base_sha = self._init_repo(repo)
            (repo / "a.txt").write_text("ok\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(
                ["git", "commit", "-m", "feat(monitor): enforce pre-flash sram guard", "-m", self.VALID_BODY],
                cwd=repo,
                check=True,
                capture_output=True,
            )
            env_ok = {
                **dict(os.environ),
                "REPO_DIR": str(repo),
                "BASE_SHA": base_sha,
            }
            ok_proc = subprocess.run(
                [str(ROOT / "ci" / "jobs" / "verify_git_hooks.sh")],
                capture_output=True,
                text=True,
                env=env_ok,
            )
            self.assertEqual(ok_proc.returncode, 0, ok_proc.stderr)
            self.assertIn("GIT_HOOKS_PARITY_OK", ok_proc.stdout)

            (repo / "b.txt").write_text("bad\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(
                ["git", "commit", "-m", "wip"],
                cwd=repo,
                check=True,
                capture_output=True,
            )
            bad_proc = subprocess.run(
                [str(ROOT / "ci" / "jobs" / "verify_git_hooks.sh")],
                capture_output=True,
                text=True,
                env=env_ok,
            )
            self.assertNotEqual(bad_proc.returncode, 0)

    def test_skips_auto_merge_commit_subject(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            base_sha = self._init_repo(repo)
            (repo / "m.txt").write_text("merge\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(
                ["git", "commit", "-m", "Merge pull request #99 from ctkqiang/dev"],
                cwd=repo,
                check=True,
                capture_output=True,
            )
            env = {
                **dict(os.environ),
                "REPO_DIR": str(repo),
                "BASE_SHA": base_sha,
            }
            proc = subprocess.run(
                [str(ROOT / "ci" / "jobs" / "verify_git_hooks.sh")],
                capture_output=True,
                text=True,
                env=env,
            )
            self.assertEqual(proc.returncode, 0, proc.stderr)
            self.assertIn("commits_checked=0", proc.stdout)


@unittest.skipIf(os.name == "nt" or shutil.which("bash") is None, "POSIX bash unavailable on this host")
class TestUnifiedBenchmarkReports(unittest.TestCase):
    def test_generates_markdown_json_summary_metrics_and_step_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "bench"
            step_summary = Path(tmp) / "gh_summary.md"
            env = {
                **dict(os.environ),
                "BENCH_OUT_DIR": str(out_dir),
                "BENCH_QUICK": "true",
                "BENCH_SEED": "1337",
                "GITHUB_STEP_SUMMARY": str(step_summary),
            }
            proc = subprocess.run(
                [str(ROOT / "ci" / "jobs" / "benchmark.sh")],
                cwd=ROOT,
                capture_output=True,
                text=True,
                env=env,
            )
            self.assertEqual(proc.returncode, 0, proc.stderr)
            self.assertIn("BENCHMARK_REPORTS_OK", proc.stdout)

            md_path = out_dir / "benchmark-report.md"
            json_path = out_dir / "benchmark-report.json"
            txt_path = out_dir / "benchmark-summary.txt"
            metrics_path = out_dir / "benchmark-metrics.txt"
            for p in (md_path, json_path, txt_path, metrics_path, step_summary):
                self.assertTrue(p.is_file(), f"Missing generated benchmark artifact: {p}")

            md_text = md_path.read_text(encoding="utf-8")
            self.assertIn("TinyBlood Strict Equivalence Benchmark Report", md_text)
            self.assertIn("`board_spec_lookup`", md_text)
            self.assertIn("`pin_electrical_guard_scan`", md_text)
            self.assertEqual(md_text, step_summary.read_text(encoding="utf-8"))

            metrics_text = metrics_path.read_text(encoding="utf-8")
            self.assertIn("# TYPE tinyblood_bench_median_ns_per_op gauge", metrics_text)
            self.assertIn('tinyblood_bench_median_ns_per_op{engine="c",workload="board_spec_lookup"}', metrics_text)

            payload = json.loads(json_path.read_text(encoding="utf-8"))
            self.assertTrue(payload.get("equivalence_verified"))
            self.assertEqual(len(payload["results"]["c"]), 12)


@unittest.skipIf(os.name == "nt" or shutil.which("bash") is None, "POSIX bash unavailable on this host")
class TestReleaseChannelBranchPolicy(unittest.TestCase):
    def test_main_allows_stable_only_and_dev_allows_beta_only(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            repo = tmp_path / "repo"
            repo.mkdir()
            subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
            subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=repo, check=True)
            subprocess.run(["git", "config", "user.name", "Test User"], cwd=repo, check=True)
            (repo / "README.md").write_text("main\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(["git", "commit", "-m", "chore(init): seed main"], cwd=repo, check=True, capture_output=True)
            main_sha = subprocess.run(["git", "rev-parse", "HEAD"], cwd=repo, check=True, capture_output=True, text=True).stdout.strip()

            subprocess.run(["git", "checkout", "-b", "dev"], cwd=repo, check=True, capture_output=True)
            (repo / "dev.txt").write_text("beta\n", encoding="utf-8")
            subprocess.run(["git", "add", "."], cwd=repo, check=True)
            subprocess.run(["git", "commit", "-m", "feat(dev): beta commit"], cwd=repo, check=True, capture_output=True)
            dev_sha = subprocess.run(["git", "rev-parse", "HEAD"], cwd=repo, check=True, capture_output=True, text=True).stdout.strip()

            docs_tar = tmp_path / "tinyblood-docs.tar.gz"
            docs_tar.write_bytes(b"archive")

            def run_pkg(tag: str, sha: str, branch: str = "") -> subprocess.CompletedProcess[str]:
                out_dir = tmp_path / f"out-{tag}-{sha[:6]}"
                env = {
                    **dict(os.environ),
                    "RELEASE_TAG": tag,
                    "REPO_DIR": str(repo),
                    "RELEASE_SHA": sha,
                    "RELEASE_BRANCH": branch,
                    "DOCS_ARCHIVE": str(docs_tar),
                    "OUTPUT_DIR": str(out_dir),
                }
                return subprocess.run(
                    [str(ROOT / "ci" / "jobs" / "package_release.sh")],
                    cwd=ROOT,
                    capture_output=True,
                    text=True,
                    env=env,
                )

            stable_on_main = run_pkg("v0.1.0", main_sha, "main")
            self.assertEqual(stable_on_main.returncode, 0, stable_on_main.stderr)
            self.assertIn("channel=stable prerelease=false", stable_on_main.stdout)

            beta_on_main = run_pkg("v0.1.0-beta.1", main_sha, "main")
            self.assertNotEqual(beta_on_main.returncode, 0)
            self.assertIn("forbidden on main", beta_on_main.stderr)

            stable_on_dev = run_pkg("v0.1.0", dev_sha, "dev")
            self.assertNotEqual(stable_on_dev.returncode, 0)
            self.assertIn("only allowed on main", stable_on_dev.stderr)

            stable_tag_on_dev_commit = run_pkg("v0.1.0", dev_sha, "")
            self.assertNotEqual(stable_tag_on_dev_commit.returncode, 0)
            self.assertIn("must point to a commit on main", stable_tag_on_dev_commit.stderr)

            beta_on_dev = run_pkg("v0.1.0-beta.1", dev_sha, "dev")
            self.assertEqual(beta_on_dev.returncode, 0, beta_on_dev.stderr)
            self.assertIn("channel=beta prerelease=true", beta_on_dev.stdout)


class TestToolingAndBenchmarks(unittest.TestCase):
    def test_benchmark_baseline_has_twelve_checksum_verified_workloads(self) -> None:
        baseline_path = ROOT / "benchmark" / "baseline.json"
        data = json.loads(baseline_path.read_text(encoding="utf-8"))
        self.assertTrue(data["equivalence_verified"])
        blood_res = data["results"]["blood"]
        c_res = data["results"]["c"]
        py_res = data["results"]["python"]
        self.assertEqual(len(blood_res), 12)
        self.assertEqual(set(blood_res.keys()), set(c_res.keys()))
        self.assertEqual(set(blood_res.keys()), set(py_res.keys()))
        for name in blood_res:
            self.assertEqual(blood_res[name]["checksum"], c_res[name]["checksum"], name)
            self.assertEqual(blood_res[name]["checksum"], py_res[name]["checksum"], name)

    def test_ffi_capability_and_lockfile_gates_pass(self) -> None:
        ffi = subprocess.run(
            [sys.executable, str(ROOT / "ci" / "jobs" / "audit_ffi_capabilities.py"), "--mode", "full"],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        self.assertEqual(ffi.returncode, 0, ffi.stdout + ffi.stderr)
        self.assertIn("FFI_CAPABILITY_GATE_OK", ffi.stdout)

        locks = subprocess.run(
            [sys.executable, str(ROOT / "ci" / "jobs" / "verify_lockfiles.py")],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        self.assertEqual(locks.returncode, 0, locks.stdout + locks.stderr)
        self.assertIn("LOCKFILE_INTEGRITY_OK", locks.stdout)

    def test_native_cli_verbs_when_binary_present(self) -> None:
        cli_bin = ROOT / "tinyblood"
        if not cli_bin.is_file() or not os.access(cli_bin, os.X_OK):
            self.skipTest("compiled ./tinyblood binary not present")
        ver = subprocess.run([str(cli_bin), "version"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(ver.returncode, 0, ver.stderr)
        self.assertIn("tinyblood 0.1.0", ver.stdout)

        hlp = subprocess.run([str(cli_bin), "help", "--locale", "en"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(hlp.returncode, 0, hlp.stderr)
        self.assertIn("studio", hlp.stdout)
        self.assertIn("flash", hlp.stdout)

        mon = subprocess.run(
            [str(cli_bin), "--locale", "en"],
            input="q\n",
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        self.assertEqual(mon.returncode, 0, mon.stderr)
        self.assertIn("tinyblood studio", mon.stdout)
        self.assertIn("Serial monitor stopped", mon.stdout)


class TestBloodVersionTracker(unittest.TestCase):
    def test_semver_parsing_and_ordering(self) -> None:
        v25 = check_blood_version.parse_semver("blood 0.0.25 (store vintage #e480e909)")
        v25_tag = check_blood_version.parse_semver("v0.0.25")
        v28_rc = check_blood_version.parse_semver("v0.0.28-rc.1")
        v28 = check_blood_version.parse_semver("0.0.28")
        v010 = check_blood_version.parse_semver("0.1.0")

        self.assertEqual(v25, v25_tag)
        self.assertEqual(v25.canonical, "0.0.25")
        self.assertTrue(v25 < v28_rc < v28 < v010)
        with self.assertRaises(ValueError):
            check_blood_version.parse_semver("no-version-here")

    def test_current_version_detection_precedence_and_fallback(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            vfile = root / ".blood-version"
            bfile = root / "baseline.json"
            bfile.write_text(
                json.dumps({"versions": {"blood": "blood 0.0.25 (store vintage #e480e909)"}}),
                encoding="utf-8",
            )

            fallback = check_blood_version.detect_current_version(vfile, bfile)
            self.assertEqual(fallback["version"], "0.0.25")
            self.assertTrue(fallback["baseline_in_sync"])

            vfile.write_text("# pinned blood compiler\n0.0.26\n", encoding="utf-8")
            from_file = check_blood_version.detect_current_version(vfile, bfile)
            self.assertEqual(from_file["version"], "0.0.26")
            self.assertEqual(from_file["baseline_version"], "0.0.25")
            self.assertFalse(from_file["baseline_in_sync"])

            explicit = check_blood_version.detect_current_version(vfile, bfile, explicit_version="v0.0.27")
            self.assertEqual(explicit["version"], "0.0.27")
            self.assertEqual(explicit["source"], "cli_override")

    def test_deduplication_decision_matrix(self) -> None:
        self.assertEqual(
            check_blood_version.decide_tracker_action(True, "0.0.28", None)["operation"],
            "create",
        )
        same_target = {
            "number": 42,
            "body": f"{check_blood_version.TRACKER_MARKER}\n{check_blood_version.target_marker('0.0.28')}\n",
        }
        self.assertEqual(
            check_blood_version.decide_tracker_action(True, "0.0.28", same_target),
            {"operation": "noop_already_tracked", "issue_number": 42},
        )
        older_target = {
            "number": 42,
            "body": f"{check_blood_version.TRACKER_MARKER}\n{check_blood_version.target_marker('0.0.27')}\n",
        }
        self.assertEqual(
            check_blood_version.decide_tracker_action(True, "0.0.28", older_target),
            {"operation": "update", "issue_number": 42},
        )
        self.assertEqual(
            check_blood_version.decide_tracker_action(False, "0.0.28", same_target),
            {"operation": "close_resolved", "issue_number": 42},
        )
        self.assertEqual(
            check_blood_version.decide_tracker_action(False, "0.0.28", None),
            {"operation": "noop_up_to_date", "issue_number": None},
        )

    def test_issue_payload_is_bilingual_and_passes_triage_antispam(self) -> None:
        current = {
            "version": "0.0.25",
            "raw": "0.0.25",
            "source": ".blood-version",
            "baseline_version": "0.0.25",
            "baseline_in_sync": True,
        }
        latest = {
            "version": "0.0.28",
            "tag": "v0.0.28",
            "name": "v0.0.28",
            "url": "https://github.com/anomalyco/blood/releases/tag/v0.0.28",
            "published_at": "2026-12-30T09:29:24Z",
            "notes": "# Blood 0.0.28\nCompiler and stdlib updates.",
        }
        payload = check_blood_version.build_issue_payload(current, latest)
        self.assertIn("v0.0.25 -> v0.0.28", payload["title"])
        self.assertIn(check_blood_version.TRACKER_MARKER, payload["body"])
        self.assertIn(check_blood_version.target_marker("0.0.28"), payload["body"])
        self.assertIn("Blood 编译器新版本可用", payload["body"])
        self.assertIn("https://github.com/anomalyco/blood/releases/tag/v0.0.28", payload["body"])

        triage = triage_issue.evaluate_item(
            kind="issue",
            title=payload["title"],
            body=payload["body"],
            author="github-actions[bot]",
            author_association="NONE",
        )
        self.assertEqual(triage["verdict"], "valid")
        self.assertFalse(triage["should_close"])

    def test_github_and_gitlab_upsert_deduplication_via_mock_api(self) -> None:
        current = {"version": "0.0.25", "raw": "0.0.25", "source": ".blood-version", "baseline_version": "0.0.25"}
        latest = {
            "version": "0.0.28",
            "tag": "v0.0.28",
            "url": "https://github.com/anomalyco/blood/releases/tag/v0.0.28",
            "published_at": "2026-12-30T09:29:24Z",
            "notes": "",
        }
        payload = check_blood_version.build_issue_payload(current, latest)

        def fake_github_create(url: str, method: str = "GET", headers=None, payload=None, timeout: int = 20):
            if method == "GET" and "/issues?" in url:
                return 200, []
            if method == "GET" and "/labels?" in url:
                return 200, [{"name": "ci-cd"}]
            if method == "POST" and url.endswith("/labels"):
                return 201, {"name": payload["name"]}
            if method == "POST" and url.endswith("/issues"):
                return 201, {"number": 77, "html_url": "https://github.com/ctkqiang/tinyblood/issues/77"}
            raise AssertionError(f"Unexpected call: {method} {url}")

        with mock.patch.dict(os.environ, {"GITHUB_TOKEN": "tok", "GITHUB_REPOSITORY": "ctkqiang/tinyblood"}, clear=False):
            with mock.patch.object(check_blood_version, "_http_json", side_effect=fake_github_create):
                res = check_blood_version.upsert_github_issue(True, current, latest, payload, dry_run=False)
                self.assertEqual(res, "created_issue:#77:https://github.com/ctkqiang/tinyblood/issues/77")

        existing_same = [
            {
                "number": 77,
                "title": payload["title"],
                "body": payload["body"],
            }
        ]
        with mock.patch.dict(os.environ, {"GITHUB_TOKEN": "tok", "GITHUB_REPOSITORY": "ctkqiang/tinyblood"}, clear=False):
            with mock.patch.object(check_blood_version, "_http_json", return_value=(200, existing_same)):
                res = check_blood_version.upsert_github_issue(True, current, latest, payload, dry_run=False)
                self.assertEqual(res, "noop_already_tracked:#77")

        def fake_gitlab_update(url: str, method: str = "GET", headers=None, payload=None, timeout: int = 20):
            if method == "GET" and "/issues?" in url:
                return 200, [
                    {
                        "iid": 15,
                        "title": "chore(toolchain): Blood compiler update available (v0.0.25 -> v0.0.27)",
                        "description": f"{check_blood_version.TRACKER_MARKER}\n{check_blood_version.target_marker('0.0.27')}",
                    }
                ]
            if method == "PUT" and url.endswith("/issues/15"):
                return 200, {"iid": 15}
            raise AssertionError(f"Unexpected GitLab call: {method} {url}")

        with mock.patch.dict(
            os.environ,
            {"CI_API_V4_URL": "https://gitlab.com/api/v4", "CI_PROJECT_ID": "999", "GITLAB_ISSUE_TOKEN": "gltok"},
            clear=False,
        ):
            with mock.patch.object(check_blood_version, "_http_json", side_effect=fake_gitlab_update):
                res = check_blood_version.upsert_gitlab_issue(True, current, latest, payload, dry_run=False)
                self.assertEqual(res, "updated_issue:#15")

    def test_cli_offline_modes_and_step_summary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            out_json = Path(tmp) / "blood-check.json"
            summary_md = Path(tmp) / "summary.md"
            env = {**dict(os.environ), "GITHUB_STEP_SUMMARY": str(summary_md)}

            outdated = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "ci" / "jobs" / "check_blood_version.py"),
                    "--current-version",
                    "0.0.25",
                    "--latest-version",
                    "0.0.28",
                    "--platform",
                    "plan",
                    "--fail-on-outdated",
                    "--json-out",
                    str(out_json),
                ],
                capture_output=True,
                text=True,
                env=env,
            )
            self.assertEqual(outdated.returncode, 1)
            self.assertIn("status=outdated current=0.0.25 latest=0.0.28", outdated.stdout)
            report = json.loads(out_json.read_text(encoding="utf-8"))
            self.assertTrue(report["outdated"])
            self.assertEqual(report["issue_payload"]["target_version"], "0.0.28")
            self.assertIn("UPDATE AVAILABLE", summary_md.read_text(encoding="utf-8"))

            up_to_date = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "ci" / "jobs" / "check_blood_version.py"),
                    "--current-version",
                    "0.0.28",
                    "--latest-version",
                    "0.0.28",
                    "--platform",
                    "plan",
                    "--fail-on-outdated",
                ],
                capture_output=True,
                text=True,
            )
            self.assertEqual(up_to_date.returncode, 0, up_to_date.stderr)
            self.assertIn("status=up_to_date", up_to_date.stdout)


class TestGiteeReleasePublisher(unittest.TestCase):
    def test_multipart_encoding_contains_token_and_file_bytes(self) -> None:
        body, ctype = publish_gitee_release.encode_multipart_file(
            fields={"access_token": "tok123"},
            file_field="file",
            filename="SHA256SUMS.txt",
            file_bytes=b"abc123  demo.bin\n",
            boundary="TESTBOUNDARY",
        )
        self.assertEqual(ctype, "multipart/form-data; boundary=TESTBOUNDARY")
        self.assertIn(b'name="access_token"\r\n\r\ntok123\r\n', body)
        self.assertIn(b'name="file"; filename="SHA256SUMS.txt"\r\n', body)
        self.assertIn(b"abc123  demo.bin\n", body)

    def test_upsert_creates_release_and_skips_duplicate_attachments(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            asset1 = Path(tmp) / "SHA256SUMS.txt"
            asset2 = Path(tmp) / "tinyblood-docs.tar.gz"
            asset1.write_bytes(b"sum1\n")
            asset2.write_bytes(b"archive")

            calls: list[tuple[str, str]] = []
            uploaded: list[str] = []

            def fake_http(url: str, method: str = "GET", headers=None, payload=None, timeout: int = 30):
                calls.append((method, url))
                if method == "GET" and "/releases/tags/" in url:
                    raise publish_gitee_release.urllib.error.HTTPError(url, 404, "Not Found", {}, None)
                if method == "POST" and url.endswith("/releases"):
                    return 201, {"id": 901, "tag_name": payload["tag_name"]}
                if method == "GET" and "/attach_files?" in url:
                    return 200, [{"id": 55, "name": "SHA256SUMS.txt"}]
                raise AssertionError(f"Unexpected HTTP call: {method} {url}")

            def fake_upload(owner, repo, release_id, token, file_path, api_base="", timeout=120):
                uploaded.append(file_path.name)
                return {"id": 56, "name": file_path.name}

            with mock.patch.object(publish_gitee_release, "_http_json", side_effect=fake_http):
                with mock.patch.object(publish_gitee_release, "_upload_gitee_attachment", side_effect=fake_upload):
                    res = publish_gitee_release.upsert_gitee_release(
                        owner="ctkqiang",
                        repo="tinyblood",
                        tag="v0.1.0",
                        title="TinyBlood v0.1.0",
                        body="Release notes",
                        prerelease=False,
                        target_commitish="main",
                        token="tok",
                        assets=[asset1, asset2],
                    )
            self.assertEqual(res["action"], "created")
            self.assertEqual(res["release_id"], 901)
            self.assertEqual(res["skipped_assets"], ["SHA256SUMS.txt"])
            self.assertEqual(res["uploaded_assets"], ["tinyblood-docs.tar.gz"])
            self.assertEqual(uploaded, ["tinyblood-docs.tar.gz"])

    def test_cli_skips_gracefully_without_token(self) -> None:
        env = {k: v for k, v in os.environ.items() if k not in ("GITEE_PUSH_TOKEN", "GITEE_API_TOKEN")}
        proc = subprocess.run(
            [sys.executable, str(ROOT / "ci" / "jobs" / "publish_gitee_release.py"), "--tag", "v0.1.0"],
            capture_output=True,
            text=True,
            env=env,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertIn("GITEE_RELEASE_SKIPPED", proc.stdout)

    def test_paginates_attachments_and_dedupes_existing_duplicates(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            asset_keep = Path(tmp) / "file_00.bin"
            asset_new = Path(tmp) / "tinyblood-docs.tar.gz"
            asset_keep.write_bytes(b"bin")
            asset_new.write_bytes(b"docs")

            page1 = [{"id": 100 + i, "name": f"file_{i:02d}.bin"} for i in range(20)]
            page2 = [
                {"id": 200, "name": "file_00.bin"},
                {"id": 201, "name": "file_20.bin"},
            ]
            deleted_urls: list[str] = []
            uploaded: list[str] = []

            def fake_http(url: str, method: str = "GET", headers=None, payload=None, timeout: int = 45):
                if method == "GET" and "/releases/tags/" in url:
                    return 200, {"id": 777, "tag_name": "v0.1.0"}
                if method == "PATCH" and url.endswith("/releases/777"):
                    return 200, {"id": 777}
                if method == "GET" and "/attach_files?" in url:
                    qs = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
                    if qs.get("page") == ["1"]:
                        return 200, page1
                    if qs.get("page") == ["2"]:
                        return 200, page2
                    return 200, []
                if method == "DELETE" and "/attach_files/" in url:
                    deleted_urls.append(url)
                    return 204, {}
                raise AssertionError(f"Unexpected HTTP call: {method} {url}")

            def fake_upload(owner, repo, release_id, token, file_path, api_base="", timeout=300):
                uploaded.append(file_path.name)
                return {"id": 300, "name": file_path.name}

            with mock.patch.object(publish_gitee_release, "_http_json", side_effect=fake_http):
                with mock.patch.object(publish_gitee_release, "_upload_gitee_attachment", side_effect=fake_upload):
                    res = publish_gitee_release.upsert_gitee_release(
                        owner="ctkqiang",
                        repo="tinyblood",
                        tag="v0.1.0",
                        title="TinyBlood v0.1.0",
                        body="Release notes",
                        prerelease=False,
                        target_commitish="main",
                        token="tok",
                        assets=[asset_keep, asset_new],
                        overwrite_assets=False,
                        dedupe_assets=True,
                        workers=2,
                    )
            self.assertEqual(res["action"], "updated")
            self.assertEqual(res["deduped_assets"], 1)
            self.assertEqual(len(deleted_urls), 1)
            self.assertIn("/attach_files/200?", deleted_urls[0])
            self.assertEqual(res["skipped_assets"], ["file_00.bin"])
            self.assertEqual(res["uploaded_assets"], ["tinyblood-docs.tar.gz"])
            self.assertEqual(uploaded, ["tinyblood-docs.tar.gz"])

    def test_upload_retries_transient_timeout_and_redacts_token(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            asset = Path(tmp) / "tinyblood-docs.tar.gz"
            asset.write_bytes(b"payload-bytes")
            calls = {"n": 0}

            def flaky_curl(url: str, token: str, file_path: Path, timeout: int = 300):
                calls["n"] += 1
                if calls["n"] == 1:
                    raise OSError("curl upload failed (exit=28): Operation timed out with secret-tok-xyz")
                if calls["n"] == 2:
                    return 502, "Bad Gateway"
                return 201, '{"id": 999, "name": "tinyblood-docs.tar.gz"}'

            with mock.patch.object(publish_gitee_release.shutil, "which", return_value="/usr/bin/curl"):
                with mock.patch.object(publish_gitee_release, "_upload_via_curl", side_effect=flaky_curl):
                    with mock.patch.object(publish_gitee_release.time, "sleep", return_value=None):
                        out = publish_gitee_release._upload_gitee_attachment(
                            owner="ctkqiang",
                            repo="tinyblood",
                            release_id=42,
                            token="secret-tok-xyz",
                            file_path=asset,
                            retries=4,
                            backoff_base=0.01,
                        )
            self.assertEqual(calls["n"], 3)
            self.assertEqual(out["id"], 999)
            self.assertNotIn("secret-tok-xyz", publish_gitee_release._sanitize_text("err secret-tok-xyz", "secret-tok-xyz"))

    def test_curl_config_keeps_token_off_command_line(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            asset = Path(tmp) / "tinyblood-docs.tar.gz"
            asset.write_bytes(b"payload")
            captured: dict[str, object] = {}

            def fake_run(cmd, input="", capture_output=True, text=True, timeout=330):
                captured["cmd"] = cmd
                captured["input"] = input
                return subprocess.CompletedProcess(cmd, 0, '{"id": 12}\n201', "")

            with mock.patch.object(publish_gitee_release.shutil, "which", return_value="/usr/bin/curl"):
                with mock.patch.object(publish_gitee_release.subprocess, "run", side_effect=fake_run):
                    status, body = publish_gitee_release._upload_via_curl(
                        "https://gitee.com/api/v5/repos/ctkqiang/tinyblood/releases/9/attach_files",
                        "super-secret-token",
                        asset,
                        timeout=180,
                    )
            self.assertEqual(status, 201)
            self.assertEqual(body, '{"id": 12}')
            self.assertNotIn("super-secret-token", " ".join(captured["cmd"]))
            self.assertIn("--http1.1", captured["cmd"])
            self.assertIn('form = "access_token=super-secret-token"', captured["input"])
            self.assertIn('header = "Expect:"', captured["input"])

    def test_curl_multipart_upload_end_to_end_local_server(self) -> None:
        if shutil.which("curl") is None:
            self.skipTest("curl unavailable")
        import http.server
        import socket
        import threading

        received: dict[str, object] = {}

        class Handler(http.server.BaseHTTPRequestHandler):
            def do_POST(self) -> None:
                length = int(self.headers.get("Content-Length", "0"))
                received["path"] = self.path
                received["body"] = self.rfile.read(length)
                resp = b'{"id": 512, "name": "tinyblood-docs.tar.gz"}'
                self.send_response(201)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(resp)))
                self.end_headers()
                self.wfile.write(resp)

            def log_message(self, fmt: str, *args) -> None:
                return

        try:
            server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
        except OSError:
            self.skipTest("loopback HTTP server blocked in sandbox")
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=1):
                    pass
            except OSError:
                self.skipTest("loopback TCP connection blocked in sandbox")
            with tempfile.TemporaryDirectory() as tmp:
                asset = Path(tmp) / "tinyblood-docs.tar.gz"
                asset.write_bytes(b"tinyblood-release-archive-bytes")
                with mock.patch.dict(
                    os.environ,
                    {"NO_PROXY": "127.0.0.1,localhost", "no_proxy": "127.0.0.1,localhost"},
                    clear=False,
                ):
                    res = publish_gitee_release._upload_gitee_attachment(
                        owner="ctkqiang",
                        repo="tinyblood",
                        release_id=88,
                        token="local-test-token",
                        file_path=asset,
                        api_base=f"http://127.0.0.1:{port}/api/v5",
                        timeout=30,
                        retries=1,
                    )
            self.assertEqual(res["id"], 512)
            self.assertEqual(received["path"], "/api/v5/repos/ctkqiang/tinyblood/releases/88/attach_files")
            body = received["body"]
            self.assertIsInstance(body, bytes)
            self.assertIn(b"local-test-token", body)
            self.assertIn(b"tinyblood-release-archive-bytes", body)
        finally:
            server.shutdown()
            server.server_close()

    def test_mirror_gitee_workflow_avoids_tag_release_race(self) -> None:
        wf = (ROOT / ".github" / "workflows" / "mirror-gitee.yml").read_text(encoding="utf-8")
        self.assertIn("if: github.ref == 'refs/heads/main' || github.event_name == 'workflow_dispatch'", wf)
        self.assertIn("--dedupe-assets", wf)
        self.assertIn("--workers 4", wf)


if __name__ == "__main__":
    unittest.main()
