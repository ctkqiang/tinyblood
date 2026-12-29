# TinyBlood API Reference, Installation & Sandbox Docs

> Primary documentation: **English** ｜ 简体中文: [README.en.md](./README.en.md)

This directory contains the TinyBlood developer reference, virtual hardware sandbox, and browser WebSerial firmware flasher.

## 1. Install TinyBlood

Only the Blood CLI is required (no manual LLVM, Arduino IDE, or PlatformIO setup needed to start):

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

Verify locally with `blood check`, `blood test`, and `blood lint`.

## 2. API Reference

Blood has no `import` statements; reference every symbol directly via its dotted namespace path (`tinyblood.monitor.*`, `tinyblood.logger.*`, `tinyblood.i18n.*`).

---

### Namespace `tinyblood.monitor`

#### `MonitorSession` (`struct`, `monitor/session.blood`)

Event-sourced serial monitor state machine holding board specs, per-line memory logger, pin telemetry rows, staged image guard, and audit events.

| Field | Type | Description |
|---|---|---|
| `firmware` | `str` | Firmware name attached to every log line and diagnostic |
| `board` | `BoardTarget` | Target microcontroller supplying SRAM/Flash/voltage limits |
| `port` | `str` | Serial device path (e.g. `"/dev/cu.usbmodem101"` or `"COM3"`) |
| `baud` | `u32` | Active baud rate initialized from `board.spec().default_baud` |
| `revision` | `u64` | Current firmware revision (starts at `1`, increments on upload) |
| `logger` | `tinyblood.logger.FirmwareLogger` | Embedded per-line memory logger (Chinese default, 80% SRAM alert) |
| `pin_rows` | `Vec<tinyblood.logger.HardwarePinRow>` | Latest per-pin hardware telemetry rows (upserted by `pin_label`) |
| `staged` | `Option<StagedImage>` | Staged image metadata verified before upload |
| `events` | `Vec<MonitorEvent>` | Append-only event history for replay and assertions |
| `running` | `bool` | Active loop flag (set to `false` when `q` is handled) |

- **`MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`**
  - `firmware: str` (read): Firmware identifier.
  - `board: BoardTarget` (read): One of the 20 built-in board targets.
  - `port: str` (read): Serial port path.
  - **Returns**: Initialized `MonitorSession` with `revision == 1` and initial `MonitorEvent.SessionStarted`.

- **`MonitorSession.stage_image(mut session, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`**
  - `sram_bytes: u64`: Staged SRAM footprint in bytes.
  - `flash_bytes: u64`: Staged Flash image size in bytes.
  - `file: str`, `line: u32`, `source_code: str`: Exact source location shown if overflow occurs.
  - **Returns**: `()`; populates `session.staged`.

- **`MonitorSession.record_pin_telemetry(mut session, pin_label: str, pio_channel: str, pid: u32, mode: str, voltage_mv: u32, current_ma: u32, signal_state: str, sram_bytes: u64, file: str, line: u32, source_code: str) -> Option<str>`**
  - `pin_label: str`: Physical pin name and upsert key (e.g. `"GPIO5"`).
  - `pio_channel: str`: PIO state machine or peripheral channel (e.g. `"ADC1/CH5"`).
  - `pid: u32`: Firmware task/driver process ID.
  - `mode: str`: Operating mode (`"PWM"`, `"ADC"`, `"UART"`, `"OUTPUT"`).
  - `voltage_mv: u32`: Measured pin voltage in millivolts (e.g. `4950` for `4.95V`).
  - `current_ma: u32`: Pin current in milliamperes.
  - `signal_state: str`: Live signal state label (e.g. `"DUTY 75%"`).
  - `sram_bytes: u64`: SRAM bytes held by the pin's driver/buffer.
  - `file: str`, `line: u32`, `source_code: str`: Source location for over-voltage diagnostics.
  - **Returns**: `.None` when `voltage_mv <= board.spec().logic_voltage_mv`, otherwise `.Some(formatted_diagnostic)` and emits `FaultDetected`.

- **`MonitorSession.ingest_line(mut session, level: LogLevel, file: str, line: u32, sram_used_bytes: u64, flash_used_bytes: u64, message: str) -> str needs { std.sys.Clock }`**
  - `level: LogLevel`: Severity (`.Trace`, `.Debug`, `.Info`, `.Warn`, `.Error`, `.Fatal`).
  - `file: str`, `line: u32`: Source file and line emitting the log.
  - `sram_used_bytes: u64`, `flash_used_bytes: u64`: Current memory footprint in bytes.
  - `message: str`: Log text.
  - **Needs**: `std.sys.Clock` for millisecond timestamps.
  - **Returns**: Localized formatted log line with percentages, signed deltas, and optional `[HIGH-MEM]` tag.

