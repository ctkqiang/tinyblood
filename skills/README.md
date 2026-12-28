# TinyBlood AI Agent Skills ｜ TinyBlood 多平台 AI 智能体技能包

> **Bilingual Single-Page Guide / 中英双语同页指南** — 中文为主，English 同页对照。
> 本目录提供符合开放 Agent Skills（`SKILL.md`）标准的 `tinyblood` 技能包，支持 **Claude Code、OpenCode、Trae、Antigravity、Kiro、Hermes、Cursor、Codex、Windsurf、Cline、GitHub Copilot、Goose、Amp** 等主流 AI 编程工具与模型引擎。

---

## 1. Quick Install ｜ 一键安装

### Universal CLI (`agentskills.io` / `npx skills`)

**中文**：使用通用 `skills` CLI 直接从 GitHub 仓库或本地路径安装到任意已检测的 AI 工具：

**English**: Install directly from GitHub or a local clone into any detected AI harness using the universal `skills` CLI:

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood
```

按指定工具安装 / Target a specific harness:

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code
npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode
npx skills add ctkqiang/tinyblood --skill tinyblood -a trae
npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity
npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli
npx skills add ctkqiang/tinyblood --skill tinyblood -a cursor
npx skills add ctkqiang/tinyblood --skill tinyblood -a codex
```

从本地克隆路径安装 / Install from a local path:

```bash
npx skills add ./skills/tinyblood
```

### Built-in Cross-Harness Installer ｜ 内置跨工具安装脚本

```bash
./skills/install.sh --harness all
./skills/install.sh --harness claude-code,opencode,trae,antigravity,kiro,hermes
./skills/install.sh --harness opencode --scope project --project /path/to/my-firmware
./skills/install.sh --harness all --symlink
```

---

## 2. Per-Harness Paths & Setup ｜ 各 AI 工具安装路径与配置

| Harness / 工具 | Project Path / 项目级路径 | Global Path / 全局路径 | Direct Command / 配置方式 |
|---|---|---|---|
| **OpenCode** | `.opencode/skills/tinyblood/` | `~/.config/opencode/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode` 或在 `opencode.json` 添加 `"skills": ["./skills"]` |
| **Claude Code** | `.claude/skills/tinyblood/` | `~/.claude/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code` |
| **Trae** | `.trae/skills/tinyblood/` | `~/.trae/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a trae` |
| **Antigravity** | `.agents/skills/tinyblood/` | `~/.gemini/config/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity` |
| **Kiro** | `.kiro/skills/tinyblood/` | `~/.kiro/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli` |
| **Hermes** | `.hermes/skills/tinyblood/` | `~/.hermes/skills/tinyblood/` | `hermes skills install github:ctkqiang/tinyblood/skills/tinyblood` 或 `./skills/install.sh --harness hermes` |
| **Cursor** | `.cursor/skills/tinyblood/` | `~/.cursor/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a cursor` |
| **Codex** | `.codex/skills/tinyblood/` | `~/.codex/skills/tinyblood/` | `npx skills add ctkqiang/tinyblood --skill tinyblood -a codex` |
| **Windsurf** | `.windsurf/skills/tinyblood/` | `~/.codeium/windsurf/skills/tinyblood/` | `./skills/install.sh --harness windsurf` |
| **Cline** | `.cline/skills/tinyblood/` | `~/.cline/skills/tinyblood/` | `./skills/install.sh --harness cline` |
| **GitHub Copilot** | `.github/skills/tinyblood/` | `~/.copilot/skills/tinyblood/` | `./skills/install.sh --harness copilot` |
| **Universal (`.agents`)** | `.agents/skills/tinyblood/` | `~/.agents/skills/tinyblood/` | `./skills/install.sh --harness universal` |

### OpenCode `opencode.json` Registration ｜ OpenCode 配置示例

**中文**：如果希望 OpenCode 直接加载本仓库的 `skills/` 目录，可在项目或全局 `opencode.json` 中加入：

**English**: To load this repository's `skills/` catalog directly in OpenCode, register it in `opencode.json`:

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
