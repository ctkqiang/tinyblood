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
    noteZh:
      "OpenCode 也读取 .agents/skills/ 与 ~/.agents/skills/；V2 支持在 opencode.json 中注册 \"skills\": [\"./skills\"]。",
    noteEn:
      "Also reads .agents/skills/ and ~/.agents/skills/; OpenCode V2 supports \"skills\": [\"./skills\"] in opencode.json.",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    category: "cli",
    projectPath: ".claude/skills/tinyblood/",
    globalPath: "~/.claude/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a claude-code`,
    noteZh: "激活时加载 SKILL.md，并按需读取 references/ 中的 API 参考与 20 款开发板参数表。",
    noteEn: "Loads SKILL.md on activation and bundled references/ for API specs and all 20 boards on demand.",
  },
  {
    id: "trae",
    name: "Trae",
    category: "ide",
    projectPath: ".trae/skills/tinyblood/",
    globalPath: "~/.trae/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a trae`,
    noteZh: "Trae 从 .trae/skills/ 与 ~/.trae/skills/ 发现 Agent Skills。",
    noteEn: "Trae discovers Agent Skills from .trae/skills/ and ~/.trae/skills/.",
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
    name: "Kiro CLI",
    category: "ide",
    projectPath: ".kiro/skills/tinyblood/",
    globalPath: "~/.kiro/skills/tinyblood/",
    command: "./skills/install.sh --harness kiro",
    noteZh:
      "Kiro CLI 默认代理自动读取 .kiro/skills/ 与 ~/.kiro/skills/；自定义代理需在 resources 中声明 skill://；npx 目标 ID 为 kiro-cli。",
    noteEn:
      "Kiro CLI default agent loads .kiro/skills/ and ~/.kiro/skills/; custom agents need resources skill:// entries; npx target id is kiro-cli.",
  },
  {
    id: "hermes",
    name: "Hermes Agent",
    category: "cli",
    projectPath: ".hermes/skills/tinyblood/",
    globalPath: "~/.hermes/skills/tinyblood/",
    command: `hermes skills install ${REPO_SLUG}/skills/tinyblood`,
    noteZh:
      "hermes skills install 会安装到全局 ~/.hermes/skills/；项目级 .hermes/skills/ 需运行 hermes skills trust；npx 目标 ID 为 hermes-agent。",
    noteEn:
      "hermes skills install writes to global ~/.hermes/skills/; project-local .hermes/skills/ requires hermes skills trust; npx target id is hermes-agent.",
  },
  {
    id: "cursor",
    name: "Cursor",
    category: "ide",
    projectPath: ".cursor/skills/tinyblood/",
    globalPath: "~/.cursor/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a cursor`,
    noteZh: "Cursor 同时读取 .cursor/skills/ 与 .agents/skills/（项目级与用户级）；npx CLI 写入共享 .agents/skills/。",
    noteEn: "Cursor reads both .cursor/skills/ and .agents/skills/ (project and user); npx installs into shared .agents/skills/.",
  },
  {
    id: "codex",
    name: "Codex",
    category: "cli",
    projectPath: ".agents/skills/tinyblood/",
    globalPath: "~/.agents/skills/tinyblood/",
    command: `npx skills add ${REPO_SLUG} --skill tinyblood -a codex`,
    noteZh: "Codex 从当前目录向上扫描仓库内的 .agents/skills/，用户级技能位于 ~/.agents/skills/。",
    noteEn: "Codex scans repository .agents/skills/ from cwd upward and user skills in ~/.agents/skills/.",
  },
  {
    id: "windsurf",
    name: "Windsurf",
    category: "ide",
    projectPath: ".windsurf/skills/tinyblood/",
    globalPath: "~/.codeium/windsurf/skills/tinyblood/",
    command: "./skills/install.sh --harness windsurf",
    noteZh: "Windsurf 读取 .windsurf/skills/ 与 ~/.codeium/windsurf/skills/，同时兼容 .agents/skills/ 与 ~/.agents/skills/。",
    noteEn:
      "Windsurf reads .windsurf/skills/ and ~/.codeium/windsurf/skills/, plus .agents/skills/ and ~/.agents/skills/.",
  },
  {
    id: "cline",
    name: "Cline",
    category: "ide",
    projectPath: ".cline/skills/tinyblood/",
    globalPath: "~/.cline/skills/tinyblood/",
    command: "./skills/install.sh --harness cline",
    noteZh: "Cline 读取工作区 .cline/skills/ 与全局 ~/.cline/skills/；传入 --scope project 可安装到当前固件仓库。",
    noteEn:
      "Cline reads workspace .cline/skills/ and global ~/.cline/skills/; pass --scope project to install into a repository.",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    category: "ide",
    projectPath: ".github/skills/tinyblood/",
    globalPath: "~/.copilot/skills/tinyblood/",
    command: "./skills/install.sh --harness copilot",
    noteZh: "Copilot 支持 .github/skills/（也读取 .claude/skills/ 与 .agents/skills/）以及个人目录 ~/.copilot/skills/、~/.agents/skills/。",
    noteEn:
      "Copilot supports .github/skills/ (also reads .claude/skills/ and .agents/skills/) and personal ~/.copilot/skills/ or ~/.agents/skills/.",
  },
  {
    id: "universal",
    name: "Universal (.agents)",
    category: "universal",
    projectPath: ".agents/skills/tinyblood/",
    globalPath: "~/.agents/skills/tinyblood/",
    command: "./skills/install.sh --harness universal",
    noteZh:
      "共享 .agents/skills/ 约定适配 Goose、Amp 及其他兼容工具；npx -a universal 的全局路径为 ~/.config/agents/skills/。",
    noteEn:
      "The shared .agents/skills/ convention works with Goose, Amp, and other compatible tools; npx -a universal uses ~/.config/agents/skills/ globally.",
  },
];

