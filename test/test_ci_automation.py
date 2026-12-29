#!/usr/bin/env python3
import datetime
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "ci" / "jobs"))

import biweekly_dev_to_main  # noqa: E402
import summarize_sarif  # noqa: E402
import triage_issue  # noqa: E402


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


if __name__ == "__main__":
    unittest.main()
