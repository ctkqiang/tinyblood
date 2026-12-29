# TinyBlood 完整 API 文档、安装指南与在线沙盒

> 默认文档：**English**（[README.md](./README.md)）｜ 当前语言：**简体中文**

本目录包含 TinyBlood 的完整 API 参考文档、虚拟硬件沙盒与 WebSerial 固件烧录工具。

## 1. 安装 TinyBlood

仅需安装 Blood CLI（开始编写和测试无需手动安装 LLVM、Arduino IDE 或 PlatformIO）：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

本地验证请运行 `blood check`、`blood test` 与 `blood lint`。

## 2. 完整 API 参考文档

Blood 无 `import` 语句，直接通过命名空间点路径调用全部公开符号（`tinyblood.monitor.*`、`tinyblood.logger.*`、`tinyblood.i18n.*`）。

---

### 命名空间 `tinyblood.monitor`

#### `MonitorSession`（`struct`，`monitor/session.blood`）

事件溯源串口监视器核心状态机，统一管理目标开发板规格、逐行内存日志器、硬件引脚遥测表、待烧录镜像守卫与事件流。

| 字段 | 类型 | 说明 |
|---|---|---|
| `firmware` | `str` | 固件工程名，附带于每条日志与错误定位中 |
| `board` | `BoardTarget` | 绑定的目标开发板枚举，决定 SRAM/Flash/耐压上限 |
| `port` | `str` | 串口设备路径（如 `"/dev/cu.usbmodem101"` 或 `"COM3"`） |
| `baud` | `u32` | 当前波特率，初始化自 `board.spec().default_baud` |
| `revision` | `u64` | 当前固件版本号（初始 `1`，每次上传成功后递增） |
| `logger` | `tinyblood.logger.FirmwareLogger` | 内嵌逐行内存日志器（默认中文、80% SRAM 告警） |
| `pin_rows` | `Vec<tinyblood.logger.HardwarePinRow>` | 硬件引脚最新遥测行（按 `pin_label` 去重更新） |
| `staged` | `Option<StagedImage>` | 暂存的待烧录镜像信息，供烧录前容量拦截使用 |
| `events` | `Vec<MonitorEvent>` | 只追加的审计事件流，支持回放与测试断言 |
| `running` | `bool` | 交互循环运行标志（处理 `q` 后置为 `false`） |

- **`MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`**
  - `firmware: str`（read）：固件名称标识。
  - `board: BoardTarget`（read）：20 款内置开发板枚举之一。
  - `port: str`（read）：串口设备路径。
  - **返回值**：初始化完成的 `MonitorSession`（`revision == 1`，自动写入 `MonitorEvent.SessionStarted`）。

- **`MonitorSession.stage_image(mut session, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`**
  - `sram_bytes: u64`：待烧录固件预计占用的 SRAM 字节数。
  - `flash_bytes: u64`：待烧录固件的 Flash 镜像大小（字节）。
  - `file: str`、`line: u32`、`source_code: str`：溢出告警时用于精确定位的源文件名、行号与源码行原文。
  - **返回值**：`()`；更新 `session.staged`。

- **`MonitorSession.record_pin_telemetry(mut session, pin_label: str, pio_channel: str, pid: u32, mode: str, voltage_mv: u32, current_ma: u32, signal_state: str, sram_bytes: u64, file: str, line: u32, source_code: str) -> Option<str>`**
  - `pin_label: str`：引脚名兼去重主键（如 `"GPIO5"`）。
  - `pio_channel: str`：PIO 状态机或外设通道名（如 `"ADC1/CH5"`）。
  - `pid: u32`：固件任务或驱动进程号。
  - `mode: str`：引脚工作模式（`"PWM"` / `"ADC"` / `"UART"` / `"OUTPUT"`）。
  - `voltage_mv: u32`：实测电压，单位毫伏 mV（如 `4950` 表示 `4.95V`）。
  - `current_ma: u32`：引脚电流，单位毫安 mA。
  - `signal_state: str`：实时信号状态（如 `"DUTY 75%"`）。
  - `sram_bytes: u64`：该引脚驱动或缓冲区占用的 SRAM 字节数。
  - `file: str`、`line: u32`、`source_code: str`：过压告警时高亮显示的源码定位信息。
  - **返回值**：电压安全返回 `.None`；超过目标板逻辑耐压上限时发射 `FaultDetected` 并返回 `.Some(诊断文本)`。