export const OPENCODE_JSON_SNIPPET = `{
  "$schema": "https://opencode.ai/config.json",
  "skills": [
    "./skills"
  ]
}`;

export const UNIVERSAL_CLI_SNIPPET = `npx skills add ${REPO_SLUG} --skill tinyblood`;

export const SCRIPT_INSTALL_SNIPPET = `./skills/install.sh --harness all --scope project
./skills/install.sh --harness opencode --scope project --project /path/to/my-firmware`;

export const SKILLS_VALIDATION_SOURCES = [
  {
    label: "Agent Skills specification",
    url: "https://agentskills.io/specification",
  },
  {
    label: "vercel-labs/skills supported agents",
    url: "https://github.com/vercel-labs/skills/blob/main/docs/agents.md",
  },
  {
    label: "vercel-labs/skills CLI commands",
    url: "https://github.com/vercel-labs/skills/blob/main/docs/commands.md",
  },
  {
    label: "OpenCode skills",
    url: "https://opencode.ai/docs/skills",
  },
  {
    label: "Claude Code skills",
    url: "https://code.claude.com/docs/en/skills",
  },
  {
    label: "Antigravity skills",
    url: "https://antigravity.google/docs/skills",
  },
  {
    label: "Kiro CLI skills",
    url: "https://kiro.dev/docs/cli/custom-agents/configuration-reference/#skill-resources",
  },
  {
    label: "Hermes Agent skills",
    url: "https://hermes-agent.nousresearch.com/docs/user-guide/features/skills",
  },
  {
    label: "Cursor skills",
    url: "https://cursor.com/docs/context/skills",
  },
  {
    label: "Codex skills",
    url: "https://developers.openai.com/codex/skills",
  },
  {
    label: "Windsurf skills",
    url: "https://docs.windsurf.com/windsurf/cascade/skills",
  },
  {
    label: "Cline skills",
    url: "https://docs.cline.bot/features/skills",
  },
  {
    label: "GitHub Copilot agent skills",
    url: "https://docs.github.com/en/copilot/concepts/agents/about-agent-skills",
  },
] as const;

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
    tableNote: string;
    sourcesTitle: string;
  }
> = {
  zh: {
    universalTitle: "1. 通用 Agent Skills CLI（npx skills，来自 vercel-labs/skills）",
    universalDesc:
      "通过通用 skills CLI 从 GitHub 拉取 skills/tinyblood 并安装到已检测或指定的 AI 编程工具；默认项目级，加 -g 安装到全局。",
    scriptTitle: "2. 内置跨平台安装脚本（支持复制 / 软链）",
    scriptDesc:
      "零依赖 POSIX 脚本，可一次安装到全部 12 个目标，默认作用域为 global；传入 --scope project 安装到单个固件项目。",
    opencodeConfigTitle: "3. OpenCode 配置文件接入 (opencode.json)",
    opencodeConfigDesc:
      "OpenCode V2 支持在项目或全局 opencode.json / opencode.jsonc 的 skills 数组中注册额外技能目录。",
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
    tableNote:
      "路径与命令已对照各工具官方 Agent Skills 文档及 vercel-labs/skills CLI 文档校验；npx skills 默认安装到项目级，加 -g 安装到全局。",
    sourcesTitle: "校验来源",
  },
  en: {
    universalTitle: "1. Universal Agent Skills CLI (npx skills by vercel-labs/skills)",
    universalDesc:
      "Install skills/tinyblood from GitHub into detected or explicitly targeted AI coding harnesses; project scope is the default and -g installs globally.",
    scriptTitle: "2. Built-in Cross-Harness Installer Script",
    scriptDesc:
      "Zero-dependency POSIX script supporting all 12 targets with copy or symlink mode; default scope is global, and --scope project installs into a repository.",
    opencodeConfigTitle: "3. OpenCode Config Registration (opencode.json)",
    opencodeConfigDesc:
      "OpenCode V2 supports registering extra skill directories through the top-level skills array in project or global opencode.json / opencode.jsonc.",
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
    tableNote:
      "Paths and commands are validated against each harness's official Agent Skills docs and the vercel-labs/skills CLI docs; npx skills installs to project scope by default and -g installs globally.",
    sourcesTitle: "Validation Sources",
  },
};