- **`MonitorSession.check_staged_budget(mut session) -> Option<LineDiagnostic>`**
  - **Returns**: `.None` if no staged image or within limits; `.Some(LineDiagnostic)` on Flash or SRAM overflow.

- **`MonitorSession.trigger_upload(mut session, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`**
  - `mode: UploadMode`: `.HotReload` (incremental, keeps logs) or `.HotRestart` (full flash & reset).
  - **Needs**: `Uploader`, `std.sys.Clock`.
  - **Returns**: Overflow block diagnostic if `staged` exceeds board limits, upload receipt log line on success, or localized failure message on `MonitorError`.

- **`MonitorSession.handle_input(mut session, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`**
  - `raw: str`: Terminal command (`r`, `R`, `t`, `m`, `l`, `c`, `h`, `q`).
  - **Returns**: `MonitorStep { output: str, should_exit: bool, event_count: u64 }`.

- **`MonitorSession.banner(session) -> str` / `help_text(session) -> str` / `hardware_table(session) -> str` / `locale(session) -> Locale`**
  - Read-only localized view renderers and active locale accessor.

#### `BoardTarget`, `BoardSpec`, `Uploader`, `SerialPort`, `parse_key`

- **`BoardTarget.spec(board: BoardTarget) -> BoardSpec`**: Returns `name`, `arch`, `sram_bytes`, `flash_bytes`, `logic_voltage_mv`, `max_current_ma`, and `default_baud`.
- **`BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> MemorySnapshot`**: Builds a `MemorySnapshot` pre-filled with the board's exact SRAM and Flash totals.
- **`service Uploader`**: `fn upload(firmware: str, board: BoardTarget, port: str, mode: UploadMode, revision: u64) -> UploadReceipt fails { MonitorError }`. Built-in layers: `SimUploader` and `FailingUploader`.
- **`service SerialPort`**: `fn read_line() -> Option<str> fails { MonitorError }` and `fn write_line(data: str) -> () fails { MonitorError }`.
- **`parse_key(raw: str) -> MonitorKey`**: Maps trimmed input (`"r"` -> `.HotReload`, `"R"` -> `.HotRestart`, `t/m/l/c/h/q` case-insensitive, else `.Unknown { raw }`).

---

### Namespace `tinyblood.logger`

- **`FirmwareLogger`**:
  - `FirmwareLogger.new(locale: Locale) -> FirmwareLogger` / `FirmwareLogger.default() -> FirmwareLogger` (defaults to `.Zh`, threshold `80%`).
  - `set_threshold(mut logger, threshold_percent: u64) -> ()` / `set_locale(mut logger, locale: Locale) -> ()` / `clear(mut logger) -> ()`.
  - `record(mut logger, timestamp_ms: u64, level: LogLevel, source: SourceLoc, memory: MemorySnapshot, message: str) -> LogEntry`.
  - `format_entry(logger, entry: LogEntry) -> str` / `memory_report(logger) -> MemoryReport` / `format_report(logger) -> str`.
- **`MemorySnapshot`**:
  - `MemorySnapshot.new(sram_used_bytes, sram_total_bytes, flash_used_bytes, flash_total_bytes) -> MemorySnapshot`.
  - `sram_percent(m) -> u64`, `flash_percent(m) -> u64`, `sram_free_bytes(m) -> u64`, `is_sram_high(m, threshold_percent) -> bool`, `diff_from(current, previous) -> MemoryDelta`.
- **Diagnostics & Formatting**:
  - `check_memory_budget(board_name, board_sram_bytes, board_flash_bytes, sram_used_bytes, flash_used_bytes, source, source_code) -> Option<LineDiagnostic>`
  - `check_pin_voltage(pin_label, voltage_mv, max_voltage_mv, source, source_code) -> Option<LineDiagnostic>`
  - `format_line_diagnostic(locale: Locale, diag: LineDiagnostic) -> str`
  - `render_hardware_table(locale: Locale, board_name: str, logic_voltage_mv: u32, rows: Vec<HardwarePinRow>) -> str`
  - `format_voltage_v(mv: u32) -> str`, `format_size_human(bytes: u64) -> str`, `format_signed_bytes(delta: i64) -> str`

