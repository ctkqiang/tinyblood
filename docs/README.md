# TinyBlood Developer Documentation & API Reference

> Primary documentation: **English** ｜ 简体中文: [README.en.md](./README.en.md)

## 1. Install TinyBlood

Only the Blood CLI is required (no manual LLVM, Arduino IDE, or PlatformIO setup needed to start):

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

Verify locally with `blood check --all-errors`, `blood test`, and `blood lint`.

---

## 2. Package Architecture & Call Lifecycle

Blood uses dotted namespace paths with no `import` statements and injects hardware or simulated backends via `service` / `layer` / `provide`.

```text
BoardTarget (20 hardware specs)
  └──► MonitorSession.new(firmware, board, port)        [emits SessionStarted]
         ├──► stage_image(sram, flash, file, line, src) [arms pre-flash overflow guard]
         ├──► record_pin_telemetry(...) -> Option<str>  [upserts pin_rows, emits FaultDetected on > logic_voltage_mv]
         ├──► ingest_line(...) -> str                   [needs Clock; logs RAM/Flash % + signed delta]
         ├──► trigger_upload(mode) -> str               [needs Uploader, Clock; blocks overflow before flashing]
         └──► handle_input(raw) -> MonitorStep          [dispatches r/R/t/m/l/c/h/q into MonitorEvent log]
```

**Core Invariants & Pitfalls**
- **Units**: `voltage_mv` is always in **millivolts** (`3300` = `3.30V`, `4950` = `4.95V`); `sram_bytes` and `flash_bytes` are always in **bytes** (`20971520` = `20.00 MB`).
- **Pre-flash guard**: Always call `stage_image()` before `trigger_upload()`. If `session.staged` is `.None`, no capacity limit is checked.
- **Hot Reload vs Hot Restart**: `parse_key()` is **case-sensitive** for `"r"` (`.HotReload`, preserves `logger.entries`) vs `"R"` (`.HotRestart`, clears `logger.entries` when `receipt.preserved_state == false`).
- **Monotonic sequence IDs**: `FirmwareLogger.clear()` empties `entries` and resets the delta baseline (`last_memory = .None`), while preserving `next_seq`, `locale`, and `high_sram_threshold_percent`.

---

## 3. Comprehensive API Reference

### 3.1 `tinyblood.monitor`

#### `MonitorSession` (`struct`, `monitor/session.blood`)

| Field | Type | Unit / Range | Description |
|---|---|---|---|
| `firmware` | `str` | non-empty | Firmware identifier printed in every log and fault location |
| `board` | `BoardTarget` | 20 variants | Target board supplying SRAM, Flash, voltage, and baud limits |
| `port` | `str` | OS serial path | Device serial port (e.g. `"/dev/cu.usbmodem101"`, `"COM3"`) |
| `baud` | `u32` | `bps` (`115200`) | Active baud rate initialized from `board.spec().default_baud` |
| `revision` | `u64` | `>= 1` | Current firmware revision; advances only on successful upload |
| `logger` | `tinyblood.logger.FirmwareLogger` | `.Zh`, `80%` | Embedded per-line memory logger |
| `pin_rows` | `Vec<tinyblood.logger.HardwarePinRow>` | keyed by `pin_label` | Latest hardware pin telemetry rows (upserted in place) |
| `staged` | `Option<StagedImage>` | optional | Staged image footprint validated prior to upload |
| `events` | `Vec<MonitorEvent>` | append-only | Chronological event-sourcing log for replay and test assertions |
| `running` | `bool` | `true` / `false` | Active loop flag cleared when `Quit` (`q`/`Q`) is processed |

##### `MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`
Creates a session initialized with `board.spec().default_baud`, `FirmwareLogger.default()`, `revision = 1`, `running = true`, and emits `MonitorEvent.SessionStarted`.

##### `MonitorSession.stage_image(mut session, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`
| Parameter | Type | Passing | Unit / Constraint | Description |
|---|---|---|---|---|
| `session` | `MonitorSession` | `mut` | — | Mutable monitor session |
| `sram_bytes` | `u64` | `read` | `bytes` | Staged firmware SRAM footprint |
| `flash_bytes` | `u64` | `read` | `bytes` | Staged firmware Flash binary size |
| `file` | `str` | `read` | source path | Source file responsible for the staged footprint |
| `line` | `u32` | `read` | `1-based` | Exact line number shown on overflow |
| `source_code` | `str` | `read` | single line | Code line printed above `^^^^` carets on overflow |

- **Returns**: `()`; updates `session.staged = .Some(StagedImage { ... })`.

