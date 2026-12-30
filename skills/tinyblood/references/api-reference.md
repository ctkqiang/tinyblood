# TinyBlood API Reference ｜ TinyBlood 完整 API 参考

> **Bilingual Single-Page Reference / 中英双语同页参考** — Synced with the package source (`monitor/serial.blood`, `monitor/board.blood`, `monitor/session.blood`, `logger/logger.blood`, `logger/memory.blood`, `logger/diagnostic.blood`, `i18n/message.blood`; package version `0.1.0`). It covers every public type, enum variant, service, layer, method, parameter, return value, `needs`, and `fails`.

---

## 1. `tinyblood.monitor`

### `MonitorSession` (`monitor/session.blood`)

- **Public fields / 公开字段**:
  - `pub firmware: str` — 固件名称 / Firmware identifier
  - `pub board: BoardTarget` — 目标板卡 / Target board enum
  - `pub port: str` — 串口路径 / Serial port path
  - `pub baud: u32` — 波特率，初始化自 `board.spec().default_baud` / Baud rate initialized from `board.spec().default_baud`
  - `pub revision: u64` — 固件修订号（初始 `1`）/ Firmware revision counter (starts at `1`)
  - `pub logger: tinyblood.logger.FirmwareLogger` — 逐行内存日志器（默认 `.Zh`，阈值 `80%`）/ Per-line memory logger (`.Zh` default, `80%` threshold)
  - `pub pin_rows: Vec<tinyblood.logger.HardwarePinRow>` — 引脚实时表行，按 `pin_label` 更新 / Live hardware pin rows, upserted by `pin_label`
  - `pub staged: Option<StagedImage>` — 暂存待烧录镜像 / Staged image for budget guard
  - `pub events: Vec<MonitorEvent>` — 只追加的审计事件 / Append-only audit events
  - `pub running: bool` — 交互循环运行标志（初始 `true`）/ Interactive loop flag (starts `true`)

- **`MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`**
  - 创建会话（`revision = 1`、`running = true`、`staged = .None`）并写入 `MonitorEvent.SessionStarted` / Creates session and appends `SessionStarted`.
- **`MonitorSession.locale(session: MonitorSession) -> tinyblood.i18n.Locale`**
  - 返回 `session.logger.locale` / Returns the active locale.
- **`MonitorSession.stage_image(mut session: MonitorSession, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`**
  - 写入 `session.staged`，供烧录前容量校验使用 / Populates `session.staged` for pre-flash checks.
- **`MonitorSession.record_pin_telemetry(mut session: MonitorSession, pin_label: str, pio_channel: str, pid: u32, mode: str, voltage_mv: u32, current_ma: u32, signal_state: str, sram_bytes: u64, file: str, line: u32, source_code: str) -> Option<str>`**
  - 按 `pin_label` 新增或替换 `pin_rows`，写入 `PinTelemetryUpdated`；当 `voltage_mv > board.spec().logic_voltage_mv` 时额外写入 `FaultDetected` 并返回 `.Some(formatted_diagnostic)`，否则返回 `.None` / Upserts the pin row and emits `PinTelemetryUpdated`; on over-voltage emits `FaultDetected` and returns `.Some(diagnostic)`, otherwise `.None`.
- **`MonitorSession.check_staged_budget(mut session: MonitorSession) -> Option<tinyblood.logger.LineDiagnostic>`**
  - 无暂存镜像或未超限返回 `.None`；超限返回 `.Some(LineDiagnostic)`（`check_memory_budget` 先检查 Flash 再检查 SRAM）/ Returns `.Some(LineDiagnostic)` on Flash or SRAM overflow, else `.None`.
- **`MonitorSession.ingest_line(mut session: MonitorSession, level: tinyblood.logger.LogLevel, file: str, line: u32, sram_used_bytes: u64, flash_used_bytes: u64, message: str) -> str needs { std.sys.Clock }`**
  - 读取 `std.sys.Clock` 毫秒时间戳，写入日志并发射 `SerialLineLogged`，返回格式化日志行 / Records a log entry from `Clock`, emits `SerialLineLogged`, and returns the formatted line.
