# TinyBlood 性能基准套件 ｜ Benchmark Suite

> 默认语言：**简体中文** ｜ Secondary: **English**

轻量、零外部依赖的多语言基准测试套件，对比 **Blood (`--release`)**、**C11 (`-O2`)** 与 **Python 3** 在 TinyBlood 核心嵌入式工作负载上的真实延迟（`ns/op`）与吞吐表现。

A lightweight, zero-dependency multi-language benchmark suite comparing **Blood (`--release`)**, **C11 (`-O2`)**, and **Python 3** across TinyBlood's core embedded hot paths.

## 基准项目 / Benchmark Cases

| Case | 中文说明 | English Description |
|---|---|---|
| `board_spec_lookup` | 遍历全部 20 款开发板规格并构造 `MemorySnapshot` | Look up all 20 `BoardTarget` profiles and compute memory percentages |
| `budget_guard_check` | 烧录前 Flash/SRAM 容量守卫与引脚过压检查 | Pre-flash Flash/SRAM overflow and pin over-voltage validation |
| `logger_record_format` | 逐行内存快照、字节增量计算与本地化日志格式化 | Per-line memory delta profiling and localized log formatting |
| `hardware_table_render` | 6 引脚 10 列中英双语硬件工程师表渲染（含 CJK 宽度对齐） | 6-pin, 10-column bilingual hardware table rendering with CJK alignment |
| `session_event_pipeline` | `MonitorSession` 引脚遥测更新、日志摄取与热重载/汇总事件流 | End-to-end `MonitorSession` telemetry upsert, logging, and hot-reload events |

## 快速运行 / Quick Run

```bash
# 运行全部引擎（默认中文输出，约 1-2 秒）
python3 benchmark/run.py

# 英文输出 / English output
python3 benchmark/run.py --locale en

# 指定单个或多个引擎 / Run specific engines
python3 benchmark/run.py --only blood,c

# 导出 JSON 报告 / Export JSON report
python3 benchmark/run.py --json /tmp/tinyblood-bench.json
```

## 目录结构 / Layout

- `bench_tinyblood.blood` — 调用真实 `tinyblood` 包接口的 Blood 基准（编译为 `--release` 原生二进制）
- `bench_native.c` — 同等 5 项工作负载的 C11 (`-O2`) 原生基线
- `bench_python.py` — 同等 5 项工作负载的纯标准库 Python 3 基线
- `run.py` — 自动编译至临时目录、执行并输出对齐对比表的统一入口
