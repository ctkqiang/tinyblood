# Contributing to TinyBlood ｜ 贡献指南

> Default language: **English** ｜ Secondary: **简体中文**

---

## English

Thank you for your interest in contributing to **TinyBlood**. TinyBlood is a zero-bloat, zero-telemetry embedded engineering package written in the Blood programming language targeting 20+ microcontrollers (Arduino, ESP8266/ESP32, Raspberry Pi Pico, STM32, Adafruit Feather, Teensy 4.1, and ATtiny85).

Before writing code or opening a Pull Request, please read this guide carefully—especially the **Repository Structure**, **AI Usage Policy**, and **Mandatory Testing Requirements**.

---

### 1. Repository Structure (Read First)

Every contribution must follow the exact directory layout and separation of concerns below:

```text
tinyblood/
├── package.blood          # Blood package manifest
├── main.blood             # Default CLI / simulator entry point
├── monitor/               # Core board specs (board.blood), session, budget & over-voltage guards, service/layer seams
├── logger/                # Firmware logger, per-line SRAM/Flash profiler, hardware pin/PIO/PID table & diagnostics
├── i18n/                  # Bilingual localization catalog (zh default, en secondary)
├── demo/                  # Standalone board firmware demos (one per supported board profile)
├── test/                  # ALL test files (*test*, *tests*), codegen baselines, and differential fuzz suites
├── benchmark/             # Strict multi-language benchmark suite (C11 native + Python + Blood)
├── docs/                  # Bilingual static documentation site, API reference, playground, and WebSerial flasher
├── skills/                # Official AI agent skill packs (skills/tinyblood/SKILL.md + skills/install.sh)
├── ci/                    # Shared GitHub Actions & GitLab CI job scripts, Dockerfile.ci, lockfile & FFI allowlists
└── .githooks/             # Local commit-msg, prepare-commit-msg, and pre-push quality hooks
```

#### Strict Placement & Architecture Rules

1. **Test files belong strictly in `test/`**: Any file whose name contains `test` or `tests` MUST live inside `test/`. Placing test files elsewhere will fail `./ci/jobs/verify_repo.sh`.
2. **Host-verified core + thin C/FFI seam**: Keep firmware logic testable on the host (`monitor/`, `logger/`, `i18n/`). Inject hardware and simulated transports exclusively through Blood `service` / `layer` / `provide` boundaries (`Uploader`, `SerialPort`, `SimUploader`, `SimSerialPort`).
3. **Hardware ceilings & safety**: Strictly honor Flash and SRAM limits in `monitor/board.blood` (from 512B SRAM on ATtiny85 to 8MB Flash on ESP32-S3/Teensy 4.1). Never weaken pre-flash overflow or pin over-voltage guards, and never introduce blocking calls, dynamic allocations, or heavy formatting inside interrupt handlers (ISRs).
4. **Zero-bloat, zero-telemetry, MITNC-1.1**: Do not add analytics, telemetry, unnecessary third-party dependencies, or code incompatible with the **MIT + No Capture License (`LicenseRef-MITNC-1.1`)** in `LICENSE`.
5. **Code language & style**:
   - All `.blood`, `.ts`, and `.tsx` source code must be written strictly in **English** with **zero code comments**.
   - Follow existing Blood data structures and idioms (`BoardTarget`, `BoardSpec`, `MonitorSession`, `FirmwareLogger`, `MemorySnapshot`, `PinTelemetry`, `LineDiagnostic`). Do not invent `import` statements, `self` receivers, `dyn` traits, or unverified abstractions.
   - User-facing CLI output, UI, and documentation default to **Simplified Chinese (`zh`)** with **English (`en`)** secondary, with zero untranslated CJK leaking into English mode.

---

### 2. AI-Assisted Contributions Policy (AI Allowed — Zero AI Slop)

We **allow** contributors to use supported AI coding assistants, **provided you engineer responsibly**. We **strictly reject AI slop** and **ban Claude / Claude Code / Anthropic tooling** under our `MITNC-1.1` license policy.

