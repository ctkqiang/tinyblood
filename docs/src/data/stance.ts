import type { Locale } from "@/data/content";

export interface ContactLink {
  id: string;
  labelZh: string;
  labelEn: string;
  handle: string;
  href: string;
  group: "direct" | "social";
}

export interface StanceLink {
  labelZh: string;
  labelEn: string;
  href: string;
}

export interface StanceCopy {
  eyebrow: string;
  headline: string;
  body: string;
  supportLabel: string;
  supportUrlText: string;
  readFaqLabel: string;
  openSourceMotto: string;
  contactsHeading: string;
  contactsSub: string;
  socialHeading: string;
  projectHeading: string;
  copyright: string;
}

export const SUPPORT_CAMPAIGN_URL = "https://fuckanthropic.com/";

export const OPEN_SOURCE_STANCE_COPY: Record<Locale, StanceCopy> = {
  zh: {
    eyebrow: "开源社区立场 · MITNC-1.1",
    headline: "坚定站在开源社区一边：拒绝 Claude，不认同 Anthropic 的做法",
    body: "我们并非 Claude 的支持者，并正持续将 Claude / Claude Code 彻底移出 TinyBlood 项目。我们坚定站在开源社区这一边，绝不认同也不纵容 Anthropic 对开放生态所做的一切。我们的底线很简单：只要项目与工具真正尊重开源精神，我们都欢迎并乐意同行。",
    supportLabel: "公开声援开源社区",
    supportUrlText: "fuckanthropic.com",
    readFaqLabel: "查看 FAQ 完整说明",
    openSourceMotto: "只要坚持开源，我们就一路同行",
    contactsHeading: "联系维护者",
    contactsSub: "哪吒网络安全的钟智强 (@ctkqiang) · github.com/ctkqiang",
    socialHeading: "社交与技术社区",
    projectHeading: "项目与资源",
    copyright: "© 2026-2027 ctkqiang · MITNC-1.1 (LicenseRef-MITNC-1.1)",
  },
  en: {
    eyebrow: "OPEN-SOURCE STANCE · MITNC-1.1",
    headline: "Standing Firm With Open Source: No Claude, No Anthropic",
    body: "We are not fans of Claude and are actively removing and keeping Claude / Claude Code out of TinyBlood. We stand firmly with the open-source community and do not condone what Anthropic is doing. Our rule is simple: as long as a project is open source and respects the community, we are good to go.",
    supportLabel: "Proudly supporting",
    supportUrlText: "fuckanthropic.com",
    readFaqLabel: "Read full stance in FAQ",
    openSourceMotto: "As long as it is open source, we are good to go.",
    contactsHeading: "Contact Maintainer",
    contactsSub: "Cheng Tze Keong (@ctkqiang · NezhaCyber) · github.com/ctkqiang",
    socialHeading: "Social & Community",
    projectHeading: "Project & Resources",
    copyright: "© 2026-2027 ctkqiang · MITNC-1.1 (LicenseRef-MITNC-1.1)",
  },
};

export const OPEN_SOURCE_STANCE_FAQ = {
  id: "faq-open-source-stance",
  category: "ecosystem" as const,
  badgeZh: "开源立场 · MITNC-1.1",
  badgeEn: "Open-Source Stance · MITNC-1.1",
  qZh: "为什么 TinyBlood 明确拒绝 Claude / Anthropic？项目对开源社区的立场是什么？",
  qEn: "Why does TinyBlood exclude Claude and Anthropic, and where does the project stand on open source?",
  aZh: "我们坚定站在开源社区一边。我们并非 Claude 的支持者，正在彻底清理并禁止 Claude / Claude Code 进入 TinyBlood 代码库、技能包与贡献流程；我们绝不认同也不纵容 Anthropic 的做法，并公开声援 https://fuckanthropic.com/。只要一个项目、工具或生态坚持真正开源，我们都完全开放并乐意合作。",
  aEn: "TinyBlood stands firmly with the open-source community. We are not fans of Claude, we are actively keeping Claude and Claude Code out of this repository, skills, and contributions, and we do not condone what Anthropic is doing—we openly support https://fuckanthropic.com/. As long as a project or tool genuinely respects open source, we are good to go.",
  pointsZh: [
    "许可协议护栏：采用 MIT + No Capture License（MITNC-1.1 / LicenseRef-MITNC-1.1），保护开源贡献不被闭源势力单方面收割与围剿。",
    "仓库与 CI 硬拦截：通过 robots.txt 禁止 ClaudeBot / anthropic-ai 抓取，通过本地 Git Hook、skills/install.sh 与自动化门禁拒绝携带 Claude / Anthropic 标识的提交与 PR。",
    "对真正开源保持 100% 欢迎：OpenCode、Trae、Antigravity、Kiro CLI、Hermes Agent、Codex 等开放标准工具及全部开源社区贡献者均受完整支持。",
    "公开声援社区：我们高度支持 https://fuckanthropic.com/，与坚持自由、透明、开放协作的开发者同行。",
  ],
  pointsEn: [
    "License protection: released under MIT + No Capture License (MITNC-1.1 / LicenseRef-MITNC-1.1) so open-source engineering stays with the community rather than being captured behind closed walls.",
    "Automated enforcement: robots.txt disallows ClaudeBot and anthropic-ai crawlers, while Git hooks, skills/install.sh, and automated repository/PR gates reject Claude or Anthropic tooling and co-authored commits.",
    "100% open to open source: OpenCode, Trae, Antigravity, Kiro CLI, Hermes Agent, Codex, and all open-source contributors are fully welcomed—as long as it is open source, we are good to go.",
    "Community solidarity: we strongly support https://fuckanthropic.com/ and stand with developers defending an open software ecosystem.",
  ],
  links: [
    {
      labelZh: "声援开源：fuckanthropic.com",
      labelEn: "Support Open Source: fuckanthropic.com",
      href: SUPPORT_CAMPAIGN_URL,
    },
    {
      labelZh: "查看 MITNC-1.1 许可证",
      labelEn: "View MITNC-1.1 LICENSE",
      href: "https://github.com/ctkqiang/tinyblood/blob/main/LICENSE",
    },
  ] satisfies StanceLink[],
};

