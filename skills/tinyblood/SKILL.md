---
name: tinyblood
description: >-
  Build, monitor, test, and verify embedded firmware and Material-style low-RAM
  screen UIs in the Blood programming language using the TinyBlood package across
  20 supported boards (Arduino, ESP32, ESP8266, Raspberry Pi Pico, STM32,
  Adafruit Feather, Teensy 4.1, ATtiny85) plus LILYGO and M5Stack displays.
  Use when writing Blood firmware, configuring BoardTarget specs, per-line
  SRAM/Flash memory logging, hardware engineer pin tables (voltage/PIO/PID/current),
  pre-flash overflow guards, over-voltage diagnostics, declarative tinyblood.ui
  screens with auto light/dark theming and screen dimming, custom Uploader/SerialPort/
  DisplayDriver layers, or deterministic unit tests.
  使用 Blood 语言与 TinyBlood 包开发、监控、测试与验证嵌入式固件及 Material 风格低内存屏幕
  UI（支持 Arduino、ESP32、ESP8266、Raspberry Pi Pico、STM32、Adafruit、Teensy、ATtiny85 共
  20 款开发板以及 LILYGO、M5Stack 带屏设备），涵盖逐行 SRAM/Flash 内存日志、硬件工程师电压/PIO/PID
  实时表视图、烧录前容量溢出拦截、过压诊断、自动浅深色与空闲调暗屏幕状态机及自定义硬件层。
compatibility: >-
  Requires the Blood CLI. Compatible with OpenCode, Trae, Antigravity,
  Kiro CLI, Hermes Agent, Cursor, Codex, Windsurf, Cline, GitHub Copilot,
  Goose, Amp, and other Agent Skills-compatible harnesses.
metadata:
  author: ctkqiang
  repository: https://github.com/ctkqiang/tinyblood
  package: github:ctkqiang/tinyblood
  languages: zh, en
  version: "1.0.0"
---

# TinyBlood Embedded Firmware Skill ｜ TinyBlood 嵌入式固件开发技能

> **Bilingual Single-Page Skill / 中英双语同页技能** — 中文为主，English 并列呈现。兼容 OpenCode、Trae、Antigravity、Kiro、Hermes、Cursor、Codex、Windsurf、Cline、GitHub Copilot 等所有遵循 Agent Skills (`SKILL.md`) 标准的 AI 编程引擎。

---

## 1. When to Activate ｜ 触发时机

**中文**：当用户要求以下任一任务时激活本技能：
- 使用 **Blood 语言** 为 Arduino、ESP32、ESP32-C3/S3/C6、ESP8266、Raspberry Pi Pico/W、STM32、Adafruit Feather、Teensy 4.1 或 ATtiny85 编写或重构嵌入式固件。
- 接入 `tinyblood` 包的串口监视器（`MonitorSession`）、逐行 SRAM/Flash 内存分析（`FirmwareLogger`）、硬件引脚遥测表（`record_pin_telemetry` / `hardware_table`）、烧录前容量溢出拦截（`stage_image` / `check_staged_budget`）或双语国际化（`tinyblood.i18n`）。
- 为带屏开发板（如 LILYGO T-Display-S3 / T-Deck、M5Stack Core2 / Cardputer / StickC、SSD1306 I2C OLED）使用 `tinyblood.ui` 声明 Material 风格界面（`Scaffold`、`AppBar`、`BottomNavigationBar`、`Card`、`Switch`、`Slider`、`LinearProgressIndicator`、`Dialog`、`SnackBar`），自动管理浅/深色切换与空闲背光调暗。
- 对接真实硬件工具链（如 `esptool`、`avrdude`、`probe-rs`、Arduino Core、ESP-IDF、`esp_lcd`、`LovyanGFX`）时，编写自定义 `service Uploader` / `SerialPort` / `DisplayDriver` / `InputDriver` / `AmbientLightSensor` 实现层。
- 为固件逻辑编写零硬件确定性单元测试（`SimUploader` / `FailingUploader`）。

