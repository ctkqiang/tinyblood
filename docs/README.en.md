# TinyBlood 开发者文档与完整 API 参考

> 默认文档：**English**（[README.md](./README.md)）｜ 当前语言：**简体中文**

## 1. 安装 TinyBlood

仅需安装 Blood CLI（开始编写和测试无需手动配置 LLVM、Arduino IDE 或 PlatformIO）：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

本地验证请运行 `blood check --all-errors`、`blood test` 与 `blood lint`。

---

## 2. 包架构与标准调用生命周期

Blood 无 `import` 语句，一律通过命名空间点路径调用公开接口，并利用 `service` / `layer` / `provide` 解耦真实硬件与模拟测试后端。

```text
BoardTarget（内置 20 款开发板硬件基线）
  └──► MonitorSession.new(firmware, board, port)        [发射 SessionStarted]
         ├──► stage_image(sram, flash, file, line, src) [登记待烧录体积，激活烧录前溢出守卫]
         ├──► record_pin_telemetry(...) -> Option<str>  [按 pin_label 更新，超压立即发射 FaultDetected]
         ├──► ingest_line(...) -> str                   [needs Clock；记录 RAM/Flash 占比与有符号字节增量]
         ├──► trigger_upload(mode) -> str               [needs Uploader, Clock；溢出时烧录前直接拦截]
         └──► handle_input(raw) -> MonitorStep          [派发 r/R/t/m/l/c/h/q 并追加 MonitorEvent]
```

**核心不变量与常见误区**
- **单位规范**：`voltage_mv` 单位始终是**毫伏 mV**（`3300` = `3.30V`，`4950` = `4.95V`）；`sram_bytes` 与 `flash_bytes` 始终是**字节 bytes**（`20971520` = `20.00 MB`）。
- **烧录前容量防护**：务必在 `trigger_upload()` 之前调用 `stage_image()`；若 `session.staged` 为 `.None`，守卫不会拦截上传。
- **热重载与热重启区分大小写**：`parse_key()` 中 `"r"` 为增量热重载（保留日志上下文），`"R"` 为全量热重启（当 `receipt.preserved_state == false` 时清空旧日志）。
- **全局唯一序号**：`FirmwareLogger.clear()` 会清空 `entries` 并将差值基准重置为 `.None`，但保留单调递增的 `next_seq`、`locale` 与 `high_sram_threshold_percent`。

---

## 3. 完整 API 参考文档

### 3.1 `tinyblood.monitor`

#### `MonitorSession`（`struct`，`monitor/session.blood`）

| 字段名 | 类型 | 单位 / 约束 | 说明 |
|---|---|---|---|
| `firmware` | `str` | 非空标识 | 固件工程名，附加于每条日志与源码诊断中 |
| `board` | `BoardTarget` | 20 个枚举值 | 目标微控制器，决定 SRAM/Flash/逻辑耐压与默认波特率 |
| `port` | `str` | 串口设备路径 | 如 `"/dev/cu.usbmodem101"`、`"/dev/ttyUSB0"`、`"COM3"` |
| `baud` | `u32` | `bps`（`115200`） | 当前波特率，初始化自 `board.spec().default_baud` |
| `revision` | `u64` | `>= 1` | 固件修订号，仅在上传成功后递增 |
| `logger` | `tinyblood.logger.FirmwareLogger` | `.Zh`、`80%` | 内嵌逐行内存日志器 |
| `pin_rows` | `Vec<tinyblood.logger.HardwarePinRow>` | 按 `pin_label` 去重 | 硬件引脚最新实时遥测行集合 |
| `staged` | `Option<StagedImage>` | 可选 | 待烧录镜像体积，供容量守卫校验 |
| `events` | `Vec<MonitorEvent>` | 只追加 | 完整事件溯源日志，支持回放与测试断言 |
| `running` | `bool` | `true` / `false` | 主循环控制标志，处理 `q`/`Q` 后置为 `false` |

##### `MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession`
创建会话，自动读取 `board.spec().default_baud`，初始化默认中文日志器，将 `revision` 设为 `1`、`running` 设为 `true`，并推入 `MonitorEvent.SessionStarted`。

