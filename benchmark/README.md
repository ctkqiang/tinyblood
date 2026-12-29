# TinyBlood 性能基准套件 ｜ Strict Benchmark Suite

> 默认语言：**简体中文** ｜ Secondary: **English**

严格可复现、无假数据的多语言性能基准套件，对比 **Blood (`--release`)**、**C11 (`-O2`)** 与 **Python 3** 在 TinyBlood 核心嵌入式工作负载上的真实延迟与稳定性。

A strict, reproducible, apples-to-apples benchmark suite comparing **Blood (`--release`)**, **C11 (`-O2`)**, and **Python 3** across TinyBlood's core embedded workloads.

## 严格性保障 / Scientific Integrity Guarantees

1. **禁止编译期常量折叠 / Anti-DCE & Runtime Seeded Inputs**：所有引擎通过命令行接收相同的运行时随机种子（`--seed`）与 32-bit LCG 序列驱动输入，且 C 端使用 `volatile` 汇出，杜绝 LLVM `-O2` 将循环折叠为常数。
2. **跨语言精确 Checksum 等价校验 / Exact Cross-Language Checksum Verification**：5 项基准在 Blood、C、Python 中执行**完全一致的工作内容**（相同的结构体写入、UTF-8 中英文格式化、CJK 全角宽度对齐、事件流追加与热点扫描）。只要任意一项的 `iterations` 或 `checksum` 出现 1 位偏差，`run.py` 立即以退出码 `2` 中止。
3. **预热与多轮统计 / Warmup & Multi-Sample Statistics**：每项基准先运行预热轮（默认 `--warmup 1`），再采集多轮独立样本（默认 `--samples 5`），输出 **中位数（Median）** 与 **变异系数（±CV%）**，并在报告和 JSON 中附带完整硬件、系统与编译器版本信息。

## 基准项目 / Benchmark Cases

| Case | 中文说明 | English Description |
|---|---|---|
| `board_spec_lookup` | 运行时随机遍历 20 款开发板并计算 `MemorySnapshot` 占比与剩余内存 | Runtime-seeded lookup across all 20 `BoardTarget` specs and `MemorySnapshot` math |
| `budget_guard_check` | 随机混合正常/超限流量，执行 Flash/SRAM 守卫与过压检测并构造诊断摘要 | Mixed valid/overflow Flash/SRAM & over-voltage checks with full diagnostic formatting |
| `logger_record_format` | 动态写入 `LogEntry` 列表、计算内存差值并格式化 UTF-8 中英文日志行 | Dynamic `LogEntry` recording, signed deltas, and UTF-8 localized log formatting |
| `hardware_table_render` | 随机交替 `zh`/`en` 渲染 6 引脚 10 列硬件表（含完整 UTF-8 CJK 显示宽度对齐） | Alternating `zh`/`en` 6-pin 10-column hardware table with true CJK display-width padding |
| `session_event_pipeline` | 完整 `MonitorSession`：引脚去重更新、过压诊断、实时时钟日志、热重载事件与热点报告扫描 | Full `MonitorSession` pipeline: pin upsert, over-voltage alert, clocked logs, hot-reload, report scan |

## 运行方式 / Usage

```bash
# 标准 5 轮采样（默认中文输出 + 跨语言等价校验）
python3 benchmark/run.py

# 英文报告 / English report
python3 benchmark/run.py --locale en

# 快速模式（1/4 迭代数 + 3 轮采样，所有引擎同步缩放）
python3 benchmark/run.py --quick

# 自定义随机种子与采样轮次，并导出完整 JSON（含每次采样、min/max/CV% 与主机信息）
python3 benchmark/run.py --seed 2026 --warmup 2 --samples 7 --json /tmp/tinyblood-bench.json
```