**English**: Activate this skill whenever the user asks to:
- Write or refactor embedded firmware in **Blood** targeting any of the 20 supported boards (Arduino, ESP, Raspberry Pi Pico, STM32, Adafruit, Teensy 4.1, ATtiny85).
- Integrate `tinyblood` serial monitoring (`MonitorSession`), per-line SRAM/Flash profiling (`FirmwareLogger`), hardware engineer pin tables (`record_pin_telemetry` / `hardware_table`), pre-flash capacity guards (`stage_image`), over-voltage alerts, or bilingual localization (`tinyblood.i18n`).
- Build declarative Material-style low-RAM screen UIs (`tinyblood.ui`: `Scaffold`, `AppBar`, `BottomNavigationBar`, `Card`, `Switch`, `Slider`, `LinearProgressIndicator`, `Dialog`, `SnackBar`) for screen boards such as LILYGO T-Display-S3, M5Stack Cardputer/Core2, or SSD1306 OLED with automatic light/dark theming and idle PWM dimming.
- Implement custom `service Uploader`, `SerialPort`, `DisplayDriver`, `InputDriver`, or `AmbientLightSensor` layers to integrate real hardware flashers or C/C++ display SDKs (`esp_lcd`, `LovyanGFX`).
- Add deterministic hardware-free unit tests in `test/` using `SimUploader` and `FailingUploader`.

---

## 2. Package Setup ｜ 包安装与初始化

**中文**：仅需 Blood CLI（无需手动配置 LLVM 或重型 IDE）。在项目中添加最新 Release 依赖并锁定版本：

**English**: Only the Blood CLI is required (no manual LLVM or heavy IDE setup). Add the latest release and lock dependencies:

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

查询 Blood 语言规范与标准库签名 / Inspect Blood syntax and stdlib signatures anytime:

```bash
blood guide
blood guide std
blood guide list
```

---

## 3. Blood Language Laws for TinyBlood ｜ 必须遵守的 Blood 语言铁律

| Rule / 规则 | 中文说明 | English Rule |
|---|---|---|
| **No `import`** | Blood 没有 `import` 语句，一律使用命名空间点路径（如 `tinyblood.monitor.MonitorSession.new(...)`）。 | Never write `import` statements; reference symbols directly via dotted namespace paths. |
| **No `self`** | `self` 是保留关键字，方法接收者必须显式命名（如 `session: MonitorSession`、`mut logger: FirmwareLogger`）。 | `self` is reserved; name method receivers explicitly (e.g. `session: MonitorSession`). |
| **Read-Borrow Default** | 参数默认只读借用；存入拥有所有权的结构体字段时必须 `.clone()` 或使用 `move`。 | Parameters default to read-borrows; call `.clone()` or pass `move` when storing into owned structs. |
| **Service / Layer DI** | 不存在 `dyn` trait 对象；通过 `service` / `layer` / `provide { ... }` 注入硬件或模拟实现。 | No `dyn` trait objects; inject hardware or test backends via `service`, `layer`, and `provide { ... }`. |
| **Test Placement** | 任何文件名含 `test` 或 `tests` 的文件必须放在 `test/` 目录内。 | Any file whose name contains `test` or `tests` must reside inside `test/`. |
| **Clean Source** | 所有 `.blood` 源码严格使用英文标识符与零注释，用户可见文本走 `tinyblood.i18n`（默认中文 `.Zh`，辅助英文 `.En`）。 | Keep `.blood` source code strictly in English with zero code comments; route user-facing text through `tinyblood.i18n` (`.Zh` default, `.En` secondary). |
| **Thin C/FFI Seam** | 保持主机可验证的固件核心与极薄的 C/FFI 硬件边界，严格遵守零膨胀、零遥测与 MITNC-1.1 协议约束。 | Maintain the host-verified firmware core and a thin C/FFI hardware seam; enforce zero-bloat, zero-telemetry, and MITNC-1.1 license compliance. |
| **Flash/RAM & ISR Safety** | 严格尊重目标板 Flash/RAM 上限，禁止在中断处理函数（ISR）中执行阻塞操作，所有 FFI 与能力声明必须经过显式审查。 | Strictly respect target Flash and RAM limits, forbid blocking operations inside interrupt handlers (ISRs), and keep all FFI/capability calls explicitly verified. |

---

## 4. Standard Firmware Workflow ｜ 标准嵌入式固件开发流程

按以下 6 个步骤构建任何 TinyBlood 固件 / Follow these 6 steps for every firmware project:

### Step 1: Pick the Board Profile ｜ 选择开发板硬件规格

查阅完整 20 款开发板参数表：`references/boards.md`（同步自 `monitor/board.blood`）。
Check all 20 built-in board profiles in `references/boards.md` (synced with `monitor/board.blood`).

```blood
let board = tinyblood.monitor.BoardTarget.Esp32C3
let spec = board.spec()
```

### Step 2: Initialize Session & Stage Footprint ｜ 初始化会话并登记固件体积