- **`MonitorSession.ingest_line(mut session, level: LogLevel, file: str, line: u32, sram_used_bytes: u64, flash_used_bytes: u64, message: str) -> str needs { std.sys.Clock }`**
  - `level: LogLevel`：日志等级（`.Trace` / `.Debug` / `.Info` / `.Warn` / `.Error` / `.Fatal`）。
  - `file: str`、`line: u32`：产生该日志的源码文件与行号。
  - `sram_used_bytes: u64`、`flash_used_bytes: u64`：当前已用 SRAM/Flash 字节数。
  - `message: str`：日志正文。
  - **能力依赖 (`needs`)**：`std.sys.Clock`（用于生成毫秒时间戳）。
  - **返回值**：含序列号、时间戳、内存占比、字节增量与可选 `[高内存告警]` 标签的格式化单行日志。

- **`MonitorSession.check_staged_budget(mut session) -> Option<LineDiagnostic>`**
  - **返回值**：未暂存或合规返回 `.None`；Flash 或 SRAM 溢出时返回 `.Some(LineDiagnostic)`。

- **`MonitorSession.trigger_upload(mut session, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`**
  - `mode: UploadMode`：`.HotReload`（增量同步保留日志）或 `.HotRestart`（全量烧录并重置状态）。
  - **能力依赖 (`needs`)**：`Uploader`、`std.sys.Clock`。
  - **返回值**：容量超限时返回拦截诊断；成功时更新 `revision` 并返回上传回执日志；失败时捕获 `MonitorError` 返回错误提示。

- **`MonitorSession.handle_input(mut session, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`**
  - `raw: str`：用户输入命令（`r` / `R` / `t` / `m` / `l` / `c` / `h` / `q`）。
  - **返回值**：`MonitorStep { output: str, should_exit: bool, event_count: u64 }`。

- **`MonitorSession.banner(session) -> str` / `help_text(session) -> str` / `hardware_table(session) -> str` / `locale(session) -> Locale`**
  - 只读视图渲染与当前语言读取方法。

#### `BoardTarget`、`BoardSpec`、`Uploader`、`SerialPort`、`parse_key`

- **`BoardTarget.spec(board: BoardTarget) -> BoardSpec`**：返回 `name`、`arch`、`sram_bytes`、`flash_bytes`、`logic_voltage_mv`、`max_current_ma`、`default_baud`。
- **`BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> MemorySnapshot`**：自动按目标板硬件总容量构造 `MemorySnapshot`。
- **`service Uploader`**：`fn upload(firmware: str, board: BoardTarget, port: str, mode: UploadMode, revision: u64) -> UploadReceipt fails { MonitorError }`。内置模拟层：`SimUploader`、`FailingUploader`。
- **`service SerialPort`**：`fn read_line() -> Option<str> fails { MonitorError }` 与 `fn write_line(data: str) -> () fails { MonitorError }`。
- **`parse_key(raw: str) -> MonitorKey`**：将去空白后的按键映射为强类型 `MonitorKey`（`r` 与 `R` 区分大小写，其余不区分）。

---

### 命名空间 `tinyblood.logger`

