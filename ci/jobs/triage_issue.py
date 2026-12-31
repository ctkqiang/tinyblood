#!/usr/bin/env python3
import argparse
import json
import re
import sys
from pathlib import Path

TRUSTED_ASSOCIATIONS = {"OWNER", "MEMBER", "COLLABORATOR"}

URL_PATTERN = re.compile(r"https?://[^\s)\]>\"']+", re.IGNORECASE)

SPAM_PATTERNS: tuple[tuple[str, int, re.Pattern[str]], ...] = (
    (
        "gambling_casino_spam",
        5,
        re.compile(
            r"\b(?:online\s+casino|slot\s+gacor|judi\s+online|sports?\s+betting|poker\s+bonus|jackpot\s+slot|baccarat)\b"
            r"|(?:博彩|赌博|棋牌代理|网赌|时时彩|六合彩|体育盘口|真人视讯)",
            re.IGNORECASE,
        ),
    ),
    (
        "crypto_scam_spam",
        5,
        re.compile(
            r"\b(?:seed\s+phrase|wallet\s+recovery|airdrop\s+claim|guaranteed\s+profit|forex\s+signal|crypto\s+doubler|free\s+usdt)\b"
            r"|(?:币圈带单|空投领币|助记词恢复|稳赚不赔|量化跟单|免费领U)",
            re.IGNORECASE,
        ),
    ),
    (
        "seo_promo_spam",
        4,
        re.compile(
            r"\b(?:buy\s+backlinks?|guest\s+post\s+service|seo\s+ranking\s+boost|buy\s+followers|cheap\s+traffic|essay\s+writing\s+service|crack\s+download\s+free)\b"
            r"|(?:代发外链|刷粉刷赞|代写论文|黑帽SEO|灰产引流|办证刻章|发票代开)",
            re.IGNORECASE,
        ),
    ),
    (
        "contact_solicitation_spam",
        4,
        re.compile(
            r"(?:\b(?:whatsapp|telegram|t\.me/|wa\.me/)\b.{0,40}(?:\+?\d{7,}|@[\w_]{4,}|dm\s+me|contact\s+now))"
            r"|(?:加(?:我)?(?:微信|微|VX|vx|扣扣|QQ|飞机|电报)\s*[:：]?\s*[A-Za-z0-9_-]{4,})",
            re.IGNORECASE,
        ),
    ),
    (
        "abusive_profanity",
        5,
        re.compile(
            r"\b(?:fuck\s+you|motherfucker|dumbass\s+repo|go\s+die|kill\s+yourself|piece\s+of\s+shit)\b"
            r"|(?:操你妈|草泥马|去死吧|傻逼项目|废物东西)",
            re.IGNORECASE,
        ),
    ),
)

LABEL_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "security",
        re.compile(r"\b(?:cve|vulnerability|security|exploit|overflow|ffi|capability|sandbox)\b|漏洞|安全|越界", re.IGNORECASE),
    ),
    (
        "board-support",
        re.compile(
            r"\b(?:new\s+board|board\s+support|esp32|esp8266|stm32|rp2040|rp2350|teensy|attiny|arduino|feather|nucleo|mcu)\b"
            r"|开发板|适配板|引脚定义",
            re.IGNORECASE,
        ),
    ),
    (
        "bug",
        re.compile(r"\b(?:bug|crash|panic|error|fail(?:ed|ure)?|broken|regression|stack\s*trace)\b|报错|崩溃|异常|故障|失败", re.IGNORECASE),
    ),
    (
        "enhancement",
        re.compile(r"\b(?:feature|enhancement|proposal|rfc|support\s+for|add\s+support)\b|新功能|特性|建议|增强", re.IGNORECASE),
    ),
    (
        "docs",
        re.compile(r"\b(?:docs?|documentation|readme|typo|translation|i18n|webserial|playground)\b|文档|翻译|示例", re.IGNORECASE),
    ),
    (
        "benchmark",
        re.compile(r"\b(?:benchmark|latency|throughput|performance|sram|flash\s+size)\b|基准测试|性能|内存占用", re.IGNORECASE),
    ),
    (
        "ci-cd",
        re.compile(r"\b(?:ci|cd|workflow|github\s+actions|gitlab|codeql|fuzz|codegen)\b|流水线|工作流", re.IGNORECASE),
    ),
)