- **`MonitorSession.trigger_upload(mut session: MonitorSession, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`**
  - 先检查暂存容量；超限时写入 `FaultDetected` 与 `UploadBlockedOverflow` 并返回拦截诊断。否则写入 `UploadTriggered`，调用 `Uploader.upload(session.firmware, session.board, session.port, mode, revision + 1)`。成功时按回执更新 `revision`，当 `receipt.preserved_state == false` 时清空日志，写入 `UploadSucceeded` 并记录一行完成日志；`MonitorError` 时写入 `UploadFailed` 并返回失败文本。 / Checks the staged budget, calls `Uploader.upload`, updates state from `UploadReceipt`, clears logs when `preserved_state == false`, and catches `MonitorError`.
- **`MonitorSession.handle_input(mut session: MonitorSession, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`**
  - 通过 `parse_key` 分发 `r`/`R`/`t`/`m`/`l`/`c`/`h`/`?`/`q`，写入对应事件并返回 `MonitorStep`；`q` 同时将 `running` 置为 `false` / Dispatches the key event and returns `MonitorStep`; `q` sets `running = false`.
- **`MonitorSession.banner(session: MonitorSession) -> str`**, **`MonitorSession.help_text(session: MonitorSession) -> str`**, **`MonitorSession.hardware_table(session: MonitorSession) -> str`**
  - 只读渲染横幅、快捷键帮助与 10 列硬件工程师表格 / Read-only renderers for banner, help, and the 10-column hardware table.

### `MonitorKey` & `parse_key`

- **`MonitorKey`**: `.HotReload`, `.HotRestart`, `.ShowHardwareTable`, `.ShowMemory`, `.ToggleLocale`, `.ClearScreen`, `.ShowHelp`, `.Quit`, `.Unknown { raw: str }`
- **`parse_key(raw: str) -> MonitorKey`** — 去除空白后映射：`"r"` -> `.HotReload`，`"R"` -> `.HotRestart`；`t/T`、`m/M`、`l/L`、`c/C`、`q/Q` 大小写均可；`h/H/?` -> `.ShowHelp`；其余返回 `.Unknown { raw: trimmed }` / Trims input; `r`/`R` are case-sensitive and the other keys accept both cases.

### `MonitorEvent` (`monitor/session.blood`)

All variants / 全部事件变体:
- `SessionStarted { firmware: str, board: BoardTarget, port: str, baud: u32 }`
- `SerialLineLogged { seq: u64, line: u32, sram_used_bytes: u64, flash_used_bytes: u64 }`
- `PinTelemetryUpdated { pin_label: str, voltage_mv: u32, pid: u32 }`
- `FaultDetected { kind: tinyblood.logger.FaultKind, file: str, line: u32 }`
- `UploadBlockedOverflow { mode: UploadMode, revision: u64, used_bytes: u64, limit_bytes: u64 }`
- `UploadTriggered { mode: UploadMode, revision: u64 }`
- `UploadSucceeded { receipt: UploadReceipt }`
- `UploadFailed { mode: UploadMode, revision: u64, reason: str }`
- `HardwareTableViewed`, `LocaleSwitched { locale: tinyblood.i18n.Locale }`, `MemorySummaryViewed`, `ScreenCleared`, `HelpViewed`, `SessionStopped`

### `MonitorStep` & `StagedImage`

- **`MonitorStep`**: `pub output: str`, `pub should_exit: bool`, `pub event_count: u64`
- **`StagedImage`**: `pub sram_bytes: u64`, `pub flash_bytes: u64`, `pub file: str`, `pub line: u32`, `pub source_code: str`

### `BoardTarget`, `BoardSpec` (`monitor/board.blood`)

- **`BoardTarget`** (20 variants / 20 个变体): `.ArduinoUno`, `.ArduinoMega`, `.ArduinoNano`, `.ArduinoLeonardo`, `.ArduinoDue`, `.ArduinoUnoR4`, `.ArduinoMkrWifi1010`, `.Esp32`, `.Esp32C3`, `.Esp32S3`, `.Esp32C6`, `.Esp8266`, `.RaspberryPiPico`, `.RaspberryPiPicoW`, `.Stm32F103`, `.Stm32F411`, `.AdafruitFeather`, `.AdafruitFeatherNrf52840`, `.Teensy41`, `.Attiny85`. Exact limits are in `references/boards.md`.
- **`BoardSpec`**: `pub name: str`, `pub arch: str`, `pub sram_bytes: u64`, `pub flash_bytes: u64`, `pub logic_voltage_mv: u32`, `pub max_current_ma: u32`, `pub default_baud: u32`
- **`BoardTarget.spec(board: BoardTarget) -> BoardSpec`** — 返回对应板卡规格 / Returns the board's hardware profile.
- **`BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> tinyblood.logger.MemorySnapshot`** — 使用板卡总容量构造 `MemorySnapshot` / Builds a `MemorySnapshot` with the board's total capacities.

