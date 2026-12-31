#!/usr/bin/env python3
import glob
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent

REQUIRED_SHARED_JOBS = (
    "ci/jobs/verify_repo.sh",
    "ci/jobs/verify_git_hooks.sh",
    "ci/jobs/security_gates.sh",
    "ci/jobs/unit_fast.sh",
    "ci/jobs/build_docs.sh",
    "ci/jobs/build_esp_firmware.sh",
    "ci/jobs/build_esp8266_firmware.sh",
    "ci/jobs/build_baremetal_firmware.sh",
    "ci/jobs/fuzz.sh",
    "ci/jobs/codegen_baseline.sh",
    "ci/jobs/benchmark.sh",
    "ci/jobs/deploy_docs.sh",
    "ci/jobs/package_release.sh",
    "ci/jobs/summarize_sarif.py",
    "ci/jobs/biweekly_dev_to_main.py",
    "ci/jobs/verify_cross_platform.py",
    "ci/jobs/update_license_year.py",
    "ci/jobs/check_blood_version.py",
)

REQUIRED_TARGETS = (
    "x86_64-unknown-none-elf",
    "aarch64-unknown-none-elf",
    "thumbv7em-none-eabihf",
)

REQUIRED_GITLAB_INCLUDES = (
    "ci/gitlab/fast.yml",
    "ci/gitlab/sast.yml",
    "ci/gitlab/heavy.yml",
    "ci/gitlab/firmware.yml",
    "ci/gitlab/cross-platform.yml",
    "ci/gitlab/release-train.yml",
    "ci/gitlab/deploy.yml",
    "ci/gitlab/release.yml",
)


def read_concat(patterns: list[str]) -> str:
    chunks: list[str] = []
    for pat in patterns:
        for path in sorted(glob.glob(str(ROOT / pat))):
            chunks.append(Path(path).read_text(encoding="utf-8"))
    return "\n".join(chunks)


def main() -> int:
    gh_text = read_concat([".github/workflows/*.yml", ".github/actions/*/action.yml"])
    gl_text = read_concat([".gitlab-ci.yml", "ci/gitlab/*.yml"])
    gitee_text = read_concat([".workflow/*.yml"])
    gh_codegen = (ROOT / ".github/workflows/_reusable-codegen-baseline.yml").read_text(encoding="utf-8")
    gl_heavy = (ROOT / "ci/gitlab/heavy.yml").read_text(encoding="utf-8")
    gl_root = (ROOT / ".gitlab-ci.yml").read_text(encoding="utf-8")

    errors: list[str] = []

    for script in REQUIRED_SHARED_JOBS:
        if not (ROOT / script).is_file():
            errors.append(f"Missing shared CI script: {script}")
        if script not in gh_text:
            errors.append(f"GitHub Actions missing shared script reference: {script}")
        if script not in gl_text:
            errors.append(f"GitLab CI missing shared script reference: {script}")
        if script not in gitee_text:
            errors.append(f"Gitee Go missing shared script reference: {script}")

    for target in REQUIRED_TARGETS:
        if not re.search(rf"\b{re.escape(target)}\b", gh_codegen):
            errors.append(f"GitHub codegen matrix missing target: {target}")
        if not re.search(rf"\b{re.escape(target)}\b", gl_heavy):
            errors.append(f"GitLab codegen matrix missing target: {target}")
        if not re.search(rf"\b{re.escape(target)}\b", gitee_text):
            errors.append(f"Gitee Go codegen matrix missing target: {target}")

    for inc in REQUIRED_GITLAB_INCLUDES:
        if not (ROOT / inc).is_file():
            errors.append(f"Missing GitLab CI template: {inc}")
        if inc not in gl_root:
            errors.append(f".gitlab-ci.yml missing include: {inc}")

    for report_file in ("benchmark-report.md", "benchmark-report.json", "benchmark-summary.txt", "benchmark-metrics.txt"):
        if report_file not in gh_text:
            errors.append(f"GitHub Actions missing benchmark report artifact: {report_file}")
        if report_file not in gl_text:
            errors.append(f"GitLab CI missing benchmark report artifact: {report_file}")
        if report_file not in gitee_text:
            errors.append(f"Gitee Go missing benchmark report artifact: {report_file}")

    if errors:
        for err in errors:
            print(f"MIRROR_DRIFT: {err}", file=sys.stderr)
        return 1

    print(
        f"CI_MIRROR_PARITY_OK shared_jobs={len(REQUIRED_SHARED_JOBS)} "
        f"codegen_targets={len(REQUIRED_TARGETS)} platforms=github,gitlab,gitee"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