LOW_SIGNAL_EXACT = {
    "test",
    "testing",
    "hello",
    "hi",
    "hey",
    "asdf",
    "qwerty",
    "123",
    "1234",
    "12345",
    "spam",
    "first",
    "测试",
    "你好",
    "111",
    "aaa",
}


def meaningful_text(text: str) -> str:
    cleaned = URL_PATTERN.sub(" ", text or "")
    cleaned = re.sub(r"```.*?```", " ", cleaned, flags=re.DOTALL)
    cleaned = re.sub(r"[^\w\u4e00-\u9fff]+", " ", cleaned)
    return " ".join(cleaned.split())


def is_gibberish(text: str) -> bool:
    stripped = text.strip().lower()
    if not stripped:
        return True
    if stripped in LOW_SIGNAL_EXACT:
        return True
    compact = re.sub(r"\s+", "", stripped)
    if len(compact) < 8:
        return True
    unique_count = len(set(compact))
    if len(compact) >= 12 and unique_count <= 4:
        return True
    unique_ratio = unique_count / max(len(compact), 1)
    if 12 <= len(compact) <= 80 and unique_ratio < 0.22:
        return True
    return False


def evaluate_item(
    kind: str,
    title: str,
    body: str,
    author: str,
    author_association: str,
    existing_labels: list[str] | None = None,
    recent_author_titles: list[str] | None = None,
) -> dict:
    assoc = (author_association or "NONE").upper()
    combined = f"{title or ''}\n{body or ''}".strip()
    existing = set(existing_labels or [])

    inferred_labels: list[str] = []
    for label, pattern in LABEL_RULES:
        if pattern.search(combined):
            inferred_labels.append(label)
    if not inferred_labels and kind == "issue":
        inferred_labels.append("triage")
    elif kind == "issue" and "triage" not in existing:
        inferred_labels.append("triage")

    if assoc in TRUSTED_ASSOCIATIONS:
        return {
            "kind": kind,
            "author": author,
            "verdict": "valid",
            "score": 0,
            "reasons": ["trusted_maintainer_exempt"],
            "labels_to_add": sorted(set(inferred_labels) - existing),
            "should_close": False,
            "should_lock": False,
            "lock_reason": None,
            "should_minimize_comment": False,
            "comment_markdown": "",
        }

    score = 0
    reasons: list[str] = []

    for rule_name, weight, pattern in SPAM_PATTERNS:
        if pattern.search(combined):
            score += weight
            reasons.append(rule_name)

    urls = URL_PATTERN.findall(combined)
    external_urls = [
        u for u in urls if not re.match(r"https?://(?:github\.com|gitlab\.com|tinyblood-docs\.pages\.dev|blood-lang\.org)\b", u, re.IGNORECASE)
    ]
    plain = meaningful_text(combined)
    if len(external_urls) >= 4:
        score += 4
        reasons.append(f"excessive_external_links:{len(external_urls)}")
    elif len(external_urls) >= 2 and len(plain) < 40:
        score += 5
        reasons.append("link_drop_low_content")

    if kind == "issue":
        if is_gibberish(meaningful_text(title or "") + " " + meaningful_text(body or "")):
            score += 4
            reasons.append("empty_or_gibberish_issue")
        norm_title = meaningful_text(title or "").lower()
        prior = [meaningful_text(t).lower() for t in (recent_author_titles or []) if t]
        if norm_title and prior.count(norm_title) >= 1:
            score += 5
            reasons.append("duplicate_issue_flood")
        elif len(prior) >= 4:
            score += 4
            reasons.append("rapid_issue_flood")
    else:
        if len(external_urls) >= 1 and is_gibberish(plain):
            score += 5
            reasons.append("spam_link_comment")

    if score >= 5:
        if kind == "issue":
            comment = (
                "<!-- tinyblood-antispam -->\n"
                "### 自动反垃圾治理通知 / Automated Anti-Spam Moderation\n\n"
                "此议题已被自动检测为垃圾内容、恶意刷屏或无效信息，系统已自动关闭并锁定讨论。\n"
                "如果这是误判，请按照仓库议题模板提供完整复现步骤与硬件信息后联系维护者。\n\n"
                "This issue was automatically flagged as spam or low-signal flooding and has been closed and locked. "
                "If you believe this was a mistake, please follow the repository issue template with full reproduction details.\n\n"
                f"- **命中规则 / Signals**: `{', '.join(reasons)}`\n"
            )
            return {
                "kind": kind,
                "author": author,
                "verdict": "spam",
                "score": score,
                "reasons": reasons,
                "labels_to_add": sorted({"spam", "invalid"} - existing),
                "should_close": True,
                "should_lock": True,
                "lock_reason": "spam",
                "should_minimize_comment": False,
                "comment_markdown": comment,
            }

        return {
            "kind": kind,
            "author": author,
            "verdict": "spam",
            "score": score,
            "reasons": reasons,
            "labels_to_add": [],
            "should_close": False,
            "should_lock": False,
            "lock_reason": "spam",
            "should_minimize_comment": True,
            "comment_markdown": "",
        }

    if kind == "issue" and (score >= 3 or len(meaningful_text(body or "")) < 15):
        comment = (
            "<!-- tinyblood-triage-needs-info -->\n"
            "### 议题信息补充提示 / More Information Needed\n\n"
            "感谢反馈！为了更快定位嵌入式硬件与固件问题，请补充以下信息：\n"
            "- 目标开发板型号（如 ESP8266 / ESP32 / Arduino Uno / STM32）\n"
            "- 复现步骤、相关 `.blood` 代码片段或串口日志\n\n"
            "Thanks for opening this issue! To help triage quickly, please add your target board model, "
            "reproduction steps, and relevant `.blood` snippet or serial output.\n"
        )
        return {
            "kind": kind,
            "author": author,
            "verdict": "needs_info",
            "score": score,
            "reasons": reasons or ["short_body"],
            "labels_to_add": sorted((set(inferred_labels) | {"needs-info"}) - existing),
            "should_close": False,
            "should_lock": False,
            "lock_reason": None,
            "should_minimize_comment": False,
            "comment_markdown": comment,
        }

    return {
        "kind": kind,
        "author": author,
        "verdict": "valid",
        "score": score,
        "reasons": reasons,
        "labels_to_add": sorted(set(inferred_labels) - existing),
        "should_close": False,
        "should_lock": False,
        "lock_reason": None,
        "should_minimize_comment": False,
        "comment_markdown": "",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic issue/comment anti-spam and triage classifier.")
    parser.add_argument("--input-json", help="Path to JSON input payload; reads stdin if omitted")
    parser.add_argument("--json-out", help="Optional path to write JSON decision")
    args = parser.parse_args()

    if args.input_json:
        payload = json.loads(Path(args.input_json).read_text(encoding="utf-8"))
    else:
        payload = json.loads(sys.stdin.read())

    decision = evaluate_item(
        kind=payload.get("kind", "issue"),
        title=payload.get("title", ""),
        body=payload.get("body", ""),
        author=payload.get("author", ""),
        author_association=payload.get("author_association", "NONE"),
        existing_labels=payload.get("existing_labels", []),
        recent_author_titles=payload.get("recent_author_titles", []),
    )

    output = json.dumps(decision, indent=2, ensure_ascii=False) + "\n"
    if args.json_out:
        out = Path(args.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(output, encoding="utf-8")
    else:
        sys.stdout.write(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