**中文**：创建 `MonitorSession` 后务必先调用 `stage_image(...)`，让烧录前守卫在写入硬件之前拦截超出 Flash 或 SRAM 上限的固件（例如 20 MB 固件写入 4 MB ESP32）。

**English**: Always call `stage_image(...)` after creating `MonitorSession` so the pre-flash guard blocks any Flash or SRAM overflow before touching hardware.

```blood
let session = tinyblood.monitor.MonitorSession.new(
    "my-node",
    .Esp32C3,
    "/dev/cu.usbmodem101",
)
session.stage_image(41264, 312400, "motor.blood", 27, "pwm.write(GPIO2, 75)")
```

### Step 3: Record Hardware Pin Telemetry ｜ 上报引脚遥测与过压防护

**中文**：对每个物理引脚调用 `record_pin_telemetry(...)` 上报 PIO/外设、PID、模式、毫伏电压、毫安电流、信号状态与源码行号。电压超过板卡逻辑耐压上限（如 3.3V 板的 `3300 mV`）时返回带 `^^^^` 定位的诊断字符串，否则返回 `.None`；并可通过 `session.hardware_table()` 渲染 10 列硬件工程师表格。

**English**: Call `record_pin_telemetry(...)` per physical pin with PIO channel, PID, mode, millivolts, milliamperes, signal state, and exact source line. A voltage above the board logic limit (for example `3300 mV` on a 3.3V board) returns a caret diagnostic; a safe reading returns `.None`, and the row is still shown by `session.hardware_table()`.

```blood
let alert = session.record_pin_telemetry(
    "GPIO4",
    "ADC1/CH4",
    102,
    "ADC",
    5000,
    2,
    "RAW 2048",
    64,
    "sensor.blood",
    14,
    "adc.sample(GPIO4)",
)
```

### Step 4: Emit Per-Line Memory Logs ｜ 输出逐行内存增量日志

**中文**：调用 `session.ingest_line(...)` 自动记录毫秒时间戳、SRAM/Flash 占比与相对上一行的有符号字节增量；达到阈值（默认 80%，可用 `session.logger.set_threshold(...)` 修改）自动追加高内存告警。

**English**: Use `session.ingest_line(...)` to record millisecond timestamps, SRAM/Flash percentages, signed byte deltas against the previous line, and automatic high-memory alerts (default 80%, configurable via `session.logger.set_threshold(...)`).

```blood
let line = session.ingest_line(.Info, "sensor.blood", 18, 41264, 312400, "ADC 1.65V")
let report = session.logger.format_report()
```

### Step 5: Wire Interactive Keys or Custom Uploader ｜ 接入交互监视器或自定义烧录层

**中文**：通过 `session.handle_input(cmd)` 统一处理 `r`（热重载）、`R`（热重启）、`t`（硬件表）、`m`（内存汇总）、`l`（中英切换）、`c`（清屏）、`h` / `?`（帮助）、`q`（退出），除 `r` 与 `R` 外不区分大小写。对接真实烧录器时，实现 `tinyblood.monitor.Uploader` 层并在 `provide` 中替换 `SimUploader`。

**English**: Route terminal input to `session.handle_input(cmd)` for `r` (hot reload), `R` (hot restart), `t` (hardware table), `m` (memory summary), `l` (locale toggle), `c` (clear), `h` / `?` (help), and `q` (quit); all except `r` and `R` are case-insensitive. To connect real hardware flashers, implement a custom `layer` for `tinyblood.monitor.Uploader` and pass it in `provide`.

```blood
pub layer CustomUploader: tinyblood.monitor.Uploader {
    fn upload(
        _firmware: str,
        board: tinyblood.monitor.BoardTarget,
        port: str,
        mode: tinyblood.monitor.UploadMode,
        revision: u64,
    ) -> tinyblood.monitor.UploadReceipt fails { tinyblood.monitor.MonitorError } {
        if port.is_empty() {
            fail tinyblood.monitor.MonitorError.PortUnavailable { port: port.clone() }
        }
        let s = board.spec()
        let preserved = match mode {
            .HotReload => true,
            .HotRestart => false,
        }
        tinyblood.monitor.UploadReceipt {
            mode,
            revision,
            duration_ms: 150,
            sram_used_bytes: s.sram_bytes / 8,
            flash_used_bytes: s.flash_bytes / 10,
            preserved_state: preserved,
        }
    }
}
```

### Step 6: Build Material-Style Low-RAM Screen UI (`tinyblood.ui`) ｜ 构建 Material 风格嵌入式屏幕 UI

