# TinyBlood 性能基准套件 ｜ Strict Verified Benchmark Suite

> 默认语言：**简体中文** ｜ Secondary: **English**

严格可复现、**零假数据、零夸大**的多语言性能基准套件，对比 **Blood (`--release`)**、**C11 (`-O2`)** 与 **Python 3** 在 TinyBlood 全部 8 项核心嵌入式工作负载上的真实延迟、稳定性与逐位等价性。

A strict, reproducible, zero-fabrication multi-language benchmark suite comparing **Blood (`--release`)**, **C11 (`-O2`)**, and **Python 3** across all 8 of TinyBlood's core embedded workloads.

## 严格性与反造假保障 / Anti-Hallucination & Integrity Guarantees

1. **禁止编译期常量折叠 / Anti-DCE & Runtime Seeded Inputs**：所有引擎通过命令行接收相同的运行时随机种子（`--seed 1337`）与 32-bit LCG 序列驱动输入，C 端使用 `volatile uint64_t BLACKHOLE` 汇出，杜绝 LLVM `-O2` 将循环折叠为常数。
2. **8/8 跨语言精确 Checksum 等价校验 / Exact 64-Bit Cross-Language Checksum Verification**：全部 8 项基准在 Blood、C11、Python 中执行完全一致的计算、UTF-8 格式化、CJK 宽度对齐、UI 条带预算与引脚电气校验。只要任意一项的 `iterations` 或 64 位 `checksum` 出现 1 位偏差，`run.py` 立即以退出码 `2` 中止。
3. **单一真相来源 / Single Source of Truth**：所有实测原始样本、编译耗时、CPU/OS/编译器版本与 64 位校验和均完整记录在 [`benchmark/baseline.json`](./baseline.json)，文档站直接读取同一份 JSON 渲染，杜绝手工抄写或虚构数字。

## 实测基线数据 / Verified Measured Baseline (`benchmark/baseline.json`)

- **Host / OS**: `Darwin 25.6.0 (arm64)` · **CPU**: `Apple M2 (8 cores)`
- **Compilers**: `blood 0.0.25 (store vintage #e480e909)` (`--release`, build `694.7 ms`) · `Apple clang version 17.0.0 (clang-1700.3.19.1)` (`-O2 -std=c11`, build `297.1 ms`) · `Python 3.10.6`
- **Parameters**: `--seed 1337 --warmup 2 --samples 7` · **Equivalence**: `8/8 PASSED`

| Benchmark | Iters | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood vs Py | Blood vs C | Verified 64-bit Checksum |
|---|---:|---:|---:|---:|---:|---:|---:|
| `board_spec_lookup` | 200,000 | **5.88 ns** (±20.4%) | 7.36 ns (±13.1%) | 744.51 ns (±1.7%) | **126.6×** | Blood 1.25× faster | `23029522999` |
| `budget_guard_check` | 50,000 | **80.28 ns** (±5.3%) | 161.28 ns (±7.3%) | 946.97 ns (±2.2%) | **11.8×** | Blood 2.01× faster | `78754008766` |
| `logger_record_format` | 10,000 | **320.20 ns** (±3.6%) | 402.20 ns (±2.0%) | 1.67 µs (±2.9%) | **5.2×** | Blood 1.26× faster | `1361570` |
| `hardware_table_render` | 2,000 | 3.68 µs (±3.3%) | **2.43 µs** (±1.7%) | 38.49 µs (±19.6%) | **10.5×** | C11 1.51× faster | `2094000` |
| `session_event_pipeline` | 3,000 | **407.89 ns** (±2.4%) | 412.33 ns (±5.2%) | 2.90 µs (±4.8%) | **7.1×** | Parity (1.01×) | `6463467` |
| `ui_theme_dimmer_tick` | 200,000 | 12.15 ns (±0.9%) | **6.00 ns** (±1.5%) | 1.00 µs (±2.8%) | **82.4×** | C11 2.03× faster | `12773710500` |
| `ui_strip_budget_guard` | 50,000 | **48.16 ns** (±1.0%) | 91.22 ns (±2.0%) | 922.53 ns (±0.8%) | **19.2×** | Blood 1.89× faster | `3182410962` |
| `pin_electrical_guard_scan` | 50,000 | **187.44 ns** (±1.8%) | 241.78 ns (±4.6%) | 1.34 µs (±1.7%) | **7.2×** | Blood 1.29× faster | `33257817` |