> **Banned Tooling (Zero Tolerance)**: Any Pull Request, commit, branch, or file generated with or referencing **Claude**, **Claude Code**, `.claude/`, `CLAUDE.md`, or **Anthropic** (`Co-Authored-By: Claude`, `noreply@anthropic.com`, etc.) is **automatically rejected and closed** by Git hooks and CI.

#### What Is Required When Using AI

1. **Make the AI read the requirements first**: Before generating any code, instruct your AI assistant to inspect the repository layout, existing baseline files, this `CONTRIBUTING.md`, and the Blood compiler reference (`blood guide` and `blood guide std`).
2. **Install and load TinyBlood's official Skill Pack (`skills/`)**: Do not prompt an AI blind against Blood syntax or embedded constraints. Install the skill pack from `skills/` first so your AI harness follows TinyBlood's exact laws and patterns:
   ```bash
   # Install into all supported harnesses (project scope)
   ./skills/install.sh --harness all --scope project

   # Or install for your specific harness:
   # opencode, trae, antigravity, kiro, hermes,
   # cursor, codex, windsurf, cline, copilot, universal
   ./skills/install.sh --harness opencode --scope project
   ```
3. **Verify every line yourself**: You must understand, run, and test every line you submit. Unreviewed copy-paste output, hallucinated Blood syntax, fake benchmark numbers, bloated abstractions, or broken PRs will be closed immediately without review.
4. **Disclose AI assistance honestly in commits**: When committing AI-assisted changes, answer `y` at the `.githooks/prepare-commit-msg` prompt (or set `TINYBLOOD_AI_ASSISTED=y`) so the commit subject carries the `[ai-assisted]` prefix.

---

### 3. Mandatory Testing & Unit Tests Before Raising a PR

**No Pull Request will be merged without tests and verified local execution.**

#### Writing Unit Tests

- **Blood firmware / library changes**: Add or update unit tests in `test/` (e.g., `test/tinyblood_tests.blood`, `test/board_tests.blood`, `test/demo_boards_tests.blood`, or a new `test/<feature>_tests.blood`). Cover both happy paths and failure guards (SRAM/Flash overflow, over-voltage, boundary values).
- **C / codegen / embedded safety invariants**: Update `test/codegen/suite.c` and verify `-O0 == -O2 == -Os` differential equivalence via `test/codegen/verify_codegen.py` plus fuzz invariants in `test/fuzz/run_fuzz.py`.
- **CI / tooling / Python scripts**: Add deterministic unit tests in `test/test_ci_automation.py`.

#### Pre-PR Local Verification Checklist

Run the applicable checks locally **before** opening your Pull Request:

```bash
# 1. Blood typecheck, lint, debug tests, and release tests
make verify
make test-release

# 2. Repository hygiene, syntax checks, and GitHub/GitLab CI mirror parity
./ci/jobs/verify_repo.sh

# 3. Lockfile SHA-256 / SRI integrity and FFI/capability allowlist gate
./ci/jobs/security_gates.sh

# 4. Fast unit tests (differential oracle + CI automation tests + 20 demo checks)
./ci/jobs/unit_fast.sh

# 5. Cross-platform native binary verification (optional: run inside Docker)
python3 ci/jobs/verify_cross_platform.py
# Or test inside the reproducible Linux Docker image:
docker build -f ci/docker/Dockerfile.ci -t tinyblood-ci .
docker run --rm -v "$PWD:/workspace" tinyblood-ci

# 6. If you modified docs/
npm --prefix docs ci && npm --prefix docs run build

# 7. If you modified performance-sensitive paths
make bench-quick
```

> **FFI & Capability Gate**: Any PR adding or modifying `needs`, `provide`, `service`, `layer`, `extern`, FFI calls, or lockfiles will automatically trigger `ci/jobs/audit_ffi_capabilities.py` and require explicit maintainer review (`security-reviewed` label) before merging.