##### `MonitorSession.stage_image(mut session, sram_bytes: u64, flash_bytes: u64, file: str, line: u32, source_code: str) -> ()`
| 参数名 | 类型 | 传递 | 单位 / 约束 | 说明 |
|---|---|---|---|---|
| `session` | `MonitorSession` | `mut` | — | 可变会话实例 |
| `sram_bytes` | `u64` | `read` | `bytes` | 待烧录固件预计占用的 SRAM 字节数 |
| `flash_bytes` | `u64` | `read` | `bytes` | 待烧录固件的 Flash 镜像大小（字节） |
| `file` | `str` | `read` | 源码路径 | 关联源文件名 |
| `line` | `u32` | `read` | `1-based` | 溢出时精确指向的源码行号 |
| `source_code` | `str` | `read` | 单行文本 | 溢出时显示在 `^^^^` 上方的源码原文 |

- **返回值**：`()`；原地更新 `session.staged = .Some(StagedImage { ... })`。

##### `MonitorSession.record_pin_telemetry(mut session, pin_label, pio_channel, pid, mode, voltage_mv, current_ma, signal_state, sram_bytes, file, line, source_code) -> Option<str>`
| 参数名 | 类型 | 传递 | 单位 / 约束 | 说明 |
|---|---|---|---|---|
| `pin_label` | `str` | `read` | 去重主键 | 物理引脚名（如 `"GPIO5"`、`"A0"`） |
| `pio_channel` | `str` | `read` | 外设通道 | PIO 状态机或片上外设通道（如 `"PIO0/SM0"`、`"ADC1/CH5"`） |
| `pid` | `u32` | `read` | 任务号 | 驱动该引脚的固件任务或控制器编号 |
| `mode` | `str` | `read` | 工作模式 | `"PWM"` / `"ADC"` / `"UART"` / `"OUTPUT"` |
| `voltage_mv` | `u32` | `read` | `毫伏 (mV)` | 实测引脚电压（`3300` = `3.30V`，`4950` = `4.95V`） |
| `current_ma` | `u32` | `read` | `毫安 (mA)` | 引脚实测或估算电流 |
| `signal_state` | `str` | `read` | 简短状态 | 实时信号摘要（如 `"DUTY 75%"`、`"SPIKE"`） |
| `sram_bytes` | `u64` | `read` | `bytes` | 该引脚对应驱动/缓冲区占用的 SRAM |
| `file`, `line`, `source_code` | `str`, `u32`, `str` | `read` | `1-based` | 触发过压告警时高亮显示的源码定位 |

- **运行行为**：按 `pin_label` 原地替换或追加到 `session.pin_rows`，发射 `PinTelemetryUpdated`。当 `voltage_mv > board.spec().logic_voltage_mv` 时额外发射 `FaultDetected(.OverVoltage)` 并返回 `.Some(诊断文本)`。
- **返回值**：电压安全返回 `.None`，超压返回 `.Some(本地化多行诊断)`。

##### `MonitorSession.ingest_line(mut session, level, file, line, sram_used_bytes, flash_used_bytes, message) -> str needs { std.sys.Clock }`
- **能力依赖 (`needs`)**：`std.sys.Clock`（`now() / 1000000` 生成毫秒时间戳）。
- **运行行为**：通过 `board.make_memory()` 构造快照，写入 `session.logger`，发射 `SerialLineLogged`，返回含内存占比、字节增量与可选 `[高内存告警]` 标签的格式化单行日志。

##### `MonitorSession.check_staged_budget(mut session) -> Option<tinyblood.logger.LineDiagnostic>`
- **返回值**：未暂存或合规返回 `.None`；超限时优先检查 Flash 溢出，再检查 SRAM 溢出，返回 `.Some(LineDiagnostic)`。

##### `MonitorSession.trigger_upload(mut session, mode: UploadMode) -> str needs { Uploader, std.sys.Clock }`
- **能力依赖 (`needs`)**：`Uploader`、`std.sys.Clock`。
- **运行行为**：
  1. 先执行 `check_staged_budget()`，若超限则发射 `FaultDetected` + `UploadBlockedOverflow` 并直接中止（绝不调用 `Uploader`）。
  2. 调用 `Uploader.upload(firmware, board, port, mode, revision + 1)`。
  3. 成功时更新 `session.revision`，若 `!receipt.preserved_state` 自动清空 `logger` 并写入新版本完成日志。
  4. 失败时捕获 `MonitorError` 发射 `UploadFailed` 并返回错误说明而不崩溃。