### Upload & Serial services (`monitor/serial.blood`)

- **`MonitorError`**: `.UploadRejected { reason: str }`, `.PortUnavailable { port: str }`, `.ProtocolError { detail: str }`
- **`UploadMode`**: `.HotReload`, `.HotRestart`
- **`UploadReceipt`**: `pub mode: UploadMode`, `pub revision: u64`, `pub duration_ms: u64`, `pub sram_used_bytes: u64`, `pub flash_used_bytes: u64`, `pub preserved_state: bool`
- **`service Uploader`**: `fn upload(firmware: str, board: BoardTarget, port: str, mode: UploadMode, revision: u64) -> UploadReceipt fails { MonitorError }`
- **`service SerialPort`**: `fn read_line() -> Option<str> fails { MonitorError }`; `fn write_line(data: str) -> () fails { MonitorError }`
- **`layer SimUploader: Uploader`** — 模拟烧录层：`.HotReload` 返回 `duration_ms: 85`、`preserved_state: true`、`sram_used_bytes = sram_bytes / 8 + revision * 16`、`flash_used_bytes = flash_bytes / 10 + revision * 64`；`.HotRestart` 返回 `duration_ms: 420`、`preserved_state: false`、`sram_used_bytes = sram_bytes / 8`、`flash_used_bytes = flash_bytes / 10 + revision * 128` / Deterministic simulated uploader.
- **`layer FailingUploader: Uploader`** — 始终 `fail MonitorError.PortUnavailable { port: port.clone() }` / Always fails with `PortUnavailable`.

---

## 2. `tinyblood.logger`

### `LogLevel` & `LogLevel.tag` (`logger/logger.blood`)

- **`LogLevel`**: `.Trace`, `.Debug`, `.Info`, `.Warn`, `.Error`, `.Fatal`
- **`LogLevel.tag(level: LogLevel) -> str`** — 返回 `"TRACE"`, `"DEBUG"`, `"INFO"`, `"WARN"`, `"ERROR"`, `"FATAL"` / Returns the uppercase tag.

### `SourceLoc` (`logger/logger.blood`)

- **Fields**: `pub firmware: str`, `pub file: str`, `pub line: u32`
- **`SourceLoc.new(firmware: str, file: str, line: u32) -> SourceLoc`** — 构造源码位置 / Creates a source location.

### `LogEntry`, `LineMemoryHotspot`, `MemoryReport` (`logger/logger.blood`)

- **`LogEntry`**: `pub seq: u64`, `pub timestamp_ms: u64`, `pub level: LogLevel`, `pub source: SourceLoc`, `pub memory: MemorySnapshot`, `pub delta: MemoryDelta`, `pub message: str`
- **`LineMemoryHotspot`**: `pub firmware: str`, `pub file: str`, `pub line: u32`, `pub sram_used_bytes: u64`, `pub sram_delta_bytes: i64`, `pub flash_used_bytes: u64`
- **`MemoryReport`**: `pub total_lines: u64`, `pub peak_sram_bytes: u64`, `pub sram_total_bytes: u64`, `pub peak_flash_bytes: u64`, `pub flash_total_bytes: u64`, `pub high_mem_events: u64`, `pub heaviest_line: Option<LineMemoryHotspot>`

### `FirmwareLogger` (`logger/logger.blood`)

