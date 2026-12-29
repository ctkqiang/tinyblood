# TinyBlood AI Agent Skills ｜ TinyBlood 多平台 AI 智能体技能包

> **Bilingual Single-Page Guide / 中英双语同页指南** — 中文为主，English 同页对照。
> 本目录提供符合开放 Agent Skills（`SKILL.md`）标准的 `tinyblood` 技能包。安装路径与命令均对照各工具官方 Agent Skills 文档及 `vercel-labs/skills`（`npx skills`）受支持工具列表校验，覆盖 **OpenCode、Claude Code、Trae、Antigravity、Kiro CLI、Hermes Agent、Cursor、Codex、Windsurf、Cline、GitHub Copilot** 以及通用 `.agents/skills/` 目录（Goose、Amp 等）。

---

## 1. Quick Install ｜ 一键安装

### Universal CLI (`npx skills`, maintained by `vercel-labs/skills`)

**中文**：使用通用 `skills` CLI 直接从 GitHub 仓库或本地路径安装到已检测或指定的 AI 工具（默认安装到当前项目，加 `-g` 安装到用户全局）：

**English**: Install directly from GitHub or a local clone using the universal `skills` CLI (`vercel-labs/skills`, aligned with the Agent Skills spec). Project scope is the default; add `-g` for global scope:

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood
```

按指定工具安装 / Target a specific harness (`-a` / `--agent` IDs from the `vercel-labs/skills` supported-agents table):

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code
npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode
npx skills add ctkqiang/tinyblood --skill tinyblood -a trae
npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity
npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli
npx skills add ctkqiang/tinyblood --skill tinyblood -a cursor
npx skills add ctkqiang/tinyblood --skill tinyblood -a codex
npx skills add ctkqiang/tinyblood --skill tinyblood -a github-copilot
npx skills add ctkqiang/tinyblood --skill tinyblood -a windsurf
npx skills add ctkqiang/tinyblood --skill tinyblood -a cline
npx skills add ctkqiang/tinyblood --skill tinyblood -a hermes-agent
```

从本地克隆路径安装 / Install from a local path:

```bash
npx skills add ./skills/tinyblood
```

### Built-in Cross-Harness Installer ｜ 内置跨工具安装脚本

**中文**：默认作用域为 `global`（用户级）；安装到单个固件项目请加 `--scope project --project /path/to/my-firmware`。重复目标路径会自动去重。

**English**: Default scope is `global` (user-level). Pass `--scope project --project /path/to/my-firmware` to install into a single firmware repository. Duplicate target paths are installed once.

```bash
./skills/install.sh --harness all
./skills/install.sh --harness claude-code,opencode,trae,antigravity,kiro,hermes
./skills/install.sh --harness opencode --scope project --project /path/to/my-firmware
./skills/install.sh --harness all --symlink
```

---

## 2. Per-Harness Paths & Setup ｜ 各 AI 工具安装路径与配置