##### `MonitorSession.handle_input(mut session, raw: str) -> MonitorStep needs { Uploader, std.sys.Clock }`
- **返回值**：`MonitorStep { output: str, should_exit: bool, event_count: u64 }`。
- **视图方法**：`banner(session) -> str`、`help_text(session) -> str`、`hardware_table(session) -> str`、`locale(session) -> Locale`。

##### 完整端到端会话示例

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

#### `BoardTarget`、`BoardSpec`、`Uploader`、`SerialPort`、`SimUploader`、`FailingUploader`、`parse_key`

- `BoardTarget.spec(board: BoardTarget) -> BoardSpec`：返回 `name`、`arch`、`sram_bytes`、`flash_bytes`、`logic_voltage_mv`、`max_current_ma`、`default_baud`。
- `BoardTarget.make_memory(board: BoardTarget, sram_used_bytes: u64, flash_used_bytes: u64) -> MemorySnapshot`：自动按目标板精确容量构造内存快照。
- `service Uploader`：`fn upload(firmware, board, port, mode, revision) -> UploadReceipt fails { MonitorError }`。
- `service SerialPort`：`fn read_line() -> Option<str> fails { MonitorError }` 与 `fn write_line(data: str) -> () fails { MonitorError }`。
- `layer SimUploader: Uploader`：确定性模拟烧录层（热重载 `85ms` 保留日志，热重启 `420ms` 重置日志）。
- `layer FailingUploader: Uploader`：始终返回 `MonitorError.PortUnavailable { port }`，用于故障路径单元测试。
- `parse_key(raw: str) -> MonitorKey`：`"r"` -> `.HotReload`，`"R"` -> `.HotRestart`，其余快捷键不区分大小写。

---

### 3.2 `tinyblood.logger`

- **`FirmwareLogger`**：`new(locale)`、`default()`、`set_threshold(mut, pct)`、`set_locale(mut, loc)`、`record(...) -> LogEntry`、`format_entry(...) -> str`、`memory_report(...) -> MemoryReport`、`format_report(...) -> str`、`clear(mut)`。
- **`MemorySnapshot` & `MemoryDelta`**（纯整数、防除零、防下溢饱和运算）：`new(...)`、`sram_percent()`、`flash_percent()`、`sram_free_bytes()`、`is_sram_high(pct)`、`diff_from(prev)`、`MemoryDelta.zero()`。
- **诊断与格式化**：`check_memory_budget(...)`（优先 Flash，再 SRAM；等于上限视为合法）、`check_pin_voltage(...)`、`format_line_diagnostic(locale, diag)`（6 行带 `^^^^` 指向符，按故障自动切换 V 与 B/KB/MB）、`render_hardware_table(...)`（内置 CJK 全角宽度对齐）、`format_voltage_v(mv)`、`format_size_human(bytes)`、`format_signed_bytes(delta)`。

---

### 3.3 `tinyblood.i18n`

- `Locale`：`.Zh`（默认中文）｜ `.En`（辅助英文），派生 `Copy, Eq, Show`
- `MessageKey`：全部 55 个强类型词条键，覆盖横幅、快捷键、上传生命周期、内存报告、硬件表格与故障诊断
- `default_locale() -> Locale`、`toggle_locale(locale) -> Locale`、`locale_code(locale) -> str`、`text(locale, key) -> str`

---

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

---

## 5. AI 智能体技能包（`skills/tinyblood`）

TinyBlood 在 [`skills/tinyblood/`](../skills/tinyblood/SKILL.md) 内置符合开放 `SKILL.md` 标准的单页中英双语技能包，适配 **OpenCode、Claude Code、Trae、Antigravity、Kiro、Hermes、Cursor、Codex、Windsurf、Cline、GitHub Copilot** 及所有 `.agents/skills/` 引擎：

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

各工具项目级/全局路径及 `opencode.json` 注册示例详见 [`skills/README.md`](../skills/README.md)。
