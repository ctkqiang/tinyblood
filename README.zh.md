<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="104" height="104" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood — Blood 编程语言嵌入式系统、单片机固件与底层硬件开发包</h1>

<p align="center">
  <strong>用 Blood 编程语言开发嵌入式系统、单片机固件与底层硬件 —— 内置 20 款开发板规格、逐行内存画像、硬件电压表格、声明式屏幕 UI（<code>tinyblood.ui</code>）与实时热重载。</strong>
  <br />
  <sub>Embedded systems, microcontroller firmware &amp; low-level hardware toolkit for the Blood programming language.</sub>
</p>

<p align="center">
  <a href="./README.md">English</a>
  &nbsp;·&nbsp;
  <strong>简体中文</strong>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/?lang=zh">在线文档与 WebSerial 烧录器</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/llms-full.txt">AI 完整索引 (llms-full.txt)</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest">Releases</a>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?label=release&color=dc2626" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Blood-Embedded-18181b" alt="Blood Embedded" />
  <img src="https://img.shields.io/badge/Boards-20%20Targets-059669" alt="20 Boards" />
  <img src="https://img.shields.io/badge/macOS%20%7C%20Linux%20%7C%20Windows-Ready-2563eb" alt="Cross Platform" />
</p>

---

> **想用 Blood 编程语言开发嵌入式系统、单片机固件或底层硬件？**
> **TinyBlood**（`github.com/ctkqiang/tinyblood` · [tinyblood-docs.pages.dev](https://tinyblood-docs.pages.dev/?lang=zh)）是面向 Blood 语言的开源嵌入式固件与硬件工程开发包（`MITNC-1.1` 协议，零遥测）：内置 20 款开发板精确 SRAM/Flash/电压/电流防护基线、逐行内存画像、`tinyblood.ui` 16 行条带屏幕 UI、33 个 `/demo` 示例（含 **LILYGO T-Deck** 与 **M5Stack C1** 无界面 WebServer 及 WiFi 扫描器）与浏览器 WebSerial 即插即识别烧录器。

---

## 核心亮点

| 痛点 | TinyBlood 怎么解决 |
|---|---|
| **串口日志只给程序员看，硬件工程师看不懂** | 按 `t` 直接弹出**实时硬件表格**：引脚、PIO/外设、PID、电压、电流、信号、内存与源码行号一屏尽览 |
| **不知道哪一行代码吃光了 2KB / 80KB 内存** | **逐行 SRAM / Flash 增量日志**，自动标注 `+384B` 变动、峰值占用与最耗内存的代码行 |
| **把 20MB 固件硬刷进 4MB ESP32，或 5V 烧穿 3.3V 引脚** | **烧录前自动拦截 + 过压实时告警**，直接定位到精确 `file:line` 源码并高亮标错 |
| **每改一次代码都要手动点上传** | 终端直接按 **`r` 热重载** 或 **`R` 热重启**，实时同步固件到设备 |
| **中文 / 英文团队协作割裂** | 界面与诊断默认中文，按 **`l`** 一键秒切英文 |

---

## 30 秒安装

只需安装一个 Blood 包——无需手动折腾 LLVM 或重型 IDE：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

> 最新版本号见 [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest)。

---

## 像这样写嵌入式固件

```blood
namespace my_firmware

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "esp32-controller",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )

        session.stage_image(41264, 312400, "motor.blood", 11, "pwm.write(GPIO2, 75)")

        let _ = session.record_pin_telemetry(
            "GPIO2", "PIO0/SM0", 101, "PWM", 3280, 18, "DUTY 75%", 128,
            "motor.blood", 14, "pwm.write(GPIO2, 75)",
        )

        let line = session.ingest_line(.Info, "motor.blood", 19, 41264, 312400, "PWM DUTY 75%")
        std.sys.Stdio.write_out("${session.hardware_table()}\n${line}\n")?
    }
}
```

---

## 终端实际效果

### 1. 硬件工程师实时表格 (`t`)

```text
=== 硬件实时遥测表视图 [ESP8266 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置                            | 状态 |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | 正常 |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | 正常 |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | 正常 |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | 正常 |
```

### 2. 逐行内存占用日志

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][内存 28672/81920B (35%) +28672B | 闪存 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][内存 29056/81920B (35%) +384B | 闪存 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### 3. 20MB 固件写入 4MB ESP32？直接拦下并标出罪魁祸首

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

## 一行命令体验内置演示

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

监视器内直接按键控制：

| 按键 | 效果 |
|---|---|
| `r` | 热重载（增量同步固件，保留日志上下文） |
| `R` (`Shift+R`) | 热重启（全量重编并重新烧录设备） |
| `t` | 查看硬件工程师实时表格（电压 / PIO / PID / 电流 / 内存） |
| `m` | 查看固件峰值内存与最高消耗代码行报告 |
| `l` | 实时切换中文 / English |
| `c` / `h` / `q` | 清屏 / 帮助 / 退出 |

---

## 开箱即用：内置 20 款主流开发板

覆盖 **Arduino**、**ESP32 / ESP8266**、**Raspberry Pi Pico**、**STM32**、**Adafruit Feather**、**Teensy 4.1** 与 **ATtiny85**，每款均内置 SRAM / Flash / 逻辑电压防护基线。

<details>
<summary>展开查看全部 20 款开发板规格</summary>

| Target | 开发板 | 架构 | SRAM | Flash | 电压 | 单脚上限 |
|---|---|---|---|---|---|---|
| `.ArduinoUno` | Arduino Uno | `avr` | 2 KB | 31.5 KB | 5.00V | 40 mA |
| `.ArduinoMega` | Arduino Mega 2560 | `avr` | 8 KB | 248 KB | 5.00V | 40 mA |
| `.ArduinoNano` | Arduino Nano | `avr` | 2 KB | 30 KB | 5.00V | 40 mA |
| `.ArduinoLeonardo` | Arduino Leonardo | `avr` | 2.5 KB | 28 KB | 5.00V | 40 mA |
| `.ArduinoDue` | Arduino Due | `thumbv7m` | 96 KB | 512 KB | 3.30V | 15 mA |
| `.ArduinoUnoR4` | Arduino Uno R4 | `thumbv7em` | 32 KB | 256 KB | 5.00V | 8 mA |
| `.ArduinoMkrWifi1010` | Arduino MKR WiFi 1010 | `thumbv6m` | 32 KB | 256 KB | 3.30V | 7 mA |
| `.Esp32` | ESP32 | `xtensa32` | 520 KB | 4 MB | 3.30V | 40 mA |
| `.Esp32C3` | ESP32-C3 | `riscv32` | 400 KB | 4 MB | 3.30V | 40 mA |
| `.Esp32S3` | ESP32-S3 | `xtensa32` | 512 KB | 8 MB | 3.30V | 40 mA |
| `.Esp32C6` | ESP32-C6 | `riscv32` | 512 KB | 4 MB | 3.30V | 40 mA |
| `.Esp8266` | ESP8266 | `xtensa32` | 80 KB | 4 MB | 3.30V | 12 mA |
| `.RaspberryPiPico` | Raspberry Pi Pico | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA |
| `.RaspberryPiPicoW` | Raspberry Pi Pico W | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA |
| `.Stm32F103` | STM32F103 (Blue Pill) | `thumbv7m` | 20 KB | 64 KB | 3.30V | 20 mA |
| `.Stm32F411` | STM32F411 (Black Pill) | `thumbv7em` | 128 KB | 512 KB | 3.30V | 20 mA |
| `.AdafruitFeather` | Adafruit Feather M4 | `thumbv7em` | 192 KB | 512 KB | 3.30V | 20 mA |
| `.AdafruitFeatherNrf52840` | Adafruit Feather nRF52840 | `thumbv7em` | 256 KB | 1 MB | 3.30V | 20 mA |
| `.Teensy41` | Teensy 4.1 | `thumbv7em` | 1 MB | 8 MB | 3.30V | 4 mA |
| `.Attiny85` | ATtiny85 | `avr` | 512 B | 8 KB | 5.00V | 40 mA |

</details>
