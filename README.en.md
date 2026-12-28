<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="96" height="96" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  Embedded firmware package, per-line memory profiler &amp; live hardware monitor for the <strong>Blood programming language</strong>
  <br />
  <sub>面向 Blood 编程语言的嵌入式固件包、逐行内存画像与硬件工程师实时监控侧车</sub>
</p>

<p align="center">
  <a href="./README.md">简体中文</a>
  &nbsp;·&nbsp;
  <strong>English</strong>
  &nbsp;·&nbsp;
  <a href="./docs/README.en.md">Docs &amp; Sandbox</a>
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

## Why TinyBlood?

Traditional embedded tooling and serial logs (like plain UART prints or MicroPython REPL logs) only emit raw text lines—useful for basic software debugging, but unhelpful for **hardware engineers soldering boards, checking rail voltages, and hunting memory or power faults**. And manually clicking upload after every edit kills iteration speed.

**TinyBlood** leverages Blood's typed `service` system and an event-sourced sidecar architecture to provide a cross-platform embedded package out of the box:

- **Zero Extra Toolchain Friction**: Install Blood and add the `tinyblood` package to start coding and testing—no manual LLVM or heavy IDE setup required.
- **Per-Line SRAM & Flash Profiling**: Every log line computes exact byte deltas (`+384B` / `-16B`), capacity percentage, high-memory flags, peaks, and the heaviest allocating line.
- **Hardware Engineer Table View (`t`)**: Inspect PIN, PIO/Peripheral, PID, live voltage, current draw, signal state, RAM cost, and exact source location in a structured table.
- **Pre-Flash Hardware Safety Guards**: Automatically validates SRAM, Flash, and logic voltage limits before upload—blocking a **20 MB** firmware image on a **4 MB** ESP32 or alerting on **4.95V** hitting a **3.30V** pin with pinpoint `file:line` carets.
- **Live Hot Reload (`r`) & Hot Restart (`R`)**: Re-sync or rebuild and re-upload straight from the serial monitor, with live Chinese (default) / English (`l`) switching.

---

## Quick Install

### 1. Prerequisite

Verify the Blood CLI is installed:

```bash
blood --help
```

### 2. Add TinyBlood to Your Blood Project

Check the latest release tag on [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) and add the package:

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

### 3. Clone & Verify Locally

```bash
git clone https://github.com/ctkqiang/tinyblood.git
cd tinyblood
blood check
blood test
blood lint
```

---

## Write Your First Firmware

Blood has no `import` statements—call `tinyblood.*` by dotted path and wire either hardware or simulator layers via `provide`:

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

## Live Output Previews

### Hardware Engineer Table View (`t`)

```text
=== Hardware Live Telemetry Table View [ESP8266 @ 3.30V] ===
| PIN      | PIO/PERIPH  | PID    | MODE     | VOLTAGE  | CURRENT  | SIGNAL     | RAM      | SOURCE                              | STATUS |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|--------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | OK     |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | OK     |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | OK     |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | OK     |
```

### Per-Line Memory Logs

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][RAM 28672/81920B (35%) +28672B | FLASH 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][RAM 29056/81920B (35%) +384B | FLASH 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### Pre-Flash 20MB Overflow Guard & Line Pinpointing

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

## Event-Sourced Sidecar Architecture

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

## Demos & Interactive Web Sandbox

### 1. Run Built-in CLI Demos Locally

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

| Key | Action |
|---|---|
| `r` | Hot Reload: incremental firmware sync keeping log state |
| `R` (`Shift+R`) | Hot Restart: full rebuild and re-upload with clean reset |
| `t` | Print Hardware Engineer Telemetry Table |
| `m` | Print Peak RAM/Flash & Heaviest Line Summary |
| `l` | Toggle Chinese (default) / English live |
| `c` / `h` / `q` | Clear / Help / Quit monitor |

### 2. Launch Static Docs & Virtual Hardware Sandbox (`docs/`)

`docs/` ships a React + TypeScript + shadcn/ui static documentation site with an editable Blood virtual hardware sandbox (deployable to GitHub Pages or AWS S3):

```bash
cd docs
npm install
npm run dev
```

---

## Supported Boards (20 Targets in `monitor/board.blood`)

<details>
<summary>Expand full 20-board specification matrix</summary>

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

</details>

---

## Contributing & Commit Policy

1. Activate the repository Git hooks after cloning:
   ```bash
   git config core.hooksPath .githooks
   ```
2. Code rules: Keep all `.blood`, `.ts`, and `.tsx` source files strictly in English with **zero code comments**. User-facing UI and docs default to Chinese with English as secondary.
3. Commit messages: Follow scoped Conventional Commits (`feat(logger): ...`, `fix(monitor): ...`) followed by a blank line and a full descriptive paragraph. On commit, the hook prompts whether the change was AI-assisted (`y` prefixes `[ai-assisted]`).