---

### 4. Git Workflow, Branching & Commit Rules

1. **Enable repository Git hooks** right after cloning:
   ```bash
   git config core.hooksPath .githooks
   ```
2. **Target the `dev` branch for daily PRs**:
   - Create your feature/fix branch from `dev` and open Pull Requests against **`dev`** (not `main`).
   - PRs to `dev` run fast validation + **CodeQL SAST scanning** + automated triage/review assignment.
   - `dev` is synced into `main` via our bi-weekly Friday release train, where heavy verification (fuzzing, 3-target codegen baselines, benchmarks, and Docker + Windows/macOS/Ubuntu cross-platform binary checks) gates production.
3. **Commit message rules** (enforced by `.githooks/commit-msg`):
   - **Subject**: Scoped Conventional Commit with at least 15 characters after the colon:
     - `feat(monitor): add over-voltage guard for 1.8V logic boards`
     - `[ai-assisted] fix(logger): clamp negative sram delta formatting`
   - **Blank line** between subject and body.
   - **Body**: A full, clear descriptive paragraph (**minimum 120 characters and 20 words**) explaining *what* changed and *why*. Short, lazy, or unprofessional commit messages are automatically rejected.

---

### 5. Issues, Anti-Spam & Security Reporting

- Always use the structured Issue Forms and Pull Request Template. Blank issues are disabled; spam, gibberish, or promotional flooding is automatically closed and locked.
- **Security vulnerabilities**: Never open a public issue. Report privately via [SECURITY.md](SECURITY.md) / GitHub Private Vulnerability Reporting.
- All participants must follow our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

---

## 简体中文

感谢你关注并愿意为 **TinyBlood** 做出贡献！TinyBlood 是一个面向 20+ 款微控制器（Arduino、ESP8266/ESP32、Raspberry Pi Pico、STM32、Adafruit Feather、Teensy 4.1、ATtiny85）的零膨胀、零遥测 Blood 语言嵌入式固件包。

在编写任何代码或提交 Pull Request 之前，请先认真阅读本指南——尤其是**仓库目录结构**、**AI 辅助开发规范**以及**提交前的强制测试要求**。

---

### 1. 仓库结构与工程规范（必读）

所有贡献必须严格遵守以下目录职责划分：

```text
tinyblood/
├── package.blood          # Blood 包清单配置
├── main.blood             # 默认 CLI 与主机模拟器入口
├── monitor/               # 目标板硬件规格（board.blood）、会话状态、容量/过压保护与 service/layer 边界
├── logger/                # 固件日志器、逐行 SRAM/Flash 分析器、硬件引脚/PIO/PID 表与诊断
├── i18n/                  # 中英双语词条（默认简体中文 zh，英文 en 为辅）
├── demo/                  # 各目标板独立固件示例（覆盖全部受支持开发板）
├── test/                  # 全部测试文件（含 *test* / *tests*）、代码生成基线与差分模糊测试
├── benchmark/             # 真实多语言性能基准套件（C11 原生 + Python + Blood）
├── docs/                  # 双语静态文档站点、API 参考、在线硬件沙盒与 WebSerial 烧录器
├── skills/                # 官方 AI 技能包（skills/tinyblood/SKILL.md 与 skills/install.sh）
├── ci/                    # GitHub Actions 与 GitLab CI 共享脚本、Dockerfile.ci、锁文件与 FFI 白名单
└── .githooks/             # 本地提交信息、AI 标记与推送前校验钩子
```

#### 核心铁律