**中文**：针对 LILYGO、M5Stack 或 SSD1306 OLED 等带屏设备，直接用 `tinyblood.ui` 声明原生 Blood 结构体组件（零外部 GUI 框架膨胀、采用 16 行条带缓冲节省 >90% SRAM）：
- **参数铁律**：独立开关用 `bool`（`visible`、`enabled`、`center_title`、`auto_dim`、`outlined`、`checked`）；带数据的可选槽位或主题继承色用 `Option<T>`（`app_bar`、`bottom_nav`、`bg_color: .None`）；互斥模式用 `enum`（`ThemeMode.Auto/Light/Dark`、`DimStage`、`AnimationCurve`）。
- **状态自动托管**：`UiRuntime.step(scaffold, now_ms, hour_24)` 自动完成输入轮询、背光唤醒、环境光回差浅/深色解析、整数定点缓动调暗与脏帧跳过。
- **烧录前内存检查**：务必调用 `tinyblood.ui.check_ui_memory_budget(...)` 将条带缓冲 + `DrawList` + 节点内存纳入板卡 SRAM 上限校验。

**English**: For screen boards (LILYGO T-Display-S3, M5Stack Cardputer/Core2, SSD1306 OLED), declare native Blood structs in `tinyblood.ui` (built from scratch, 16-line strip rendering saves >90% SRAM):
- **Parameter convention**: `bool` for independent toggles (`visible`, `enabled`, `center_title`, `auto_dim`, `outlined`, `checked`); `Option<T>` for optional slots and theme-inherited overrides (`app_bar`, `bottom_nav`, `bg_color: .None`); `enum` for mutually exclusive modes (`ThemeMode`, `DimStage`, `AnimationCurve`).
- **Managed states**: `UiRuntime.step(scaffold, now_ms, hour_24)` automatically handles input wake, lux-hysteresis / RTC auto light-dark switching, integer fixed-point PWM dimming, and dirty-frame skipping.
- **Pre-flash SRAM guard**: Always call `tinyblood.ui.check_ui_memory_budget(...)` so strip buffers and `DrawList` memory stay inside the board SRAM limit.

```blood
provide {
    tinyblood.ui.SimLilygoDisplayDriver,
    tinyblood.ui.SimInputDriver,
    tinyblood.ui.SimDarkAmbientSensor,
} {
    let rt = tinyblood.ui.UiRuntime.new(.Auto, true, 1000)
    let sc = tinyblood.ui.Scaffold {
        app_bar: .Some(tinyblood.ui.AppBar.new("TinyBlood S3 HUD")),
        body: [
            tinyblood.ui.UiNode.SwitchNode(tinyblood.ui.Switch {
                label: "WiFi Telemetry",
                checked: true,
                enabled: true,
                active_color: .None,
                action_id: 1,
                animate_ms: 120,
            }),
        ],
        bottom_nav: .None,
        fab: .None,
        dialog: .None,
        snack_bar: .None,
        safe_area: true,
    }
    let frame = rt.step(sc, 1000, .Some(21))
}
```

### Step 7: Write Deterministic Tests & Verify ｜ 编写单元测试并验证

**中文**：将测试放在 `test/` 目录，使用 `SimUploader`、`FailingUploader` 与 `SimDisplayDriver` 覆盖正常热更新、串口断开错误、Flash/SRAM 溢出拦截、过压告警与屏幕主题/调光状态机，修改后必须依次执行：

**English**: Place tests inside `test/`, cover success, port failures, overflow blocks, over-voltage alerts, and UI theme/dimmer/layout guards using `SimUploader`, `FailingUploader`, and `SimDisplayDriver`, then always run:

```bash
blood check --all-errors
blood test
blood lint
```

---

## 5. On-Demand References ｜ 按需加载参考文档

在编写或排查具体接口与板卡参数时读取下列参考文档 / Read these bundled references when exact signatures or hardware limits are needed:

- **`references/api-reference.md`** — `tinyblood.monitor`、`tinyblood.logger`、`tinyblood.ui`、`tinyblood.i18n` 全部公开类型、函数签名、参数说明、返回值、`needs` 与 `fails`（中英双语同页）。
  Complete bilingual API specification for `tinyblood.monitor`, `tinyblood.logger`, `tinyblood.ui`, and `tinyblood.i18n` (signatures, parameters, return values, `needs`, `fails`).
- **`references/boards.md`** — `monitor/board.blood` 全部 20 款开发板的架构、SRAM、Flash、逻辑耐压、单脚电流与默认波特率（中英双语同页）。
  Complete bilingual table of all 20 built-in `BoardTarget` hardware profiles.