## 诚实说明与边界条件 / Honest Engineering Scope & Caveats

- **测的是什么**：以上数据测量的是**宿主机编译后的 TinyBlood 核心固件逻辑**（板卡预算守卫、逐行内存日志、10 列硬件表、事件溯源监视器、`tinyblood.ui` 主题/调暗/条带预算、引脚电气冲突扫描），**不是**真实 MCU（如 16 MHz AVR 或 240 MHz ESP32）片上时钟周期。
- **Blood 领先处**：在全部 8 项工作负载上 Blood (`--release`) 领先 Python 3 达 **5.2× – 126.6×**，在 6/8 项工作负载上优于或持平 C11 (`-O2`)（特别是带字符串诊断格式化的守卫热路径，无需 `snprintf` 格式串解析开销）。
- **C11 领先处（绝不隐瞒）**：在 `hardware_table_render`（高密度 CJK 字符串拼接，C11 2.43 µs vs Blood 3.68 µs）与 `ui_theme_dimmer_tick`（纯标量寄存器紧循环，C11 6.00 ns vs Blood 12.15 ns）两项上，手写 C11 (`-O2`) 更快；C 编译耗时（297.1 ms）也快于 Blood `--release`（694.7 ms）。

## 基准项目说明 / Benchmark Cases

| Case | 中文说明 | English Description |
|---|---|---|
| `board_spec_lookup` | 运行时随机遍历 20 款开发板并计算 `MemorySnapshot` 占比与剩余内存 | Runtime-seeded lookup across all 20 `BoardTarget` specs and `MemorySnapshot` math |
| `budget_guard_check` | 随机混合正常/超限流量，执行 Flash/SRAM 守卫与过压检测并构造诊断摘要 | Mixed valid/overflow Flash/SRAM & over-voltage checks with full diagnostic formatting |
| `logger_record_format` | 动态写入 `LogEntry` 列表、计算内存差值并格式化 UTF-8 中英文日志行 | Dynamic `LogEntry` recording, signed deltas, and UTF-8 localized log formatting |
| `hardware_table_render` | 随机交替 `zh`/`en` 渲染 6 引脚 10 列硬件表（含完整 UTF-8 CJK 显示宽度对齐） | Alternating `zh`/`en` 6-pin 10-column hardware table with true CJK display-width padding |
| `session_event_pipeline` | 完整 `MonitorSession`：引脚去重更新、过压诊断、实时时钟日志、热重载事件与热点报告扫描 | Full `MonitorSession` pipeline: pin upsert, over-voltage alert, clocked logs, hot-reload, report scan |
| `ui_theme_dimmer_tick` | `tinyblood.ui` 自动浅深色 ±25 lux 迟滞、RTC 回退、整数 PWM 调暗、定点 Tween 与 6 款屏幕条带估算 | `tinyblood.ui` auto Light/Dark ±25 lux hysteresis, RTC fallback, integer PWM dimmer, fixed-point Tween, and 6 display strip presets |
| `ui_strip_budget_guard` | 跨 20 款开发板与 6 款屏幕预设执行 `estimate_ui_sram_bytes` 与 `check_ui_memory_budget` 预检 | Pre-flash `estimate_ui_sram_bytes` and `check_ui_memory_budget` across 20 boards and 6 display presets |
| `pin_electrical_guard_scan` | 跨 20 款开发板联合检测过压、`max_current_ma` 过流、ESP32 仅输入脚（GPIO34–39）误配输出与引脚模式冲突 | Combined over-voltage, `max_current_ma` over-current, ESP32 input-only GPIO34–39 validation, and pin-mode conflict scan |

## 一键本地复现 / Reproduce Locally

```bash
# 完整 7 轮采样并对比基线校验和 / Full 7-sample run verified against baseline checksums
python3 benchmark/run.py --seed 1337 --warmup 2 --samples 7 --baseline benchmark/baseline.json --checksum-only

# 英文输出 / English output
python3 benchmark/run.py --locale en

# 快速模式（1/4 迭代数 + 3 轮采样）/ Quick mode
python3 benchmark/run.py --quick
```