##### `MonitorSession.record_pin_telemetry(mut session, pin_label, pio_channel, pid, mode, voltage_mv, current_ma, signal_state, sram_bytes, file, line, source_code) -> Option<str>`
| Parameter | Type | Passing | Unit / Constraint | Description |
|---|---|---|---|---|
| `pin_label` | `str` | `read` | upsert key | Physical pin name (e.g. `"GPIO5"`, `"A0"`) |
| `pio_channel` | `str` | `read` | peripheral tag | PIO state machine or peripheral (e.g. `"PIO0/SM0"`, `"ADC1/CH5"`) |
| `pid` | `u32` | `read` | task ID | Owning firmware task or controller ID |
| `mode` | `str` | `read` | mode label | Operating mode (`"PWM"`, `"ADC"`, `"UART"`, `"OUTPUT"`) |
| `voltage_mv` | `u32` | `read` | `millivolts (mV)` | Measured voltage (`3300` = `3.30V`, `4950` = `4.95V`) |
| `current_ma` | `u32` | `read` | `mA` | Pin current draw in milliamperes |
| `signal_state` | `str` | `read` | short text | Live signal summary (e.g. `"DUTY 75%"`, `"SPIKE"`) |
| `sram_bytes` | `u64` | `read` | `bytes` | SRAM allocated by this pin's driver or buffer |
| `file`, `line`, `source_code` | `str`, `u32`, `str` | `read` | `1-based` | Source coordinates printed if over-voltage triggers |

- **Behavior**: Upserts into `session.pin_rows` by `pin_label` and emits `PinTelemetryUpdated`. If `voltage_mv > board.spec().logic_voltage_mv`, also emits `FaultDetected(.OverVoltage)` and returns `.Some(diagnostic)`.
- **Returns**: `.None` when within board logic limits, else `.Some(formatted_diagnostic)`.

##### `MonitorSession.ingest_line(mut session, level, file, line, sram_used_bytes, flash_used_bytes, message) -> str needs { std.sys.Clock }`
- **Needs**: `std.sys.Clock` (`now() / 1000000` for ms timestamps).
- **Behavior**: Constructs `MemorySnapshot` via `board.make_memory()`, appends to `session.logger`, emits `SerialLineLogged`, and returns the localized formatted line with percentages, signed deltas, and optional `[HIGH-MEM]` tag.

##### `MonitorSession.check_staged_budget(mut session) -> Option<tinyblood.logger.LineDiagnostic>`
- **Returns**: `.None` when unstaged or within limits; `.Some(LineDiagnostic)` checking Flash overflow first and SRAM overflow second.

##### `MonitorSession.trigger_upload(mut session, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`
- **Needs**: `Uploader`, `std.sys.Clock`.
- **Behavior**:
  1. Checks `check_staged_budget()`; on overflow emits `FaultDetected` + `UploadBlockedOverflow` and aborts without calling `Uploader`.
  2. Calls `Uploader.upload(firmware, board, port, mode, revision + 1)`.
  3. On `.Ok(receipt)`: updates `session.revision`, clears `logger` if `!receipt.preserved_state`, emits `UploadSucceeded`, and logs the receipt.
  4. On `.Err(err)`: emits `UploadFailed` and returns a localized error message without crashing.

##### `MonitorSession.handle_input(mut session, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`
- **Returns**: `MonitorStep { output: str, should_exit: bool, event_count: u64 }`.
- **View Helpers**: `MonitorSession.banner(session) -> str`, `MonitorSession.help_text(session) -> str`, `MonitorSession.hardware_table(session) -> str`, `MonitorSession.locale(session) -> Locale`.

##### Complete End-to-End Session Example

```blood
namespace app.controller

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "motor-ctrl",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )
        session.stage_image(41264, 312400, "motor.blood", 27, "pwm.write(GPIO2, 75)")
        let alert = session.record_pin_telemetry(
            "GPIO2", "PIO0/SM0", 101, "PWM", 3280, 18, "DUTY 75%", 128,
            "motor.blood", 27, "pwm.write(GPIO2, 75)",
        )
        assert alert.is_none()
        let line = session.ingest_line(.Info, "motor.blood", 27, 41264, 312400, "PWM DUTY 75%")
        let reload = session.handle_input("r")
        std.sys.Stdio.write_out("${session.hardware_table()}\n${line}\n${reload.output}\n")?
    }
}
```

#### `BoardTarget`, `BoardSpec`, `Uploader`, `SerialPort`, `SimUploader`, `FailingUploader`, `parse_key`