---

### Namespace `tinyblood.i18n`

- **`Locale`**: `.Zh` (default) | `.En` (secondary).
- **`default_locale() -> Locale`**: Always returns `.Zh`.
- **`toggle_locale(locale: Locale) -> Locale`**: Flips `.Zh` <-> `.En`.
- **`locale_code(locale: Locale) -> str`**: Returns `"zh"` or `"en"`.
- **`text(locale: Locale, key: MessageKey) -> str`**: Exhaustive localized string lookup across all 56 `MessageKey` variants.

## 3. Interactive Sandbox Playground & Built-in Demos

Run the built-in CLI demos locally from the repo root:

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 4. Supported Boards (`monitor/board.blood`)

| BoardTarget | Board | Arch | SRAM | Flash | Logic Voltage | Max Current | Baud |
|---|---|---|---|---|---|---|---|
| `.ArduinoUno` | Arduino Uno | `avr` | 2 KB | 31.5 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoMega` | Arduino Mega 2560 | `avr` | 8 KB | 248 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoNano` | Arduino Nano | `avr` | 2 KB | 30 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoLeonardo` | Arduino Leonardo | `avr` | 2.5 KB | 28 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoDue` | Arduino Due | `thumbv7m` | 96 KB | 512 KB | 3.30V | 15 mA | 115200 |
| `.ArduinoUnoR4` | Arduino Uno R4 | `thumbv7em` | 32 KB | 256 KB | 5.00V | 8 mA | 115200 |
| `.ArduinoMkrWifi1010` | Arduino MKR WiFi 1010 | `thumbv6m` | 32 KB | 256 KB | 3.30V | 7 mA | 115200 |
| `.Esp32` | ESP32 | `xtensa32` | 520 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp32C3` | ESP32-C3 | `riscv32` | 400 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp32S3` | ESP32-S3 | `xtensa32` | 512 KB | 8 MB | 3.30V | 40 mA | 115200 |
| `.Esp32C6` | ESP32-C6 | `riscv32` | 512 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp8266` | ESP8266 | `xtensa32` | 80 KB | 4 MB | 3.30V | 12 mA | 115200 |
| `.RaspberryPiPico` | Raspberry Pi Pico | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA | 115200 |
| `.RaspberryPiPicoW` | Raspberry Pi Pico W | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA | 115200 |
| `.Stm32F103` | STM32F103 (Blue Pill) | `thumbv7m` | 20 KB | 64 KB | 3.30V | 20 mA | 115200 |
| `.Stm32F411` | STM32F411 (Black Pill) | `thumbv7em` | 128 KB | 512 KB | 3.30V | 20 mA | 115200 |
| `.AdafruitFeather` | Adafruit Feather M4 | `thumbv7em` | 192 KB | 512 KB | 3.30V | 20 mA | 115200 |
| `.AdafruitFeatherNrf52840` | Adafruit Feather nRF52840 | `thumbv7em` | 256 KB | 1 MB | 3.30V | 20 mA | 115200 |
| `.Teensy41` | Teensy 4.1 | `thumbv7em` | 1 MB | 8 MB | 3.30V | 4 mA | 115200 |
| `.Attiny85` | ATtiny85 | `avr` | 512 B | 8 KB | 5.00V | 40 mA | 115200 |

## 5. AI Agent Skills (`skills/tinyblood`)

TinyBlood ships a single-page bilingual (Chinese + English) `SKILL.md` package under [`skills/tinyblood/`](../skills/tinyblood/SKILL.md) compatible with **OpenCode, Claude Code, Trae, Antigravity, Kiro, Hermes, Cursor, Codex, Windsurf, Cline, GitHub Copilot**, and any `.agents/skills/` harness:

```bash
# Universal Agent Skills CLI
npx skills add ctkqiang/tinyblood --skill tinyblood
npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode
npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code
npx skills add ctkqiang/tinyblood --skill tinyblood -a trae
npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity
npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli

# Hermes
hermes skills install github:ctkqiang/tinyblood/skills/tinyblood

# Bundled cross-harness installer script
./skills/install.sh --harness all
./skills/install.sh --harness claude-code,opencode,trae,antigravity,kiro,hermes --scope project
```

See [`skills/README.md`](../skills/README.md) for per-harness project/global paths and `opencode.json` registration.
