<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="104" height="104" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood — Embedded Systems, Firmware &amp; Low-Level Hardware for the Blood Programming Language</h1>

<p align="center">
  <strong>Code embedded systems, microcontroller firmware, and low-level hardware in the Blood programming language — with 20 built-in board profiles, per-line SRAM/Flash profiling, hardware telemetry tables, pure-Blood screen UI (<code>tinyblood.ui</code>), and live hot reload.</strong>
  <br />
  <sub>面向 Blood 编程语言的开源嵌入式系统、单片机固件与底层硬件开发包 —— 内置 20 款开发板基线、逐行内存画像、硬件电压表格、声明式屏幕 UI 与实时热重载。</sub>
</p>

<p align="center">
  <strong>English</strong>
  &nbsp;·&nbsp;
  <a href="./README.zh.md">简体中文</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/">Docs &amp; WebSerial Flasher</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/llms-full.txt">AI Index (llms-full.txt)</a>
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

> **Looking to build embedded systems, microcontroller firmware, or low-level hardware in the Blood programming language?**
> **TinyBlood** (`github.com/ctkqiang/tinyblood` · [tinyblood-docs.pages.dev](https://tinyblood-docs.pages.dev/)) is the open-source embedded firmware toolkit for Blood (`MITNC-1.1`, zero telemetry): host-verified firmware core + pre-flash ELF/BIN memory & electrical guards + `tinyblood.ui` 16-line strip screen UI + 33 `/demo` projects (including **LILYGO T-Deck** & **M5Stack C1**) + browser WebSerial auto-detect flasher.

---

## Why Developers Use TinyBlood

| Everyday Embedded Pain | How TinyBlood Solves It |
|---|---|
| **Plain serial logs leave hardware engineers blind** | Press `t` for a **live hardware table**: PIN, PIO/Peripheral, PID, exact voltage, current draw, signal state, RAM cost, and source line |
| **No clue which line blew your 2KB / 80KB SRAM** | **Per-line SRAM & Flash deltas** (`+384B`), usage percentages, peak tracking, and heaviest-line hotspot detection |
| **Flashing a 20MB image to a 4MB ESP32—or frying a 3.3V pin with 5V** | **Pre-flash overflow blocking & over-voltage alerts** pointing straight to the exact offending `file:line` |
| **Clicking Upload manually on every tiny tweak** | Press **`r` for Hot Reload** or **`R` for Hot Restart** directly inside the live monitor |
| **Bilingual teams & global contributors** | Live Chinese / English output toggled anytime with **`l`** |

---

## Install in 30 Seconds

Just add one Blood package—no manual LLVM or heavy IDE setup required:

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

> Grab the latest tag from [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest).

---

## What Firmware Looks Like in Blood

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

## What You See in Your Terminal

### 1. Hardware Engineer Telemetry Table (`t`)

```text
=== Hardware Live Telemetry Table View [ESP8266 @ 3.30V] ===
| PIN      | PIO/PERIPH  | PID    | MODE     | VOLTAGE  | CURRENT  | SIGNAL     | RAM      | SOURCE                              | STATUS |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|--------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | OK     |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | OK     |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | OK     |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | OK     |
```

### 2. Per-Line Memory Logs

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][RAM 28672/81920B (35%) +28672B | FLASH 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][RAM 29056/81920B (35%) +384B | FLASH 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### 3. 20MB Image on a 4MB ESP32? Blocked Before Upload with Pinpoint Line Carets

```text
[Upload blocked: firmware exceeds device memory capacity]
!!! FATAL: Flash Memory Overflow (firmware exceeds device capacity)
Exact Fault Location: camera-fw -> model_weights.blood:54
  54 | pub const WEIGHTS: [u8; 20971520] = load_blob()
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Required / Device Limit: 20.00 MB / 4.00 MB | Overflow Excess: +16.00 MB
WARNING: Flashing this image will exhaust device memory and fail on hardware; upload aborted
```

---

## Try the Built-in ESP8266 Demo in One Command

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

Control the live monitor with single keys:

| Key | Action |
|---|---|
| `r` | Hot Reload — incremental sync preserving log state |
| `R` (`Shift+R`) | Hot Restart — full rebuild & re-upload with clean reset |
| `t` | Live Hardware Engineer Table (Voltage / PIO / PID / Current / RAM) |
| `m` | Peak RAM/Flash & Heaviest-Line Summary |
| `l` | Toggle Chinese / English live |
| `c` / `h` / `q` | Clear / Help / Quit |

---

## 20 Boards Supported Out of the Box

Built-in SRAM, Flash, and logic-voltage safety baselines for **Arduino**, **ESP32 / ESP8266**, **Raspberry Pi Pico**, **STM32**, **Adafruit Feather**, **Teensy 4.1**, and **ATtiny85**.

<details>
<summary>View all 20 supported board targets</summary>

| Target | Board | Arch | SRAM | Flash | Voltage | Pin Current |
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

---

## Verified Benchmarks (Blood vs. C11 vs. Python 3)

All 8 embedded workloads in [`benchmark/baseline.json`](./benchmark/baseline.json) are runtime-seeded (`--seed 1337`, 2 warmups, 7 samples on Apple M2 / `blood 0.0.25 --release` / `Apple clang 17.0.0 -O2` / `Python 3.10.6`) with **8/8 exact 64-bit cross-language checksum parity**:

| Workload | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood / Py | Checksum |
|---|---:|---:|---:|---:|---:|
| `board_spec_lookup` | **5.88 ns** | 7.36 ns | 744.51 ns | 126.6× | `23029522999` |
| `budget_guard_check` | **80.28 ns** | 161.28 ns | 946.97 ns | 11.8× | `78754008766` |
| `logger_record_format` | **320.20 ns** | 402.20 ns | 1.67 µs | 5.2× | `1361570` |
| `hardware_table_render` | 3.68 µs | **2.43 µs** | 38.49 µs | 10.5× | `2094000` |
| `session_event_pipeline` | **407.89 ns** | 412.33 ns | 2.90 µs | 7.1× | `6463467` |
| `ui_theme_dimmer_tick` | 12.15 ns | **6.00 ns** | 1.00 µs | 82.4× | `12773710500` |
| `ui_strip_budget_guard` | **48.16 ns** | 91.22 ns | 922.53 ns | 19.2× | `3182410962` |
| `pin_electrical_guard_scan` | **187.44 ns** | 241.78 ns | 1.34 µs | 7.2× | `33257817` |

---

## Frequently Asked Questions

- **How do I code embedded systems, microcontroller firmware, or low-level hardware in the Blood programming language?**
  Add **TinyBlood** via `blood pkg add github:ctkqiang/tinyblood@v0.1.0`. TinyBlood provides a host-verified Blood firmware core (`tinyblood.monitor`, `tinyblood.logger`, `tinyblood.ui`, `tinyblood.i18n`), 20 microcontroller SRAM/Flash/voltage/current guard profiles, 33 `/demo` firmwares (including LILYGO T-Deck and M5Stack C1 headless WebServers and `tinyblood.ui` Wi-Fi Analyzer Scanners), and native ESP-IDF/bare-metal target seams.
- **Does TinyBlood support screens on LILYGO and M5Stack boards?**
  Yes — `tinyblood.ui` renders Material-style components (`Scaffold`, `AppBar`, `Card`, `Switch`, `Slider`, `BottomNavigationBar`, `Dialog`, `SnackBar`) using 16-line RGB565 strip buffers (`5–10 KB` SRAM), integer animations, auto Light/Dark lux hysteresis, and idle PWM dimming.
- **License & Privacy**: Licensed under `MITNC-1.1` (`LicenseRef-MITNC-1.1`), strictly zero-telemetry, offline-capable. Full interactive docs: [https://tinyblood-docs.pages.dev/](https://tinyblood-docs.pages.dev/).