- **`FirmwareLogger`**：
  - `FirmwareLogger.new(locale: Locale) -> FirmwareLogger` / `FirmwareLogger.default() -> FirmwareLogger`（默认 `.Zh`，阈值 `80%`）。
  - `set_threshold(mut logger, threshold_percent: u64) -> ()` / `set_locale(mut logger, locale: Locale) -> ()` / `clear(mut logger) -> ()`。
  - `record(mut logger, timestamp_ms: u64, level: LogLevel, source: SourceLoc, memory: MemorySnapshot, message: str) -> LogEntry`。
  - `format_entry(logger, entry: LogEntry) -> str` / `memory_report(logger) -> MemoryReport` / `format_report(logger) -> str`。
- **`MemorySnapshot`**：
  - `MemorySnapshot.new(sram_used_bytes, sram_total_bytes, flash_used_bytes, flash_total_bytes) -> MemorySnapshot`。
  - `sram_percent(m) -> u64`、`flash_percent(m) -> u64`、`sram_free_bytes(m) -> u64`、`is_sram_high(m, threshold_percent) -> bool`、`diff_from(current, previous) -> MemoryDelta`。
- **诊断与格式化函数**：
  - `check_memory_budget(board_name, board_sram_bytes, board_flash_bytes, sram_used_bytes, flash_used_bytes, source, source_code) -> Option<LineDiagnostic>`
  - `check_pin_voltage(pin_label, voltage_mv, max_voltage_mv, source, source_code) -> Option<LineDiagnostic>`
  - `format_line_diagnostic(locale: Locale, diag: LineDiagnostic) -> str`
  - `render_hardware_table(locale: Locale, board_name: str, logic_voltage_mv: u32, rows: Vec<HardwarePinRow>) -> str`
  - `format_voltage_v(mv: u32) -> str`、`format_size_human(bytes: u64) -> str`、`format_signed_bytes(delta: i64) -> str`

---

### 命名空间 `tinyblood.i18n`

- **`Locale`**：`.Zh`（默认中文）｜ `.En`（辅助英文）。
- **`default_locale() -> Locale`**：始终返回 `.Zh`。
- **`toggle_locale(locale: Locale) -> Locale`**：在 `.Zh` 与 `.En` 之间切换。
- **`locale_code(locale: Locale) -> str`**：返回 `"zh"` 或 `"en"`。
- **`text(locale: Locale, key: MessageKey) -> str`**：按强类型 `MessageKey`（全部 56 项）查表返回本地化文案。

## 3. 在线沙盒演练场与内置演示

如需在本地终端运行真实交互监视器：

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 4. 已内置开发板规格（来自 `monitor/board.blood`）

| BoardTarget | 开发板 | 架构 | SRAM | Flash | 逻辑电压 | 单脚上限 | 波特率 |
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

## 5. AI 智能体技能包（`skills/tinyblood`）

TinyBlood 在 [`skills/tinyblood/`](../skills/tinyblood/SKILL.md) 内置符合开放 `SKILL.md` 标准的单页中英双语技能包，适配 **OpenCode、Claude Code、Trae、Antigravity、Kiro、Hermes、Cursor、Codex、Windsurf、Cline、GitHub Copilot** 及所有 `.agents/skills/` 引擎：

```bash
# 通用 Agent Skills CLI
npx skills add ctkqiang/tinyblood --skill tinyblood
npx skills add ctkqiang/tinyblood --skill tinyblood -a opencode
npx skills add ctkqiang/tinyblood --skill tinyblood -a claude-code
npx skills add ctkqiang/tinyblood --skill tinyblood -a trae
npx skills add ctkqiang/tinyblood --skill tinyblood -a antigravity
npx skills add ctkqiang/tinyblood --skill tinyblood -a kiro-cli

# Hermes
hermes skills install github:ctkqiang/tinyblood/skills/tinyblood

# 仓库内置跨平台安装脚本
./skills/install.sh --harness all
./skills/install.sh --harness claude-code,opencode,trae,antigravity,kiro,hermes --scope project
```

各工具项目级/全局路径及 `opencode.json` 注册示例详见 [`skills/README.md`](../skills/README.md)。
