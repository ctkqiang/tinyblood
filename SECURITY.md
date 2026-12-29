# Security Policy ｜ 安全政策

> Default language: **English** ｜ Secondary: **简体中文**

---

## English

### 1. Supported Versions

Security fixes and advisories are actively maintained for the following versions:

| Version / Branch | Supported |
|---|---|
| `main` (active development) | Yes |
| Latest `v0.1.x` release | Yes |
| Older pre-release snapshots | No (please upgrade to the latest release) |

### 2. Reporting a Vulnerability Privately (GitHub Security Advisories)

**Please do not report unpatched security vulnerabilities through public GitHub Issues, Pull Requests, or Discussions.**

TinyBlood uses **GitHub Private Vulnerability Reporting (Security Advisories)** so maintainers can review, reproduce, and patch submissions privately before public disclosure:

- **Submit a private advisory**: <https://github.com/ctkqiang/tinyblood/security/advisories/new>
- **Published advisories**: <https://github.com/ctkqiang/tinyblood/security/advisories>

Submissions stay strictly private between the reporter and repository maintainers while a fix is developed, tested, optionally assigned a CVE, and coordinated for public release.

### 3. What to Include in Your Report

To help us triage and resolve the issue quickly, please include:

1. **Affected component or file**: e.g., `monitor/board.blood`, `logger/diagnostic.blood`, `docs/src/lib/webserial.ts`, `skills/install.sh`, or `.github/workflows/`.
2. **Affected version or commit SHA**: e.g., `v0.1.0` or `git rev-parse HEAD`.
3. **Reproduction steps / minimal PoC**: exact input, Blood snippet, target board, or command sequence.
4. **Impact assessment**: e.g., bypass of flash/SRAM overflow or pin over-voltage guards, WebSerial integrity issues, shell/expression injection, or supply-chain exposure.
5. **Suggested mitigation (optional)**: any patch ideas or workarounds.

### 4. Scope

We prioritize security reports affecting:

- **Hardware & memory safety guard bypasses**: logic flaws in `check_memory_budget()`, SRAM/Flash overflow blocking, or `OVER-V!` pin voltage diagnostics.
- **WebSerial flasher & docs client security**: browser serial flashing integrity, DOM XSS, or vulnerable frontend dependencies.
- **CLI & installer scripts**: path traversal, arbitrary file overwrite, or command injection in `skills/install.sh`, `.githooks/`, or benchmark runners.
- **CI/CD & release supply chain**: GitHub Actions workflow injection, excessive token permissions, or release asset tampering.

### 5. Response & Coordinated Disclosure SLA

- **Within 48 hours**: Acknowledgment of receipt inside the private advisory thread.
- **Within 7 business days**: Triage outcome, severity assessment, and remediation plan.
- **Remediation & release**: Fix developed and verified in a private temporary fork before publishing a patched release.
- **Public advisory & credit**: Published via GitHub Security Advisories once the fix ships, with public credit to the reporter unless anonymity is requested.

### 6. Good-Faith Research (Safe Harbor)

We welcome good-faith security research conducted under coordinated disclosure—without disrupting services, accessing non-public user data, or causing physical hardware damage.

---

## 简体中文

### 1. 受支持的版本

我们为以下分支与发布版本提供安全修复与漏洞通告支持：

| 版本 / 分支 | 安全更新支持 |
|---|---|
| `main`（最新开发分支） | 支持 |
| 最新 `v0.1.x` 正式发布版 | 支持 |
| 历史旧版快照 | 不再支持（请升级至最新版本） |

### 2. 如何私密报告安全漏洞（GitHub Security Advisories）

**请勿通过公开的 GitHub Issue、Pull Request 或讨论区披露尚未修复的安全漏洞。**

TinyBlood 采用 **GitHub 原生私密漏洞报告（Private Vulnerability Reporting / Security Advisories）** 接收并私下审阅漏洞提交：

- **私密提交入口**：<https://github.com/ctkqiang/tinyblood/security/advisories/new>
- **公开安全通告列表**：<https://github.com/ctkqiang/tinyblood/security/advisories>

通过上述入口提交后，仅有报告人与仓库维护者可在私密协作空间中审阅复现细节、开发修复补丁、请求 CVE 编号，并在补丁发布后再统一公开安全通告。

### 3. 报告内容建议

为加快定位与修复，请在私密报告中尽可能提供：

1. **受影响模块与文件**：例如 `monitor/board.blood`、`logger/diagnostic.blood`、`docs/src/lib/webserial.ts`、`skills/install.sh` 或 `.github/workflows/`。
2. **受影响版本或提交哈希**：`git rev-parse HEAD` 或具体版本号（如 `v0.1.0`）。
3. **复现步骤与最小 PoC**：触发问题所需的输入、代码片段、开发板型号或命令。
4. **安全与硬件影响评估**：例如内存容量/过压防护被绕过、WebSerial 写入异常、命令/表达式注入或供应链风险。
5. **修复建议（可选）**：如果你已有缓解方案或补丁思路，欢迎一并附上。

### 4. 安全关注范围

我们重点关注以下与 TinyBlood 直接相关的安全风险：

- **硬件与内存安全防护绕过**：`check_memory_budget()`、SRAM/Flash 溢出拦截或引脚过压检测（`OVER-V!`）存在逻辑漏洞导致错误放行危险镜像。
- **WebSerial 烧录器与前端安全**：浏览器串口传输、固件校验绕过、DOM XSS 或第三方依赖的高危漏洞。
- **串口解析与工具脚本安全**：`skills/install.sh`、`.githooks/` 或基准测试脚本中的路径穿越、任意文件覆写或命令注入。
- **CI/CD 与发布供应链安全**：GitHub Actions 工作流注入、过度权限或发布产物篡改风险。

### 5. 响应与协调披露流程

- **48 小时内**：维护者确认收到报告并开启私密协作讨论。
- **7 个工作日内**：完成复现验证、严重性评估与修复计划确认。
- **补丁与发布**：在私密临时分支完成修复、验证测试并发布新版本。
- **公开通告与致谢**：补丁发布后，通过 GitHub Security Advisories 正式公开详情；除非报告人要求匿名，我们将在通告中注明致谢。

### 6. 善意研究安全港（Safe Harbor）

只要你在遵循上述负责任披露原则的前提下进行善意安全研究（不破坏他人硬件或在线服务、不窃取非自身数据、不进行拒绝服务攻击），我们欢迎并感谢你帮助提升 TinyBlood 的安全性。