- **Public fields**: `pub locale: tinyblood.i18n.Locale`, `pub high_sram_threshold_percent: u64`, `pub entries: Vec<LogEntry>`（内部序列号与上次内存快照为私有字段 / internal sequence and previous-memory state are private）
- **`FirmwareLogger.new(locale: tinyblood.i18n.Locale) -> FirmwareLogger`** / **`FirmwareLogger.default() -> FirmwareLogger`** — 创建日志器；阈值为 `80`，默认语言 `.Zh` / Creates logger with threshold `80` and `.Zh` default.
- **`FirmwareLogger.set_threshold(mut logger: FirmwareLogger, threshold_percent: u64) -> ()`** / **`FirmwareLogger.set_locale(mut logger: FirmwareLogger, locale: tinyblood.i18n.Locale) -> ()`** / **`FirmwareLogger.clear(mut logger: FirmwareLogger) -> ()`** — 调整阈值、切换语言、清空 `entries` 与增量基线（序列号不回退）/ Updates threshold/locale, or clears entries and delta baseline.
- **`FirmwareLogger.record(mut logger: FirmwareLogger, timestamp_ms: u64, level: LogLevel, source: SourceLoc, memory: MemorySnapshot, message: str) -> LogEntry`** — 追加条目；首条日志的增量等于已用字节，后续等于相对上一条的差值 / Appends entry; first delta equals used bytes, later deltas subtract the previous snapshot.
- **`FirmwareLogger.format_entry(logger: FirmwareLogger, entry: LogEntry) -> str`** — 渲染单行内存日志 / Formats one log line.
- **`FirmwareLogger.memory_report(logger: FirmwareLogger) -> MemoryReport`** — 汇总峰值 SRAM/Flash、高内存次数与最高 SRAM 增量行 / Summarizes peaks, high-memory count, and heaviest SRAM delta line.
- **`FirmwareLogger.format_report(logger: FirmwareLogger) -> str`** — 渲染本地化内存汇总文本 / Renders localized memory summary.

### `MemorySnapshot` & `MemoryDelta` (`logger/memory.blood`)

- **`MemorySnapshot` fields**: `pub sram_used_bytes: u64`, `pub sram_total_bytes: u64`, `pub flash_used_bytes: u64`, `pub flash_total_bytes: u64`
- **`MemoryDelta` fields**: `pub sram_delta_bytes: i64`, `pub flash_delta_bytes: i64`
- **`MemorySnapshot.new(sram_used_bytes: u64, sram_total_bytes: u64, flash_used_bytes: u64, flash_total_bytes: u64) -> MemorySnapshot`**
- **`MemorySnapshot.sram_percent(m: MemorySnapshot) -> u64`**, **`MemorySnapshot.flash_percent(m: MemorySnapshot) -> u64`** — 整数百分比，分母为 `0` 时返回 `0` / Integer percentages, `0` when total is `0`.
- **`MemorySnapshot.sram_free_bytes(m: MemorySnapshot) -> u64`** — 剩余 SRAM（不小于 `0`）/ Remaining SRAM clamped at `0`.
- **`MemorySnapshot.is_sram_high(m: MemorySnapshot, threshold_percent: u64) -> bool`** — `sram_percent() >= threshold_percent` / `>=` comparison.
- **`MemorySnapshot.diff_from(current: MemorySnapshot, previous: MemorySnapshot) -> MemoryDelta`** — 计算 `current - previous` / Computes `current - previous`.
- **`MemoryDelta.zero() -> MemoryDelta`** — 返回全零增量 / Returns zero deltas.
- **`format_signed_bytes(delta: i64) -> str`** — 正数带 `+` 前缀，单位 `B` / Signed byte formatting with `B` suffix.

### `FaultKind`, `HardwarePinRow`, `LineDiagnostic` (`logger/diagnostic.blood`)

- **`FaultKind`**: `.FlashOverflow`, `.SramOverflow`, `.OverVoltage`, `.InvalidPin`, `.BusFault`
- **`HardwarePinRow`**: `pub pin_label: str`, `pub pio_channel: str`, `pub pid: u32`, `pub mode: str`, `pub voltage_mv: u32`, `pub max_voltage_mv: u32`, `pub current_ma: u32`, `pub signal_state: str`, `pub sram_bytes: u64`, `pub source: SourceLoc`
- **`LineDiagnostic`**: `pub kind: FaultKind`, `pub source: SourceLoc`, `pub source_code: str`, `pub detail: str`, `pub used_bytes: u64`, `pub limit_bytes: u64`, `pub excess_bytes: u64`

### Diagnostics & Formatting (`logger/diagnostic.blood`)