1. **所有测试文件必须放在 `test/` 目录内**：任何文件名包含 `test` 或 `tests` 的文件都必须位于 `test/` 下，否则 `./ci/jobs/verify_repo.sh` 会直接拦截。
2. **主机可验证核心 + 极薄 C/FFI 边界**：核心逻辑（`monitor/`、`logger/`、`i18n/`）必须可在主机侧无硬件验证；所有真实硬件与模拟传输必须通过 Blood 的 `service` / `layer` / `provide` 边界注入（`Uploader`、`SerialPort`、`SimUploader`、`SimSerialPort`）。
3. **严守硬件内存上限与电气安全**：严格遵守 `monitor/board.blood` 中的 Flash 与 SRAM 上限（从 ATtiny85 的 512B SRAM 到 ESP32-S3/Teensy 4.1 的 8MB Flash）；严禁削弱烧录前容量溢出或引脚过压保护；严禁在中断处理函数（ISR）中引入阻塞操作、动态内存分配或重型格式化。
4. **零膨胀、零遥测、MITNC-1.1 协议**：禁止引入任何遥测埋点、多余外部依赖或与 `LICENSE` 中 **MIT + No Capture License (`LicenseRef-MITNC-1.1`)** 不兼容的代码。
5. **代码语言与风格**：
   - 所有 `.blood`、`.ts` 与 `.tsx` 源码必须严格使用**纯英文**且**零代码注释**。
   - 遵循现有 Blood 数据结构与写法（`BoardTarget`、`BoardSpec`、`MonitorSession`、`FirmwareLogger`、`MemorySnapshot`、`PinTelemetry`、`LineDiagnostic`），禁止凭空发明 `import`、`self` 接收者、`dyn` trait 或非嵌入式抽象。
   - 面向用户的 CLI 输出、界面与文档默认使用**简体中文（`zh`）**、**英文（`en`）**为辅，英文模式下严禁残留未翻译的中文字符。

---

### 2. AI 辅助贡献规范（允许使用 AI，严禁 AI 垃圾代码）

我们**允许**贡献者使用受支持的 AI 编程助手提升效率，但**坚决拒绝未经审查的 AI 垃圾代码（AI Slop）**，并在 `MITNC-1.1` 协议下**全面禁止使用 Claude / Claude Code / Anthropic 工具链**。

> **禁用工具声明（自动拦截）**：任何使用或包含 **Claude**、**Claude Code**、`.claude/`、`CLAUDE.md` 或 **Anthropic** 特征（如 `Co-Authored-By: Claude`、`noreply@anthropic.com`）的提交与 Pull Request 都会被本地 Git 钩子与 CI **自动拒绝并关闭**。

#### 使用 AI 辅助开发时必须做到

1. **先让 AI 完整阅读需求与基线**：在生成任何代码前，务必先让 AI 阅读仓库目录结构、现有基线代码、本《贡献指南》以及 Blood 编译器文档（`blood guide` 与 `blood guide std`）。
2. **先安装并加载 `skills/` 目录下的官方技能包**：不要让 AI 在不了解 Blood 语法和嵌入式约束的情况下盲写代码。请先运行安装脚本加载 TinyBlood 官方技能包，让你的 AI 工具按项目规范正确运行：
   ```bash
   # 为所有受支持的 AI 工具安装技能包（项目级）
   ./skills/install.sh --harness all --scope project

   # 或按你使用的工具单独安装：
   # opencode, trae, antigravity, kiro, hermes,
   # cursor, codex, windsurf, cline, copilot, universal
   ./skills/install.sh --harness opencode --scope project
   ```
3. **人工审查并承担全部责任**：你必须完全理解并亲手测试所提交的每一行代码。未经验证直接粘贴、臆造不存在的 API、伪造基准测试数值或无法通过构建/测试的 PR 将直接关闭。
4. **如实声明 AI 辅助**：提交由 AI 辅助编写的代码时，在 `.githooks/prepare-commit-msg` 提示中选择 `y`（或设置环境变量 `TINYBLOOD_AI_ASSISTED=y`），自动为提交标题加上 `[ai-assisted]` 前缀。

---

### 3. 提交 PR 前的强制测试与单元测试要求

**未经本地测试验证、缺少对应单元测试的 Pull Request 不会被合并。**

#### 单元测试要求

