# TinyBlood API Reference ｜ TinyBlood 完整 API 参考

> **Bilingual Single-Page Reference / 中英双语同页参考** — All public namespaces, structs, enums, services, layers, methods, parameters, return values, `needs`, and `fails`.

---

## 1. `tinyblood.monitor`

### `MonitorSession` (`monitor/session.blood`)

- **Fields / 字段**:
  - `pub firmware: str` — 固件名称 / Firmware identifier
  - `pub board: BoardTarget` — 目标板卡 / Target microcontroller enum
  - `pub port: str` — 串口路径 / Serial port path
  - `pub baud: u32` — 波特率（默认 `115200`）/ Baud rate (`115200` default)
  - `pub revision: u64` — 固件修订号（初始 `1`）/ Firmware revision counter (starts at `1`)
  - `pub logger: tinyblood.logger.FirmwareLogger` — 逐行内存日志器 / Embedded per-line logger
  - `pub pin_rows: Vec<tinyblood.logger.HardwarePinRow>` — 引脚实时表行 / Live hardware pin rows
  - `pub staged: Option<StagedImage>` — 暂存待烧录镜像 / Staged image for budget guard
  - `pub events: Vec<MonitorEvent>` — 事件溯源日志 / Append-only audit events
  - `pub running: bool` — 主循环运行状态 / Interactive loop active flag

- **`MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`**
  - 创建会话并写入 `MonitorEvent.SessionStarted` / Creates session and appends `SessionStarted`.
- **`MonitorSession.locale(session: MonitorSession) -> tinyblood.i18n.Locale`**
  - 返回当前生效语言（`.Zh` 或 `.En`）/ Returns active locale (`.Zh` or `.En`).
- **`MonitorSession.stage_image(mut session, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`**
  - 登记待烧录 SRAM/Flash 体积与源码位置 / Stages firmware footprint for pre-flash overflow checks.
- **`MonitorSession.record_pin_telemetry(mut session, pin_label: str, pio_channel: str, pid: u32, mode: str, voltage_mv: u32, current_ma: u32, signal_state: str, sram_bytes: u64, file: str, line: u32, source_code: str) -> Option<str>`**
  - 按 `pin_label` 更新引脚状态；超过 `board.spec().logic_voltage_mv` 时记录 `FaultDetected` 并返回 `.Some(diag)` / Upserts pin telemetry; returns `.Some(diag)` on over-voltage.
- **`MonitorSession.check_staged_budget(mut session) -> Option<tinyblood.logger.LineDiagnostic>`**
  - 检查 `staged` 是否超出 Flash 或 SRAM 上限 / Validates staged image against board Flash and SRAM limits.
- **`MonitorSession.ingest_line(mut session, level: LogLevel, file: str, line: u32, sram_used_bytes: u64, flash_used_bytes: u64, message: str) -> str needs { std.sys.Clock }`**
  - 记录单条日志、计算字节增量、发射 `SerialLineLogged` 并返回格式化日志 / Logs a line with timestamp, memory delta, and formatted output.
- **`MonitorSession.trigger_upload(mut session, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`**
  - 烧录前先校验容量，合规后调用 `Uploader.upload()`；热重启（`preserved_state == false`）时清空旧日志 / Checks budget, invokes `Uploader.upload()`, clears logs on `HotRestart`, catches `MonitorError`.
- **`MonitorSession.handle_input(mut session, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`**
  - 解析 `r`/`R`/`t`/`m`/`l`/`c`/`h`/`q` 并返回 `MonitorStep { output, should_exit, event_count }` / Dispatches interactive monitor key and returns `MonitorStep`.
- **`MonitorSession.banner(session) -> str` / `help_text(session) -> str` / `hardware_table(session) -> str`**
  - 只读渲染横幅、快捷键帮助与硬件工程师表格 / Read-only renderers for banner, help, and hardware table.

### `BoardTarget`, `BoardSpec`, `Uploader`, `SerialPort`, `parse_key`