- **`format_voltage_v(mv: u32) -> str`** — 毫伏转两位小数电压文本（如 `3300` -> `3.30V`）/ Millivolts to two-decimal voltage text.
- **`format_size_human(bytes: u64) -> str`** — 二进制 `KB`/`MB` 或 `B` / Human-readable binary size.
- **`check_memory_budget(board_name: str, board_sram_bytes: u64, board_flash_bytes: u64, sram_used_bytes: u64, flash_used_bytes: u64, source: SourceLoc, source_code: str) -> Option<LineDiagnostic>`** — 先检查 `flash_used_bytes > board_flash_bytes`（`.FlashOverflow`），再检查 `sram_used_bytes > board_sram_bytes`（`.SramOverflow`），否则 `.None` / Checks Flash first, then SRAM.
- **`check_pin_voltage(pin_label: str, voltage_mv: u32, max_voltage_mv: u32, source: SourceLoc, source_code: str) -> Option<LineDiagnostic>`** — `voltage_mv > max_voltage_mv` 时返回 `.OverVoltage`，并且 `used_bytes`/`limit_bytes` 存毫伏、`excess_bytes` 存超出毫伏 / Returns `.OverVoltage` only when strictly greater.
- **`format_line_diagnostic(locale: tinyblood.i18n.Locale, diag: LineDiagnostic) -> str`** — 渲染带源码定位与 `^^^^` 标题的诊断块 / Formats the localized caret diagnostic block.
- **`render_hardware_table(locale: tinyblood.i18n.Locale, board_name: str, logic_voltage_mv: u32, rows: Vec<HardwarePinRow>) -> str`** — 渲染 10 列硬件工程师表格，超压行标记为过压 / Renders the 10-column hardware table with over-voltage status.

---

## 3. `tinyblood.i18n` (`i18n/message.blood`)

- **`Locale`**: `.Zh`（中文默认 / Chinese default）｜ `.En`（英文辅助 / English secondary）
- **`default_locale() -> Locale`** — 始终返回 `.Zh` / Always returns `.Zh`.
- **`toggle_locale(locale: Locale) -> Locale`** — 翻转 `.Zh` <-> `.En` / Toggles `.Zh` <-> `.En`.
- **`locale_code(locale: Locale) -> str`** — 返回 `"zh"` 或 `"en"` / Returns `"zh"` or `"en"`.
- **`text(locale: Locale, key: MessageKey) -> str`** — 对全部 55 项 `MessageKey` 穷举查表 / Exhaustive localized lookup for all 55 `MessageKey` variants.
- **`MessageKey` (55 variants / 55 个变体)**: `BannerTitle`, `HotReloadHint`, `HotRestartHint`, `TableHint`, `MemorySummaryHint`, `LocaleHint`, `ClearHint`, `HelpHint`, `QuitHint`, `HotReloadStarted`, `HotReloadDone`, `HotRestartStarted`, `HotRestartDone`, `UploadFailed`, `UploadBlockedOverflow`, `RamLabel`, `FlashLabel`, `PeakRamLabel`, `PeakFlashLabel`, `HeaviestLineLabel`, `TotalLinesLabel`, `MemoryWarningTag`, `MemorySummaryTitle`, `LocaleSwitchedNotice`, `ScreenClearedNotice`, `MonitorStoppedNotice`, `UnknownCommandNotice`, `PromptLabel`, `BoardLabel`, `PortLabel`, `BaudLabel`, `RevisionLabel`, `EventsLabel`, `HwTableTitle`, `ColPin`, `ColPio`, `ColPid`, `ColMode`, `ColVoltage`, `ColCurrent`, `ColSignal`, `ColMemory`, `ColSource`, `ColStatus`, `StatusOk`, `StatusOverVoltage`, `DiagHeaderFlashOverflow`, `DiagHeaderSramOverflow`, `DiagHeaderOverVoltage`, `DiagHeaderInvalidPin`, `DiagHeaderBusFault`, `DiagLocationLabel`, `DiagUsageLabel`, `DiagExcessLabel`, `DiagDeviceDangerNotice`.

---

## 4. `tinyblood.ui` (`ui/theme.blood`, `ui/animation.blood`, `ui/components.blood`, `ui/layout.blood`, `ui/display.blood`, `ui/runtime.blood`)

**中文**：从零构建的 Material 风格低内存嵌入式屏幕 UI 模块（面向 LILYGO、M5Stack 与 SSD1306 OLED），提供自动浅/深色切换、空闲 PWM 调暗、整数定点补间动画与 16 行条带帧缓冲。
**English**: From-scratch Material-style low-RAM declarative embedded screen UI module (targeting LILYGO, M5Stack, and SSD1306 OLED) with auto light/dark theming, idle PWM dimming, integer fixed-point tweens, and 16-line strip rendering.

### 4.1 Theme, Dimmer & Animation (`ui/theme.blood`, `ui/animation.blood`)

