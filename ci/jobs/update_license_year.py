#!/usr/bin/env python3
import argparse
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_LICENSE = ROOT / "LICENSE"

COPYRIGHT_LINE_RE = re.compile(
    r"^(Copyright\s+\(c\)\s+)(\d{4})(?:-(\d{4}))?(\s+.+?)$",
    re.MULTILINE,
)

REQUIRED_LICENSE_MARKERS = (
    "MIT + No Capture License (MITNC-1.1)",
    "LicenseRef-MITNC-1.1",
)


def compute_updated_license(text: str, target_year: int) -> tuple[str, dict]:
    if target_year < 1970 or target_year > 9999:
        raise ValueError(f"Invalid target year: {target_year}")

    for marker in REQUIRED_LICENSE_MARKERS:
        if marker not in text:
            raise ValueError(f"LICENSE missing required marker: {marker}")

    match = COPYRIGHT_LINE_RE.search(text)
    if not match:
        raise ValueError("Could not find 'Copyright (c) <year> <holder>' line in LICENSE")

    prefix, start_str, end_str, holder = match.groups()
    start_year = int(start_str)
    previous_end_year = int(end_str) if end_str else start_year
    previous_line = match.group(0)

    if target_year <= previous_end_year:
        return text, {
            "changed": False,
            "reason": "already_up_to_date",
            "start_year": start_year,
            "previous_end_year": previous_end_year,
            "target_year": target_year,
            "effective_end_year": previous_end_year,
            "previous_line": previous_line,
            "updated_line": previous_line,
        }

    year_span = str(start_year) if target_year == start_year else f"{start_year}-{target_year}"
    updated_line = f"{prefix}{year_span}{holder}"
    updated_text = text[: match.start()] + updated_line + text[match.end() :]

    return updated_text, {
        "changed": True,
        "reason": "updated",
        "start_year": start_year,
        "previous_end_year": previous_end_year,
        "target_year": target_year,
        "effective_end_year": target_year,
        "previous_line": previous_line,
        "updated_line": updated_line,
    }


def update_license_file(
    license_path: Path = DEFAULT_LICENSE,
    target_year: int | None = None,
    dry_run: bool = False,
) -> dict:
    year = target_year if target_year is not None else datetime.datetime.now(datetime.timezone.utc).year
    original_text = license_path.read_text(encoding="utf-8")
    updated_text, result = compute_updated_license(original_text, year)
    result["license_path"] = str(license_path)
    result["dry_run"] = dry_run

    if result["changed"] and not dry_run:
        license_path.write_text(updated_text, encoding="utf-8")

    return result


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Automatically update the copyright year range in LICENSE."
    )
    parser.add_argument(
        "--license",
        default=str(DEFAULT_LICENSE),
        help="Path to the LICENSE file (default: repository root LICENSE)",
    )
    parser.add_argument(
        "--year",
        type=int,
        default=None,
        help="Target copyright year (default: current UTC year)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Compute the update without writing to LICENSE",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Exit non-zero if LICENSE copyright year is behind the target year (implies --dry-run)",
    )
    parser.add_argument(
        "--json-out",
        default="",
        help="Optional path to write machine-readable JSON result",
    )
    args = parser.parse_args()

    try:
        result = update_license_file(
            license_path=Path(args.license),
            target_year=args.year,
            dry_run=args.dry_run or args.check,
        )
    except (OSError, ValueError) as exc:
        print(f"LICENSE_YEAR_ERROR: {exc}", file=sys.stderr)
        return 2

    if args.json_out:
        out_path = Path(args.json_out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")

    status = "NEEDS_UPDATE" if (args.check and result["changed"]) else (
        "UPDATED" if result["changed"] else "UP_TO_DATE"
    )
    print(
        f"LICENSE_YEAR_{status} "
        f"previous='{result['previous_line']}' "
        f"updated='{result['updated_line']}' "
        f"target_year={result['target_year']}"
    )

    if args.check and result["changed"]:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
