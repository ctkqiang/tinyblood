import type { Locale } from "@/data/content";
import { REPO_NAME, REPO_OWNER } from "@/lib/release";

export interface HarnessInstallRow {
  id: string;
  name: string;
  category: "cli" | "ide" | "universal";
  projectPath: string;
  globalPath: string;
  command: string;
  noteZh: string;
  noteEn: string;
}

const REPO_SLUG = `${REPO_OWNER}/${REPO_NAME}`;

export const SKILL_HARNESSES: HarnessInstallRow[] = [
  {
    id: "opencode",
    name: "OpenCode",
    category: "cli",
    projectPath: ".opencode/skills/tinyblood/",
    globalPath: "~/.config/opencode/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a opencode`,
    noteZh: "也支持在 opencode.json 中添加 \"skills\": [\"./skills\"] 直接加载本地技能目录。",
    noteEn: "Also supports registering \"skills\": [\"./skills\"] inside opencode.json.",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    category: "cli",
    projectPath: ".claude/skills/tinyblood/",
    globalPath: "~/.claude/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a claude-code`,
    noteZh: "自动热加载 SKILL.md 及其 references/ 下的 API 与 20 款开发板参数表。",
    noteEn: "Hot-loads SKILL.md and bundled references/ for API specs and all 20 boards.",
  },
  {
    id: "trae",
    name: "Trae",
    category: "ide",
    projectPath: ".trae/skills/tinyblood/",
    globalPath: "~/.trae/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a trae`,
    noteZh: "安装后 Trae 智能体编写 Blood 固件时自动触发中英双语工作流。",
    noteEn: "Automatically activates the bilingual workflow when building Blood firmware in Trae.",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    category: "ide",
    projectPath: ".agents/skills/tinyblood/",
    globalPath: "~/.gemini/config/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a antigravity`,
    noteZh: "支持渐进式披露：仅按需加载 references/api-reference.md 与 boards.md。",
    noteEn: "Uses progressive disclosure to load references/api-reference.md and boards.md on demand.",
  },
  {
    id: "kiro",
    name: "Kiro",
    category: "ide",
    projectPath: ".kiro/skills/tinyblood/",
    globalPath: "~/.kiro/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a kiro-cli`,
    noteZh: "兼容 Kiro 项目级 .kiro/skills 与全局目录安装。",
    noteEn: "Compatible with both project-level .kiro/skills and global Kiro skill directories.",
  },
  {
    id: "hermes",
    name: "Hermes",
    category: "cli",
    projectPath: ".hermes/skills/tinyblood/",
    globalPath: "~/.hermes/skills/tinyblood/",
    command: `hermes skills install github:${REPO_SLUG}/skills/tinyblood`,
    noteZh: "可直接通过 hermes skills install 或 ./skills/install.sh --harness hermes 安装。",
    noteEn: "Install via hermes skills install or ./skills/install.sh --harness hermes.",
  },
  {
    id: "cursor",
    name: "Cursor",
    category: "ide",
    projectPath: ".cursor/skills/tinyblood/",
    globalPath: "~/.cursor/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a cursor`,
    noteZh: "为 Cursor Agent 注入 Blood 语法铁律与 TinyBlood 嵌入式调试流程。",
    noteEn: "Equips Cursor Agent with Blood language laws and the TinyBlood embedded workflow.",
  },
  {
    id: "codex",
    name: "Codex",
    category: "cli",
    projectPath: ".codex/skills/tinyblood/",
    globalPath: "~/.codex/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a codex`,
    noteZh: "兼容 Codex CLI 与项目级 .agents/skills 通用目录。",
    noteEn: "Works with Codex CLI and standard .agents/skills workspace layouts.",
  },
  {
    id: "windsurf",
    name: "Windsurf",
    category: "ide",
    projectPath: ".windsurf/skills/tinyblood/",
    globalPath: "~/.codeium/windsurf/skills/tinyblood/",
    command: "./skills/install.sh --harness windsurf",
    noteZh: "使用仓库内置 install.sh 一键复制或软链接至 Windsurf。",
    noteEn: "Use the bundled install.sh script to copy or symlink into Windsurf.",
  },
  {
    id: "cline",
    name: "Cline",
    category: "ide",
    projectPath: ".cline/skills/tinyblood/",
    globalPath: "~/.cline/skills/tinyblood/",
    command: "./skills/install.sh --harness cline",
    noteZh: "使用 --scope project 可安装到当前固件仓库的 .cline/skills。",
    noteEn: "Pass --scope project to install into your repository's .cline/skills directory.",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    category: "ide",
    projectPath: ".github/skills/tinyblood/",
    globalPath: "~/.copilot/skills/tinyblood/",
    command: "./skills/install.sh --harness copilot",
    noteZh: "支持 .github/skills/tinyblood/ 仓库级共享给整个团队。",
    noteEn: "Supports .github/skills/tinyblood/ for shared team-wide repository guidance.",
  },
  {
    id: "universal",
    name: "Universal (.agents)",
    category: "universal",
    projectPath: ".agents/skills/tinyblood/",
    globalPath: "~/.agents/skills/tinyblood/",
    command: "./skills/install.sh --harness universal",
    noteZh: "遵循开放 agentskills.io 规范，适配 Goose、Amp 及任何支持 .agents/skills 的引擎。",
    noteEn: "Follows the open agentskills.io standard for Goose, Amp, and any .agents/skills harness.",
  },
];