- **`ThemeMode`**: `.Auto` | `.Light` | `.Dark` (`@derive(Copy, Eq, Show)`)
- **`Brightness`**: `.Light` | `.Dark`
- **`DimStage`**: `.Active` | `.Dimmed` | `.SleepOff`
- **`SemanticTone`**: `.Neutral` | `.Primary` | `.Success` | `.Warning` | `.Error`
- **`ColorScheme`** (9 RGB565 `u32` roles = 18B on hardware): `ColorScheme.light()`, `ColorScheme.dark()`, `ColorScheme.tone_color(scheme, tone) -> u32`
- **`ThemeState`**: `ThemeState.auto_default()`, `ThemeState.with_mode(mode)`, `ThemeState.resolve(state, lux: Option<u32>, hour_24: Option<u32>) -> ThemeState` (with `±hysteresis_lux` anti-flicker band + RTC fallback)
- **`DimmerState`**: `DimmerState.default_at(now_ms, auto_dim)`, `DimmerState.on_activity(state, now_ms)`, `DimmerState.tick(state, now_ms)` (`Active -> Dimmed -> SleepOff` with integer fade)
- **`UiState`**: `UiState.new(mode, auto_dim, now_ms)`
- **`AnimationCurve`**: `.None` | `.Linear` | `.EaseOut`
- **`Tween`**: `Tween.new(from: i64, to: i64, start_ms: u64, duration_ms: u32, curve)`, `Tween.sample(tween, now_ms) -> i64`, `Tween.is_done(tween, now_ms) -> bool`

### 4.2 Material Declarative Components (`ui/components.blood`)

- **Parameter Design / 参数规范**: `bool` for toggles (`visible`, `enabled`, `center_title`, `outlined`, `dense`, `selected`, `checked`), `Option<T>` for optional slots & theme-inherited overrides (`app_bar`, `bottom_nav`, `fab`, `dialog`, `snack_bar`, `bg_color`), `enum` for modes (`ThemeMode`, `SemanticTone`, `IconId`, `MainAxisAlign`, `CrossAxisAlign`).
- **Components**: `Scaffold`, `AppBar`, `BottomNavigationBar`, `NavItem`, `TabBar`, `Container`, `Card`, `Row`, `Column`, `Divider`, `Text`, `Chip`, `Badge`, `LinearProgressIndicator`, `ListTile`, `ElevatedButton`, `Switch`, `Slider`, `FloatingActionButton`, `Dialog`, `SnackBar`, `EdgeInsets`, `UiNode`.

### 4.3 Layout, Strip Budget, Drivers & Runtime (`ui/layout.blood`, `ui/display.blood`, `ui/runtime.blood`)

- **`DisplayPreset`**: `.LilygoTDisplayS3` (`320x170`), `.M5StackCardputer` (`240x135`), `.M5StackCore2` (`320x240`), `.Ssd1306Oled` (`128x64` Mono1Bit)
- **`DisplaySpec`**: `DisplaySpec.from_preset(preset)`, `.lilygo_t_display_s3()`, `.m5stack_cardputer()`, `.m5stack_core2()`, `.ssd1306_oled()`
- **`estimate_strip_buffer_bytes(spec) -> u64`** / **`estimate_ui_sram_bytes(spec, node_count) -> u64`**
- **`check_ui_memory_budget(board, spec, firmware_sram_bytes, firmware_flash_bytes, node_count, file, line, expr) -> Option<LineDiagnostic>`**
- **`layout_scaffold(scaffold, state, spec) -> DrawList`** (bounded by `spec.max_draw_commands`)
- **Services (`ui/display.blood`)**: `DisplayDriver` (`spec`, `set_backlight`, `flush_frame`), `InputDriver` (`poll_event`), `AmbientLightSensor` (`read_lux`)
- **Host Simulator Layers**: `SimDisplayDriver`, `SimLilygoDisplayDriver`, `SimOledDisplayDriver`, `SimInputDriver`, `SimButtonInputDriver`, `SimAmbientLightSensor`, `SimDarkAmbientSensor`, `SimBrightAmbientSensor`
- **`UiRuntime`**:
  - `UiRuntime.new(mode: ThemeMode, auto_dim: bool, now_ms: u64) -> UiRuntime`
  - `UiRuntime.step(mut runtime, scaffold, now_ms, hour_24) -> UiFrameResult needs { DisplayDriver, InputDriver, AmbientLightSensor }`