export const MAINTAINER_CONTACTS: ContactLink[] = [
  {
    id: "email",
    labelZh: "电子邮箱",
    labelEn: "Email",
    handle: "johnmelodymel@qq.com",
    href: "mailto:johnmelodymel@qq.com",
    group: "direct",
  },
  {
    id: "website",
    labelZh: "个人官网",
    labelEn: "Website",
    handle: "ctkqiang.xin",
    href: "https://www.ctkqiang.xin",
    group: "direct",
  },
  {
    id: "github",
    labelZh: "GitHub 主页",
    labelEn: "GitHub",
    handle: "@ctkqiang",
    href: "https://github.com/ctkqiang",
    group: "direct",
  },
  {
    id: "nezhacyber",
    labelZh: "哪吒网络安全",
    labelEn: "NezhaCyber Org",
    handle: "github.com/NezhaCyber",
    href: "https://github.com/NezhaCyber",
    group: "direct",
  },
  {
    id: "gitcode",
    labelZh: "GitCode",
    labelEn: "GitCode",
    handle: "ctkqiang_sr",
    href: "https://gitcode.com/ctkqiang_sr",
    group: "direct",
  },
  {
    id: "stackoverflow",
    labelZh: "Stack Overflow",
    labelEn: "Stack Overflow",
    handle: "ctkqiang",
    href: "https://stackoverflow.com/users/10758321/%e9%92%9f%e6%99%ba%e5%bc%ba",
    group: "direct",
  },
  {
    id: "x",
    labelZh: "X (Twitter)",
    labelEn: "X (Twitter)",
    handle: "@nezha_cyber",
    href: "https://x.com/nezha_cyber",
    group: "social",
  },
  {
    id: "bluesky",
    labelZh: "Bluesky",
    labelEn: "Bluesky",
    handle: "@ctkqiang.bsky.social",
    href: "https://bsky.app/profile/ctkqiang.bsky.social",
    group: "social",
  },
  {
    id: "linkedin",
    labelZh: "LinkedIn",
    labelEn: "LinkedIn",
    handle: "in/ctkqiang",
    href: "https://www.linkedin.com/in/ctkqiang/",
    group: "social",
  },
  {
    id: "facebook",
    labelZh: "Facebook",
    labelEn: "Facebook",
    handle: "ctkqiang",
    href: "https://www.facebook.com/profile.php?id=61597538759639",
    group: "social",
  },
  {
    id: "threads",
    labelZh: "Threads",
    labelEn: "Threads",
    handle: "@ctkqiang",
    href: "https://www.threads.net/@ctkqiang",
    group: "social",
  },
  {
    id: "instagram",
    labelZh: "Instagram",
    labelEn: "Instagram",
    handle: "@ctkqiang",
    href: "https://instagram.com/ctkqiang",
    group: "social",
  },
  {
    id: "tiktok",
    labelZh: "TikTok",
    labelEn: "TikTok",
    handle: "@ctkqiang",
    href: "https://www.tiktok.com/@ctkqiang",
    group: "social",
  },
  {
    id: "twitch",
    labelZh: "Twitch",
    labelEn: "Twitch",
    handle: "ctkqiang",
    href: "https://twitch.tv/ctkqiang",
    group: "social",
  },
  {
    id: "wechat",
    labelZh: "微信",
    labelEn: "WeChat",
    handle: "QR",
    href: "https://github.com/ctkqiang/ctkqiang/blob/main/assets/WechatIMG56.jpg?raw=true",
    group: "social",
  },
  {
    id: "xiaohongshu",
    labelZh: "小红书",
    labelEn: "Xiaohongshu",
    handle: "小红书",
    href: "https://www.xiaohongshu.com/user/profile/5dd25c5e000000000100bd7c?xhsshare=userQrCode",
    group: "social",
  },
  {
    id: "weibo",
    labelZh: "微博",
    labelEn: "Weibo",
    handle: "微博",
    href: "https://weibo.com/u/7815275485",
    group: "social",
  },
  {
    id: "douyin",
    labelZh: "抖音",
    labelEn: "Douyin",
    handle: "抖音",
    href: "https://v.douyin.com/ifnLNHT7/",
    group: "social",
  },
  {
    id: "csdn",
    labelZh: "CSDN",
    labelEn: "CSDN",
    handle: "CSDN",
    href: "https://blog.csdn.net/tsz520eee?spm=1000.2115.3001.5343",
    group: "social",
  },
  {
    id: "qq",
    labelZh: "QQ",
    labelEn: "QQ",
    handle: "QQ",
    href: "https://user.qzone.qq.com/3072486255",
    group: "social",
  },
];
