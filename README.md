<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="96" height="96" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  面向 <strong>Blood 编程语言</strong> 的嵌入式固件工具包、逐行内存分析日志与硬件工程师实时监控侧车
  <br />
  <sub>Embedded firmware package, per-line memory profiler &amp; live hardware monitor for the Blood programming language</sub>
</p>

<p align="center">
  <strong>简体中文</strong>
  &nbsp;·&nbsp;
  <a href="./README.en.md">English</a>
  &nbsp;·&nbsp;
  <a href="./docs/README.md">文档与在线沙盒</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest">GitHub Releases</a>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?label=release&color=dc2626" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/language-Blood-18181b" alt="Language Blood" />
  <img src="https://img.shields.io/badge/boards-20%20targets-059669" alt="20 Supported Boards" />
  <img src="https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-2563eb" alt="Cross Platform" />
</p>

---

## 为什么做 TinyBlood？

传统嵌入式开发与微控制器日志（例如 MicroPython 或普通串口输出）只面向软件调试打印纯文本，无法满足**焊接电路、排查供电和定位硬件异常的硬件工程师**需求，且每次改代码都要反复手动点击上传按钮。

**TinyBlood** 利用 Blood 语言的静态类型 `service` 能力与事件溯源架构，提供开箱即用的跨平台嵌入式开发包：

- **零额外工具链上手**：开发者只需安装 `blood` 与 `tinyblood` 包即可编写、模拟和测试固件，无需手动配置 LLVM 或重型 IDE。
- **逐行 SRAM / Flash 内存画像**：每条固件日志自动计算相对上一行的字节增量（`+384B` / `-16B`）、占比百分比、高内存告警与最高内存消耗代码行。
- **硬件工程师实时表格视图 (`t`)**：不再淹没在杂乱文本中，一屏查看引脚、PIO/外设、PID、实时电压、电流、信号状态、内存占用与精确源码行号。
- **烧录前硬件防护拦截**：自动校验目标开发板 SRAM / Flash 与逻辑耐压上限——例如试图将 **20 MB** 固件写入 **4 MB** ESP32，或 3.30V 引脚出现 **4.95V** 过压时，直接拦截烧录并高亮出错源码行。
- **实时热重载 (`r`) 与热重启 (`R`)**：在串口监视器中直接增量同步或全量重编烧录，支持中英文双语界面实时切换（默认中文，按 `l` 切英文）。

---

## 快速安装

### 1. 前置条件

确认本地已安装 Blood CLI：

```bash
blood --help
```

### 2. 在你的 Blood 项目中添加 TinyBlood

从 [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) 查看最新版本号并添加到项目：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

### 3. 本地克隆并验证

```bash
git clone https://github.com/ctkqiang/tinyblood.git
cd tinyblood
blood check
blood test
blood lint
```

---

## 编写你的第一段固件代码

Blood 无 `import` 语句，直接通过完整点路径调用 `tinyblood.*`，并通过 `provide` 注入真实硬件或内置模拟器层：

```blood
namespace my_firmware

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "esp32-controller",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )

        session.stage_image(
            41264,
            312400,
            "motor.blood",
            12,
            "pwm.write(GPIO2, 75)",
        )

        let alert = session.record_pin_telemetry(
            "GPIO2",
            "PIO0/SM0",
            101,
            "PWM",
            3280,
            18,
            "DUTY 75%",
            128,
            "motor.blood",
            19,
            "pwm.write(GPIO2, 75)",
        )
        if alert is .Some(msg) {
            std.sys.Stdio.write_out("${msg}\n")?
        }

        let log_line = session.ingest_line(
            .Info,
            "motor.blood",
            35,
            41264,
            312400,
            "PWM DUTY 75%",
        )

        std.sys.Stdio.write_out("${session.hardware_table()}\n${log_line}\n")?
    }
}
```

---

## 实时输出效果预览

### 硬件工程师实时遥测表格 (`t`)

```text
=== 硬件实时遥测表视图 [ESP8266 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置                            | 状态 |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | 正常 |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | 正常 |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | 正常 |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | 正常 |
```

### 逐行内存占用日志

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][内存 28672/81920B (35%) +28672B | 闪存 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][内存 29056/81920B (35%) +384B | 闪存 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### 烧录前 20MB 固件溢出拦截与源码定位

```text
[已拦截烧录：固件超出设备硬件内存上限]
!!! 致命错误：闪存容量溢出（设备无法承载该固件）
出错源码定位: camera-fw -> model_weights.blood:54
  54 | pub const WEIGHTS: [u8; 20971520] = load_blob()
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
实际占用 / 设备上限: 20.00 MB / 4.00 MB | 超出容量: +16.00 MB
警告：强行烧录将导致设备内存耗尽、无法正常运行甚至硬件异常，已阻止写入
```

---

## 事件溯源侧车架构

```mermaid
flowchart LR
    User["User Blood Firmware"] --> Session["MonitorSession (Event Sourced)"]
    Session --> Logger["FirmwareLogger (Per-Line RAM/Flash)"]
    Session --> Guard["Hardware Guard (Budget & Over-Voltage)"]
    Session --> Table["Hardware Table View (Voltage / PIO / PID)"]
    Session --> Uploader["Uploader & SerialPort Services"]
    Uploader --> Sim["SimUploader (blood test)"]
    Uploader --> Mcu["Arduino / ESP / Pico / STM32 Adapters"]
```

---

## 运行演示与在线沙盒演练场

### 1. 本地运行内置演示

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

| 快捷键 | 功能 |
|---|---|
| `r` | 热重载：增量同步固件并保留日志历史 |
| `R` (`Shift+R`) | 热重启：全量重编并重新烧录设备 |
| `t` | 打印硬件工程师实时表格视图 |
| `m` | 查看峰值内存与最高消耗代码行报告 |
| `l` | 实时切换中文（默认）/ English |
| `c` / `h` / `q` | 清屏 / 帮助 / 退出监视器 |

### 2. 启动静态文档与虚拟硬件沙盒 (`docs/`)

`docs/` 提供基于 React + TypeScript + shadcn/ui 的静态文档站点与可编辑 Blood 虚拟硬件沙盒（支持部署至 GitHub Pages / AWS S3）：

```bash
cd docs
npm install
npm run dev
```

---

## 支持的开发板（共 20 款，`monitor/board.blood`）

<details>
<summary>点击展开完整 20 款开发板硬件规格表</summary>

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

</details>

---

## 参与贡献与提交规范

1. 克隆仓库后先启用项目 Git Hooks：
   ```bash
   git config core.hooksPath .githooks
   ```
2. 代码规范：所有 `.blood` / `.ts` / `.tsx` 源码使用纯英文且**不包含代码注释**；用户界面与文档默认中文，英文为辅。
3. 提交规范：遵循带作用域的 Conventional Commits（例如 `feat(logger): ...` 或 `fix(monitor): ...`），并在空一行后附上完整详细段落说明变更目的与实现。提交时会交互式询问是否由 AI 辅助（输入 `y` 将自动附加 `[ai-assisted]` 前缀）。
