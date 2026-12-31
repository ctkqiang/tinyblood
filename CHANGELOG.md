# Changelog ｜ 更新日志

> Default language: **English** ｜ Secondary: **简体中文**

All notable changes to **TinyBlood** are documented in this file. Releases follow [Semantic Versioning](https://semver.org/) and this file follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format. Stable `vX.Y.Z` releases are published from `main`; beta `vX.Y.Z-beta.N` prereleases are published from `dev` and `develop`.

---

## [Unreleased]

### Fixed

- M5StickC Plus 1.1 ST7789V2 240x135 LCD calibration, gamma correction, and tear-free dual-DMA strip rendering in the ESP-IDF firmware.
- Browser-cached firmware binaries no longer cause stale SHA-256 mismatches in the WebSerial flasher.

### Changed

- Every CI build now emits content-hashed immutable firmware URLs, so the docs flasher always downloads the exact artifact CI verified.

### Documentation

- Added a real M5StickC Plus 1.1 hardware showcase photo and caption to the docs site assets.

### 中文摘要

- 修复 M5StickC Plus 1.1 的 ST7789V2 屏幕校准、Gamma 校正与双 DMA 撕裂问题。
- 固件二进制改为内容哈希不可变链接，避免浏览器缓存导致 SHA-256 校验失效。
- 文档新增真机 M5StickC Plus 1.1 演示照片。

---

## [0.1.0] - 2026-12-31

### Added

- Native Blood flasher, `TBB1` on-chip bytecode compiler, and the pure-Blood `--studio` localhost profiler.
- Material-style embedded UI core (`tinyblood.ui`), live UI playground, and the cross-harness AI agent skill pack.
- LILYGO T-Deck and M5Stack C1 WiFi analyzer demos with USB auto-detect flashing, plus the expanded ESP32-S3 HUD demo.
- Eight additional protocol and sensor demos across eight boards, bringing the demo firmware set to 33 images.
- Eight verified benchmark workloads with an evidence ledger, strict cross-language equivalence, and UI benchmarks.
- Bilingual FAQ coverage expanded to 14 topics with category filters and the FTLC architecture entry.

### Changed

- Adopted the **MITNC-1.1 (`LicenseRef-MITNC-1.1`)** license and automated rejection of excluded AI agent tooling.
- Release channel policy: stable `vX.Y.Z` releases publish only from `main`, beta `vX.Y.Z-beta.N` prereleases publish only from `dev` and `develop`.
- CI builds native firmware images for all 33 demos and publishes them with checksums and a firmware manifest.
- Added GitHub to GitLab mirroring for branches and tags, and consolidated macOS runners onto `macos-14`.
- License copyright extended to 2027 with an automated yearly update workflow.
- SEO, structured data, `llms.txt` / `llms-full.txt`, README, social preview card, and playground layout refreshed for Blood embedded queries.

### Fixed

- Flasher hardening: cross-platform C11 checks, honest bootloader protocol reporting, and the ESP erase timeout.
- ESP-IDF webserver `snprintf` truncation guarded.
- Fuzz workload counts, firmware build paths, and the full pre-push verification gate corrected.
- GitLab CI fuzz jobs now install the clang ASan runtime and respect the `thumbv7em` budget; `unit-fast` installs `git`; the SAST template got its required `test` stage.
- Removed the residual excluded harness and legacy license copy left over from the license merge.

### Security

- License and CI policy enforcement rejects excluded agent tooling at commit time, in PR triage, and in repository scans.

### 中文摘要

- 新增原生 Blood 烧录器、TBB1 字节码编译器与 `--studio` 本地性能分析门户。
- 新增 `tinyblood.ui` 屏幕 UI 核心、实时 UI 演练场与 AI 智能体技能包。
- 新增 LILYGO T-Deck、M5Stack C1 与 ESP32-S3 HUD 示例，示例固件总数达 33 个。
- 采用 MITNC-1.1 协议，并在提交、PR 分拣与仓库扫描中自动拒绝被禁用的代理工具。
- 发布通道规则：`main` 仅发布稳定版，`dev` / `develop` 仅发布 beta 预发布版。
- 修复烧录器跨平台 C11 检查、ESP 擦除超时、ESP-IDF `snprintf` 截断与 GitLab CI 依赖问题。

---

## [0.0.1-beta.1] - 2026-12-29

### Added

- Blood embedded core: `monitor/` board profiles and `SerialPort` / `Uploader` service seams, `logger/` per-line SRAM/Flash profiler with the hardware engineer pin table and fault diagnostics, and the bilingual `i18n/` catalog (Simplified Chinese default, English secondary).
- Event-sourced serial monitor with hot reload and the interactive CLI entry point in `main.blood`.
- Twenty board targets with validated specs, covering Arduino, ESP8266/ESP32, Raspberry Pi Pico, STM32, Adafruit Feather, Teensy 4.1, and ATtiny85.
- Board firmware demos for the Arduino, ESP32, Pico, STM32, Adafruit, Teensy, and ATtiny85 families, with budget and telemetry tests.
- Docs site: zero-dependency Blood syntax tokenizer, editable virtual hardware sandbox, WebSerial flasher with live serial monitor, searchable API reference, usage cookbook, bilingual READMEs, and SEO manifests.
- AI agent skill pack (`skills/tinyblood/SKILL.md`) with a cross-harness installer.
- Multi-language Blood / C11 / Python benchmark suite with strict equivalence checks and anti-dead-code-elimination guards.
- SerialPort layers plus over-current and pin-conflict guards, hardened overflow math, ring buffer caps, runtime and pin guards, ELF staging, and SHA-256 release checks.
- Release workflow publishing demo firmware binaries and `demos-manifest.json` to GitHub Releases, with Cloudflare Pages docs deployment.
- GitHub Actions and GitLab CI pipelines sharing `ci/jobs/` runners, 1:1 parity enforcement, a Docker CI image, and a Windows / macOS / Ubuntu binary matrix.
- PR auto-assign, issue anti-spam triage, issue and PR templates, and safe-path project routing.
- Cross-target codegen assembly baselines and the differential fuzzing harness.
- Bilingual Contributor Covenant code of conduct, security policy with private vulnerability reporting, and contribution guide with the AI usage policy.
- Git hooks enforcing scoped Conventional Commits, descriptive commit bodies, and the pre-push verification gate.

### Fixed

- Logger now emits an electrical safety warning on over-voltage diagnostics.
- Docs layout, dark theme, API reference overflow, playground stacking, and locale leaks resolved.
- Sandbox evaluator no longer triggers duplicate WiFi scans.
- Shell job scripts syntax-checked with `bash` instead of `dash`, and Windows CRT warnings guarded.

### 中文摘要

- 首个公开预发布版：Blood 嵌入式核心（`monitor/`、`logger/`、`i18n/`）与 20 款开发板规格。
- 提供 Arduino、ESP8266/ESP32、Pico、STM32、Adafruit、Teensy 4.1、ATtiny85 示例固件与预算测试。
- 文档站包含零依赖 Blood 语法高亮、虚拟硬件沙盒、WebSerial 烧录器与可搜索 API 参考。
- 发布多语言基准套件、AI 智能体技能包与跨平台 CI（GitHub Actions + GitLab CI 一致性校验）。
- 新增 Contributor Covenant、安全政策、贡献指南与 Git 提交钩子。

---

[Unreleased]: https://github.com/ctkqiang/tinyblood/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/ctkqiang/tinyblood/compare/v0.0.1-beta.1...v0.1.0
[0.0.1-beta.1]: https://github.com/ctkqiang/tinyblood/releases/tag/v0.0.1-beta.1