export const OPENCODE_JSON_SNIPPET = `{
  "$schema": "https://opencode.ai/config.json",
  "skills": [
    "./skills"
  ]
}`;

export const UNIVERSAL_CLI_SNIPPET = `npx skills add ${REPO_SLUG} --skill tinyblood`;

export const SCRIPT_INSTALL_SNIPPET = `./skills/install.sh --harness all
./skills/install.sh --harness claude-code,opencode,trae,antigravity,kiro,hermes --scope project`;

export const SKILLS_COPY: Record<
  Locale,
  {
    universalTitle: string;
    universalDesc: string;
    scriptTitle: string;
    scriptDesc: string;
    opencodeConfigTitle: string;
    opencodeConfigDesc: string;
    pickerTitle: string;
    pickerDesc: string;
    projectPathLabel: string;
    globalPathLabel: string;
    bundleTitle: string;
    bundleDesc: string;
    bundleItems: Array<{ path: string; desc: string }>;
    tableTitle: string;
    colHarness: string;
    colProject: string;
    colGlobal: string;
    colCommand: string;
  }
> = {
  zh: {
    universalTitle: "1. 通用 Agent Skills CLI（自动识别工具）",
    universalDesc:
      "一条命令直接从 GitHub 拉取 skills/tinyblood 并安装到本机已安装的 AI 编程工具。",
    scriptTitle: "2. 内置跨平台安装脚本（支持复制 / 软链）",
    scriptDesc:
      "零依赖 POSIX 脚本，可一次安装到全部 12 种引擎，或用 --scope project 安装到单个固件项目。",
    opencodeConfigTitle: "3. OpenCode 配置文件接入 (opencode.json)",
    opencodeConfigDesc:
      "在项目或全局 opencode.json 注册 skills 目录，OpenCode 会自动发现中英同页技能。",
    pickerTitle: "按 AI 编程工具查看专属安装命令",
    pickerDesc:
      "点击下方任意引擎（OpenCode、Claude Code、Trae、Antigravity、Kiro、Hermes 等）获取对应命令与路径：",
    projectPathLabel: "项目级路径",
    globalPathLabel: "全局路径",
    bundleTitle: "技能包内含内容（中英双语同页）",
    bundleDesc:
      "skills/tinyblood 遵循渐进式披露结构，让 AI 模型在编写 Blood 固件时自动掌握语法铁律、6 步标准流程、全部 API 参数与 20 款开发板规格：",
    bundleItems: [
      {
        path: "skills/tinyblood/SKILL.md",
        desc: "中英同页核心技能：Blood 语法铁律（无 import、无 self、service/layer 注入、test/ 规范）与 6 步嵌入式固件开发流程。",
      },
      {
        path: "skills/tinyblood/references/api-reference.md",
        desc: "中英同页 API 速查：tinyblood.monitor、tinyblood.logger、tinyblood.i18n 全部公开接口、参数、返回值与 needs/fails。",
      },
      {
        path: "skills/tinyblood/references/boards.md",
        desc: "中英同页硬件基线表：全部 20 款开发板的精确 SRAM、Flash、逻辑耐压、单脚电流与波特率。",
      },
    ],
    tableTitle: "全部支持的 AI 引擎与安装路径一览",
    colHarness: "AI 工具 / 引擎",
    colProject: "项目级路径",
    colGlobal: "全局路径",
    colCommand: "安装命令",
  },
  en: {
    universalTitle: "1. Universal Agent Skills CLI (Auto-Detect)",
    universalDesc:
      "Install skills/tinyblood directly from GitHub into any detected AI coding harness in one command.",
    scriptTitle: "2. Built-in Cross-Harness Installer Script",
    scriptDesc:
      "Zero-dependency POSIX script supporting all 12 harnesses, --scope project, and --symlink mode.",
    opencodeConfigTitle: "3. OpenCode Config Registration (opencode.json)",
    opencodeConfigDesc:
      "Register the repository's skills directory inside project or global opencode.json for automatic discovery.",
    pickerTitle: "Per-Harness Install Command",
    pickerDesc:
      "Select any AI harness (OpenCode, Claude Code, Trae, Antigravity, Kiro, Hermes, and more) to copy its exact command and paths:",
    projectPathLabel: "Project Path",
    globalPathLabel: "Global Path",
    bundleTitle: "What Is Inside the Bilingual Skill Package",
    bundleDesc:
      "skills/tinyblood ships Chinese and English on the same page using progressive disclosure so agents load Blood laws, workflows, APIs, and board limits on demand:",
    bundleItems: [
      {
        path: "skills/tinyblood/SKILL.md",
        desc: "Single-page bilingual skill covering Blood language laws (no import, no self, service/layer DI, test/ placement) and the 6-step firmware workflow.",
      },
      {
        path: "skills/tinyblood/references/api-reference.md",
        desc: "On-demand bilingual API reference for tinyblood.monitor, tinyblood.logger, and tinyblood.i18n with parameters, returns, needs, and fails.",
      },
      {
        path: "skills/tinyblood/references/boards.md",
        desc: "On-demand bilingual table of all 20 built-in BoardTarget SRAM, Flash, logic voltage, current, and baud limits.",
      },
    ],
    tableTitle: "Supported AI Harnesses & Paths Matrix",
    colHarness: "AI Harness",
    colProject: "Project Path",
    colGlobal: "Global Path",
    colCommand: "Install Command",
  },
};