- `BoardTarget.spec(board: BoardTarget) -> BoardSpec` — Returns `name`, `arch`, `sram_bytes`, `flash_bytes`, `logic_voltage_mv`, `max_current_ma`, `default_baud`.
- `BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> MemorySnapshot` — Pre-populates hardware totals from `board.spec()`.
- `service Uploader`: `fn upload(firmware: str, board: BoardTarget, port: str, mode: UploadMode, revision: u64) -> UploadReceipt fails { MonitorError }`.
- `service SerialPort`: `fn read_line() -> Option<str> fails { MonitorError }` and `fn write_line(data: str) -> () fails { MonitorError }`.
- `layer SimUploader: Uploader` — Deterministic simulated uploads (`85ms` reload with `preserved_state = true`; `420ms` restart with `preserved_state = false`).
- `layer FailingUploader: Uploader` — Always raises `MonitorError.PortUnavailable { port }` for error-path testing.
- `parse_key(raw: str) -> MonitorKey` — Maps trimmed input (`"r"` -> `.HotReload`, `"R"` -> `.HotRestart`, `t/m/l/c/h/q` case-insensitive, else `.Unknown { raw }`).

---

### 3.2 `tinyblood.logger`

- **`FirmwareLogger`**:
  - `new(locale: Locale) -> FirmwareLogger` / `default() -> FirmwareLogger` (`.Zh`, `80%` threshold)
  - `set_threshold(mut logger, threshold_percent: u64)` / `set_locale(mut logger, locale: Locale)` / `clear(mut logger)`
  - `record(mut logger, timestamp_ms: u64, level: LogLevel, source: SourceLoc, memory: MemorySnapshot, message: str) -> LogEntry`
  - `format_entry(logger, entry: LogEntry) -> str` / `memory_report(logger) -> MemoryReport` / `format_report(logger) -> str`
- **`MemorySnapshot` & `MemoryDelta`** (integer-only, zero-division safe, saturating free bytes):
  - `MemorySnapshot.new(sram_used, sram_total, flash_used, flash_total) -> MemorySnapshot`
  - `sram_percent(m) -> u64`, `flash_percent(m) -> u64`, `sram_free_bytes(m) -> u64`, `is_sram_high(m, threshold_percent) -> bool`, `diff_from(current, previous) -> MemoryDelta`, `MemoryDelta.zero() -> MemoryDelta`
- **Diagnostics & Formatters**:
  - `check_memory_budget(board_name, board_sram_bytes, board_flash_bytes, sram_used_bytes, flash_used_bytes, source, source_code) -> Option<LineDiagnostic>` (checks Flash first, then SRAM; `used == limit` is safe)
  - `check_pin_voltage(pin_label, voltage_mv, max_voltage_mv, source, source_code) -> Option<LineDiagnostic>` (`used_bytes`/`limit_bytes`/`excess_bytes` store mV for `.OverVoltage`)
  - `format_line_diagnostic(locale: Locale, diag: LineDiagnostic) -> str` (6-line caret diagnostic; auto-switches V vs B/KB/MB)
  - `render_hardware_table(locale: Locale, board_name: str, logic_voltage_mv: u32, rows: Vec<HardwarePinRow>) -> str` (CJK display-width aligned)
  - `format_voltage_v(mv: u32) -> str`, `format_size_human(bytes: u64) -> str`, `format_signed_bytes(delta: i64) -> str`

---

### 3.3 `tinyblood.i18n`

- `Locale`: `.Zh` (default) | `.En` (secondary), `@derive(Copy, Eq, Show)`
- `MessageKey`: 55 exhaustive localization keys across banners, shortcuts, upload lifecycle, memory reports, hardware tables, and diagnostics
- `default_locale() -> Locale`, `toggle_locale(locale: Locale) -> Locale`, `locale_code(locale: Locale) -> str`, `text(locale: Locale, key: MessageKey) -> str`

---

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

---

## 5. AI Agent Skills (`skills/tinyblood`)

TinyBlood ships a single-page bilingual (Chinese + English) `SKILL.md` package under [`skills/tinyblood/`](../skills/tinyblood/SKILL.md) compatible with **OpenCode, Claude Code, Trae, Antigravity, Kiro, Hermes, Cursor, Codex, Windsurf, Cline, GitHub Copilot**, and any `.agents/skills/` harness:

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood
npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode
npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code
npx skills add ctkqiang/tinyblood --skill tinyblood -a trae
npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity
npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli
hermes skills install github:ctkqiang/tinyblood/skills/tinyblood
./skills/install.sh --harness all
```

See [`skills/README.md`](../skills/README.md) for per-harness project/global paths and `opencode.json` registration.