| Harness / 工具 | Project Path / 项目级路径 | Global Path / 全局路径 | Direct Command / Setup 配置方式 |
|---|---|---|---|
| **OpenCode** | `.opencode/skills/tinyblood/` | `~/.config/opencode/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode`；也读取 `.claude/skills/` 与 `.agents/skills/`，或在 `opencode.json` 添加 `"skills": ["./skills"]` |
| **Claude Code** | `.claude/skills/tinyblood/` | `~/.claude/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code` |
| **Trae** | `.trae/skills/tinyblood/` | `~/.trae/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a trae` |
| **Antigravity** | `.agents/skills/tinyblood/` | `~/.gemini/config/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity`；也读取 `~/.agents/skills/` |
| **Kiro CLI** | `.kiro/skills/tinyblood/` | `~/.kiro/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli` 或 `./skills/install.sh --harness kiro`；默认代理自动加载，自定义代理需在 `resources` 中声明 `skill://.kiro/skills/**/SKILL.md` |
| **Hermes Agent** | `.hermes/skills/tinyblood/`（需在该仓库运行 `hermes skills trust`） | `~/.hermes/skills/tinyblood/` | `hermes skills install ctkqiang/tinyblood/skills/tinyblood`（安装到全局 `~/.hermes/skills/`）或 `./skills/install.sh --harness hermes`；也支持项目级 `.agents/skills/` |
| **Cursor** | `.cursor/skills/tinyblood/`（也读取 `.agents/skills/`） | `~/.cursor/skills/tinyblood/`（也读取 `~/.agents/skills/`） | `npx skills add ctkqiang/tinyblood --skill tinyblood -a cursor`（CLI 写入共享 `.agents/skills/`，Cursor 可直接读取） |
| **Codex** | `.agents/skills/tinyblood/` | `~/.agents/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a codex` |
| **Windsurf** | `.windsurf/skills/tinyblood/`（也读取 `.agents/skills/`） | `~/.codeium/windsurf/skills/tinyblood/`（也读取 `~/.agents/skills/`） | `npx skills add ctkqiang/tinyblood --skill tinyblood -a windsurf` 或 `./skills/install.sh --harness windsurf` |
| **Cline** | `.cline/skills/tinyblood/` | `~/.cline/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a cline` 或 `./skills/install.sh --harness cline` |
| **GitHub Copilot** | `.github/skills/tinyblood/`（也读取 `.claude/skills/`、`.agents/skills/`） | `~/.copilot/skills/tinyblood/`（也读取 `~/.agents/skills/`） | `npx skills add ctkqiang/tinyblood --skill tinyblood -a github-copilot` 或 `./skills/install.sh --harness copilot` |
| **Universal (`.agents`)** | `.agents/skills/tinyblood/` | `~/.agents/skills/tinyblood/`（共享跨工具目录；`npx -a universal` 全局路径为 `~/.config/agents/skills/`） | `./skills/install.sh --harness universal` |

### OpenCode `opencode.json` Registration ｜ OpenCode 配置示例

**中文**：OpenCode V2 支持在项目或全局 `opencode.json` / `opencode.jsonc` 中通过顶层 `skills` 数组注册额外技能目录。如果希望 OpenCode 直接加载本仓库的 `skills/` 目录：

**English**: OpenCode V2 supports registering extra skill directories through the top-level `skills` array in `opencode.json` / `opencode.jsonc`. To load this repository's `skills/` catalog directly:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": [
    "./skills"
  ]
}
```

---

## 3. Directory Layout ｜ 目录结构

```text
skills/
├── README.md                              # 中英双语跨工具安装指南 / Bilingual cross-harness guide
├── install.sh                             # 一键复制或软链到全部主流 AI 引擎 / Cross-harness installer
└── tinyblood/
    ├── SKILL.md                           # 技能主文件（YAML Frontmatter + 中英双语同页工作流）/ Main bilingual skill
    └── references/
        ├── api-reference.md               # 完整 API 参数与返回值参考（中英同页）/ Bilingual API reference
        └── boards.md                      # 全部 20 款开发板硬件规格表（中英同页）/ Bilingual 20-board specs
```

---

## 4. Validation Sources ｜ 校验来源

- Agent Skills 规范 / Specification: <https://agentskills.io/specification>
- `vercel-labs/skills` CLI 受支持工具与路径 / Supported agents and commands: <https://github.com/vercel-labs/skills/blob/main/docs/agents.md>, <https://github.com/vercel-labs/skills/blob/main/docs/commands.md>
- OpenCode skills: <https://opencode.ai/docs/skills>
- Claude Code skills: <https://code.claude.com/docs/en/skills>
- Trae skills: <https://docs.trae.ai/ide/skills>
- Antigravity skills: <https://antigravity.google/docs/skills>
- Kiro CLI skills: <https://kiro.dev/docs/cli/custom-agents/configuration-reference/#skill-resources>
- Hermes Agent skills: <https://hermes-agent.nousresearch.com/docs/user-guide/features/skills>
- Cursor skills: <https://cursor.com/docs/context/skills>
- Codex skills: <https://developers.openai.com/codex/skills>
- Windsurf skills: <https://docs.windsurf.com/windsurf/cascade/skills>
- Cline skills: <https://docs.cline.bot/features/skills>
- GitHub Copilot agent skills: <https://docs.github.com/en/copilot/concepts/agents/about-agent-skills>