- **Blood 固件与核心模块改动**：必须在 `test/` 目录内补充或更新单元测试（例如 `test/tinyblood_tests.blood`、`test/board_tests.blood`、`test/demo_boards_tests.blood` 或新建 `test/<feature>_tests.blood`），同时覆盖正常路径与异常边界（SRAM/Flash 溢出、引脚过压、极值输入）。
- **C 源码、代码生成与嵌入式安全不变量**：同步更新 `test/codegen/suite.c`，使用 `test/codegen/verify_codegen.py` 验证 `-O0 == -O2 == -Os` 差分一致性，并运行 `test/fuzz/run_fuzz.py`。
- **CI / 自动化工具脚本改动**：必须在 `test/test_ci_automation.py` 中补充确定性单元测试。

#### 提交 PR 前本地必跑命令

```bash
# 1. Blood 类型检查、静态检查、调试测试与发布模式测试
make verify
make test-release

# 2. 仓库结构检查、语法检查与 GitHub/GitLab CI 镜像一致性校验
./ci/jobs/verify_repo.sh

# 3. 锁文件 SHA-256 / SRI 完整性与 FFI/能力白名单门禁
./ci/jobs/security_gates.sh

# 4. 快速单元测试（差分神谕 + CI 自动化单测 + 20 个开发板示例检查）
./ci/jobs/unit_fast.sh

# 5. 跨平台原生二进制编译与执行验证（可选：使用 Docker 复现 CI 环境）
python3 ci/jobs/verify_cross_platform.py
# 或在标准 Linux Docker 容器内运行：
docker build -f ci/docker/Dockerfile.ci -t tinyblood-ci .
docker run --rm -v "$PWD:/workspace" tinyblood-ci

# 6. 如改动了 docs/ 文档站点
npm --prefix docs ci && npm --prefix docs run build

# 7. 如改动了性能关键路径
make bench-quick
```

> **FFI 与能力安全门禁**：任何新增或修改 `needs`、`provide`、`service`、`layer`、`extern`、FFI 边界或锁文件的 PR 都会触发 `ci/jobs/audit_ffi_capabilities.py` 拦截，需由维护者安全审查并添加 `security-reviewed` 标签后方可合入。

---

### 4. Git 分支流与提交规范

1. **克隆后启用本地 Git 钩子**：
   ```bash
   git config core.hooksPath .githooks
   ```
2. **日常开发 PR 统一提交到 `dev` 分支**：
   - 请从 `dev` 切出开发分支，并将 PR 目标分支设为 **`dev`**（切勿直接向 `main` 提交日常开发 PR）。
   - 发往 `dev` 的 PR 会自动运行快速门禁、**CodeQL 静态安全扫描与 PR 报告评论**以及自动标签/审查分配。
   - `dev` 会通过每两周一次的周五自动发布列车合并至 `main`，并在合并前执行全量重型验证（模糊测试、三目标架构汇编基线、性能基准与 Docker + Windows/macOS/Ubuntu 跨平台二进制验证）。
3. **提交信息格式**（由 `.githooks/commit-msg` 强制校验）：
   - **标题**：带作用域的 Conventional Commits 格式，冒号后不少于 15 个字符：
     - `feat(monitor): add over-voltage guard for 1.8V logic boards`
     - `[ai-assisted] fix(logger): clamp negative sram delta formatting`
   - **标题与正文之间空一行**。
   - **正文**：完整的说明段落（**不少于 120 字符且不少于 20 个词**），清楚说明改动原因、实现思路与验证方式，禁止敷衍短提交或粗俗用语。

---

### 5. 议题提交、反垃圾治理与安全报告

- 请务必使用仓库提供的结构化 Issue 表单与 PR 模板。仓库已关闭空白议题；垃圾广告、无意义灌水或恶意刷屏会被自动关闭并锁定。
- **安全漏洞报告**：切勿在公开 Issue 中披露未修复漏洞，请阅读 [SECURITY.md](SECURITY.md) 并通过 GitHub 私密安全通告提交。
- 所有社区成员均需遵守 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。
