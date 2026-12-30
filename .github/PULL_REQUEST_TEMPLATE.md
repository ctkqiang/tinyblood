## 变更摘要 / Summary

<!-- 请简述本次 PR 解决的问题及核心设计决策。日常开发 PR 请提交至 `dev` 分支。 -->
<!-- Summarize the problem solved and core design decisions. Target `dev` for daily PRs. -->

## 关联议题 / Linked Issue

- Closes #

## 安全与嵌入式工程检查清单 / Embedded & Security Checklist

- [ ] 目标分支为 `dev`（非双周发布列车或紧急修复不直接合入 `main`） / Targets `dev` (not `main` directly unless release train or hotfix)
- [ ] 已遵循目标板 Flash / SRAM 物理上限与引脚过压保护，无 ISR 阻塞或动态分配 / Respects Flash/SRAM limits, pin over-voltage guards, and non-blocking ISRs
- [ ] 零遥测、零膨胀、符合 MITNC-1.1（`LicenseRef-MITNC-1.1`）许可要求，且未使用 Claude / Claude Code / Anthropic 工具生成 / Zero-telemetry, zero-bloat, MITNC-1.1 (`LicenseRef-MITNC-1.1`) compliant, and authored without Claude / Claude Code / Anthropic tooling
- [ ] 所有 `.blood` / `.ts` / `.tsx` 源码为纯英文且零注释；含 `test` 文件均位于 `test/` 目录内 / Strict English + zero comments in `.blood`/`.ts`/`.tsx`; test files live under `test/`
- [ ] 如涉及锁文件、FFI 边界或 Blood 能力声明，已同步更新白名单并申请维护者 `security-reviewed` 审查 / Lockfile or FFI/capability changes updated allowlist and requested `security-reviewed`
- [ ] 本地已通过验证（`blood check` / `blood test` / `./ci/jobs/verify_repo.sh` / `./ci/jobs/security_gates.sh`） / Local checks passed