- **`BoardTarget.spec(board: BoardTarget) -> BoardSpec`** — 返回板卡硬件规格（见 `references/boards.md`）/ Returns `BoardSpec` hardware limits.
- **`BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> tinyblood.logger.MemorySnapshot`** — 自动填充板卡总容量并构造 `MemorySnapshot` / Builds `MemorySnapshot` with board totals.
- **`service Uploader`** — `fn upload(firmware: str, board: BoardTarget, port: str, mode: UploadMode, revision: u64) -> UploadReceipt fails { MonitorError }`. Built-in layers: `SimUploader`, `FailingUploader`.
- **`service SerialPort`** — `fn read_line() -> Option<str> fails { MonitorError }`; `fn write_line(data: str) -> () fails { MonitorError }`.
- **`parse_key(raw: str) -> MonitorKey`** — 映射终端输入到 `MonitorKey`（`r` 与 `R` 区分大小写）/ Maps trimmed input to `MonitorKey` (`r` vs `R` case-sensitive).

---

## 2. `tinyblood.logger`

### `FirmwareLogger` (`logger/logger.blood`)

- **`FirmwareLogger.new(locale: Locale) -> FirmwareLogger`** / **`FirmwareLogger.default() -> FirmwareLogger`** — 创建日志器（默认 `.Zh`，阈值 `80%`）/ Creates logger (default `.Zh`, `80%` threshold).
- **`set_threshold(mut logger, threshold_percent: u64)`** / **`set_locale(mut logger, locale: Locale)`** / **`clear(mut logger)`** — 调整告警阈值、切换语言、清空历史日志与增量基线 / Updates threshold, switches locale, or clears entries and delta baseline.
- **`record(mut logger, timestamp_ms: u64, level: LogLevel, source: SourceLoc, memory: MemorySnapshot, message: str) -> LogEntry`** — 写入条目并计算 `MemoryDelta` / Appends entry and computes `MemoryDelta`.
- **`format_entry(logger, entry: LogEntry) -> str`** — 渲染单行内存日志 / Formats single log line.
- **`memory_report(logger) -> MemoryReport`** / **`format_report(logger) -> str`** — 汇总峰值 SRAM/Flash、高内存事件与最高消耗行 / Summarizes peaks, high-mem count, and heaviest allocating line.

### `MemorySnapshot` & Diagnostics (`logger/memory.blood`, `logger/diagnostic.blood`)

- **`MemorySnapshot.new(sram_used, sram_total, flash_used, flash_total) -> MemorySnapshot`**
- **`sram_percent(m) -> u64`**, **`flash_percent(m) -> u64`**, **`sram_free_bytes(m) -> u64`**, **`is_sram_high(m, threshold_percent) -> bool`**, **`diff_from(current, previous) -> MemoryDelta`**
- **`check_memory_budget(board_name, board_sram_bytes, board_flash_bytes, sram_used_bytes, flash_used_bytes, source, source_code) -> Option<LineDiagnostic>`**
- **`check_pin_voltage(pin_label, voltage_mv, max_voltage_mv, source, source_code) -> Option<LineDiagnostic>`**
- **`format_line_diagnostic(locale: Locale, diag: LineDiagnostic) -> str`**
- **`render_hardware_table(locale: Locale, board_name: str, logic_voltage_mv: u32, rows: Vec<HardwarePinRow>) -> str`**
- **`format_voltage_v(mv: u32) -> str`**, **`format_size_human(bytes: u64) -> str`**, **`format_signed_bytes(delta: i64) -> str`**

---

## 3. `tinyblood.i18n` (`i18n/message.blood`)

- **`Locale`**: `.Zh`（中文默认 / Chinese default）｜ `.En`（英文辅助 / English secondary）
- **`default_locale() -> Locale`** — 返回 `.Zh` / Returns `.Zh`.
- **`toggle_locale(locale: Locale) -> Locale`** — 翻转 `.Zh` <-> `.En` / Toggles `.Zh` <-> `.En`.
- **`locale_code(locale: Locale) -> str`** — 返回 `"zh"` 或 `"en"` / Returns `"zh"` or `"en"`.
- **`text(locale: Locale, key: MessageKey) -> str`** — 强类型本地化查表（56 项 `MessageKey`）/ Exhaustive localized string lookup across all 56 `MessageKey` variants.
