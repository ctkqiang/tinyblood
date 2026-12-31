<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="108" height="108" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  <strong>Embedded Systems, Direct-USB Native Flasher &amp; Electrical-Grade Hardware Toolkit for the Blood Programming Language</strong>
  <br />
  <sub>Write firmware in Blood, verify SRAM/Flash/voltage limits before a single byte hits silicon, flash directly over USB without Arduino IDE / esptool / PlatformIO, and inspect live hardware telemetry.</sub>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitHub-ctkqiang%2Ftinyblood-181717?style=for-the-badge&logo=github" alt="GitHub Repository" /></a>
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitLab-ctkqiang%2Ftinyblood-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab Mirror" /></a>
  <a href="https://tinyblood-docs.pages.dev/"><img src="https://img.shields.io/badge/Live%20Docs-%26%20WebSerial%20Flasher-dc2626?style=for-the-badge" alt="Live Docs and WebSerial Flasher" /></a>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?label=release&color=dc2626" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Boards-20%20MCUs-059669" alt="20 MCUs" />
  <img src="https://img.shields.io/badge/Demos-33%20Firmwares-0284c7" alt="33 Firmwares" />
  <img src="https://img.shields.io/badge/Benchmarks-8%2F8%20Checksum%20Verified-7c3aed" alt="8/8 Checksum Verified" />
  <img src="https://img.shields.io/badge/License-MITNC--1.1-dc2626" alt="MITNC-1.1" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-18181b" alt="Zero Telemetry" />
</p>

<p align="center">
  <strong>English</strong>
  &nbsp;·&nbsp;
  <a href="./README.zh.md">简体中文</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood">GitHub</a>
  &nbsp;·&nbsp;
  <a href="https://gitlab.com/ctkqiang/tinyblood">GitLab</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/">Docs &amp; WebSerial</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest">Releases</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/llms-full.txt">AI Index</a>
</p>

---

## Verified on Real Silicon — Not Vaporware

<p align="center">
  <img src="./docs/public/images/m5stickc-plus-live-demo.jpg" width="760" alt="Real M5StickC Plus 1.1 hardware running TinyBlood 240x135 ST7789V2 WiFi Analyzer UI" />
</p>

> **Real bench photo above:** An **M5StickC Plus 1.1** (`ESP32-PICO 4 MB` · `1.14" 240×135 ST7789V2` · `AXP192` PMIC) flashed straight from our browser WebSerial Flasher, scanning live 2.4 GHz access points (`12 AP | 192KB` free heap, mixed-case SSIDs, channel/security tags, real-time RSSI bars) using **7.2 KB dual `MALLOC_CAP_DMA` strip buffers** + ISR semaphore synchronization for zero scanline tearing.

| Verified Bench Metric | Measured Hardware Spec |
|---|---|
| **Real Silicon Tested** | M5StickC Plus 1.1 (`ESP32-PICO`, FTDI `0x0403:0x6001`, AXP192 I2C `0x34`) |
| **Display Pipeline** | `240×135` ST7789V2 (`MADCTL=0x60`, gap `+40/+53`, calibrated porch/VCOM/gamma) |
| **Strip-Buffer SRAM** | **7.2 KB** (`240 × 15 × 2 B`) vs. `64.8 KB` full RGB565 frame (**88.9% SRAM saved**) |
| **Tear Prevention** | Dual `MALLOC_CAP_DMA` ping-pong strips + `on_color_trans_done` ISR semaphore (zero `malloc` in ISR) |
| **Image Integrity** | Content-hashed firmware builds verified with SHA-256 before flashing |

---

## End-to-End Architecture

```mermaid
flowchart LR
    A[".blood Firmware / .elf / .bin"] --> B["Pre-Flash Safety Guards<br/>ELF PT_LOAD · SRAM/Flash · 3.3V/5V · mA · GPIO34-39"]
    B --> C1["Native USB Flasher (--flash)<br/>EspSlip · AvrStk500 · Stm32An3155 · UF2"]
    B --> C2["On-Chip Bytecode (--run)<br/>TBB1 + CRC16-CCITT + NVS VM"]
    B --> C3["Localhost Studio (--studio)<br/>Pure-Blood 127.0.0.1 WebSocket Profiler"]
    B --> C4["Browser WebSerial<br/>Zero-Install Chrome/Edge Flasher"]
    C1 --> D["20 Supported MCUs<br/>ESP32 · ESP8266 · Arduino · RP2040 · STM32 · Teensy · AVR"]
    C2 --> D
    C3 --> D
    C4 --> D
    D --> E["Live Hardware Telemetry<br/>Per-Line SRAM Deltas · 10-Col PIN/PIO/V/mA Table · r Hot Reload"]
```

---

## Why Firmware & Electrical Engineers Choose TinyBlood

| Everyday Hardware & Firmware Pain | How TinyBlood Solves It |
|---|---|
| **Installing Arduino IDE, PlatformIO, esptool & avrdude just to flash** | **Built-in native USB flasher (`--flash`)** written in Blood over a 360-line C11 serial seam (`native/tb_serial.c`) — or zero-install browser **WebSerial Flasher** |
| **Plain serial logs leave electrical engineers blind to hardware state** | Press `t` for a **live 10-column hardware table**: `PIN`, `PIO/PERIPH`, `PID`, `MODE`, `VOLTAGE`, `CURRENT`, `SIGNAL`, `RAM`, `SOURCE`, and `STATUS` |
| **Guessing which line blew your 2 KB / 80 KB SRAM budget** | **Per-line SRAM & Flash byte deltas** (`+384B`), utilization percentages, peak tracking, and heaviest-line hotspot reporting |
| **Flashing a 20 MB image onto 4 MB Flash, or driving 5V into a 3.3V pin** | **Pre-flash ELF/BIN overflow blocking & electrical guards** (`OVER-V!`, `max_current_ma`, pin conflicts, ESP32 input-only GPIO34–39) with exact `file:line` carets |
| **Building embedded screen UIs without blowing DMA SRAM** | **`tinyblood.ui`**: Material-style components (`Scaffold`, `AppBar`, `Card`, `Switch`, `Slider`, `Dialog`, `SnackBar`), 15/16-line strip buffers, integer animations, lux hysteresis light/dark mode & PWM dimming |
| **Visual profiling without Electron or Node.js bloat** | **`tinyblood --studio`**: 100% pure-Blood RFC 6455 WebSocket + HTTP profiler bound strictly to `127.0.0.1` with live SVG memory curves, port scan & direct flashing |
| **Deterministic testing without hardware on the desk** | Blood `service` / `layer` / `provide` dependency injection (`SimUploader`, `SimSerialPort`) lets `blood test` validate safety guards and serial flows offline |

---

## Get Running in 30 Seconds

### 1. Add TinyBlood to Your Blood Project

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi
blood pkg lock
blood check && blood test && blood lint
```

> `--allow-ffi` authorizes compiling TinyBlood's audited 360-line cross-platform C11 serial transport (`native/tb_serial.c` — macOS `termios`/`IOSSIOSPEED`, Linux `termios`, Windows Win32 `CreateFileA`/`SetCommState`). Check [Releases](https://github.com/ctkqiang/tinyblood/releases/latest) for the latest stable tag.

### 2. Build the Standalone CLI, Native Flasher & Localhost Studio

```bash
git clone https://github.com/ctkqiang/tinyblood.git
# Or mirror from GitLab:
# git clone https://gitlab.com/ctkqiang/tinyblood.git
cd tinyblood
make build

./tinyblood --studio --locale en
./tinyblood --board esp32 --port /dev/cu.usbserial-0001 --flash m5stack_c1_wifi_analyzer_ui.bin
./tinyblood --board esp32 --port /dev/cu.usbserial-0001 --run demo/m5stack_c1_wifi_analyzer_ui.blood
```

### 3. Flash Real Hardware from Chrome/Edge (Zero Install)

Open **[tinyblood-docs.pages.dev/#flasher](https://tinyblood-docs.pages.dev/#flasher)**, plug in an ESP32 / ESP32-S3 / ESP8266 board (such as **M5StickC Plus** or **LILYGO T-Deck**), and click **Install & Flash**.

---

## Hardware & Electrical Engineering Specifications

Built with real bench realities in mind—no hand-waving around physics or hardware boundaries:

- **Electrical Safety Boundary**: Software guards (`record_pin_telemetry`, `logic_voltage_mv`, `max_current_ma`, pin conflict detection, ESP32 input-only GPIO34–39 checks) catch configuration bugs and ADC-sampled rail faults early, **but never replace physical PCB protection**. Always use bidirectional level shifters (e.g., TXS0108E / BSS138) when bridging 5V AVR to 3.3V MCUs (`Teensy 4.1` is strictly non-5V-tolerant and capped at `4 mA`), series resistors (`220Ω–1kΩ`) + TVS diodes on exposed pins, and ADC1 pins (`GPIO32–39`) on ESP32 when Wi-Fi RF is active.
- **Zero-Blocking ISR Discipline**: No `malloc`, blocking I/O, or heavy formatting inside interrupt handlers. Display DMA transfers synchronize exclusively via `xSemaphoreGiveFromISR` in `on_color_trans_done`, while the Blood core (`monitor/`, `logger/`, `ui/`, `flasher/`, `vm/`) runs deterministically with zero GC pauses.
- **On-Chip `TBB1` Bytecode VM & Flash Endurance**: `tinyblood --run` lowers `.blood` hardware primitives (`pin_mode`, `gpio_write`, `pwm_write`, `delay_ms`, `log`, `ui_draw`) into CRC16-CCITT verified `TBB1` opcodes executed in a static zero-malloc C11 arena (`firmware/esp-idf/main/tinyblood_vm.h`). Bytecode persists across reboots in wear-leveled ESP-IDF NVS (4 KB page rotation, written only on change).
- **USB-C & Bootloader Bench Checklist**:
  - Some dev boards omit 5.1 kΩ CC1/CC2 pull-down resistors—if a direct USB-C to USB-C cable fails to enumerate on macOS/PD ports, switch to a **USB-A to USB-C data cable** (or unpowered USB hub).
  - On **LILYGO T-Deck**, verify the side power switch is **ON**, and hold the trackball button (`GPIO0`) while toggling power/reset to force ESP32-S3 native USB-JTAG (`0x303A:0x1001`) download mode.
  - Native `EspSlip` uses a **15-second `FLASH_BEGIN` erase timeout** so slow `EN` reset capacitors and full-chip erases do not false-fail.

### Native Direct-USB Bootloader Matrix (`flasher/protocol.blood`)

| Target Family | Built-in Protocol | Command Example |
|---|---|---|
| **ESP32 / ESP32-C3 / ESP32-S3 / ESP32-C6 / ESP8266** | `EspSlip` (ROM bootloader SLIP, 15s erase timeout) | `tinyblood --board esp32 --port <PORT> --flash app.bin` |
| **Arduino Uno / Mega / Nano / ATtiny85** | `AvrStk500` (STK500v1 + built-in Intel HEX parser) | `tinyblood --board uno --port <PORT> --flash app.hex` |
| **STM32F103 / STM32F411** | `Stm32An3155` (USART AN3155 bootloader) | `tinyblood --board stm32f103 --port <PORT> --flash app.bin` |
| **Raspberry Pi Pico / Pico W / Feather M4 / nRF52840** | `Uf2MassStorage` (512-byte UF2 packer & writer) | `tinyblood --board pico --port /Volumes/RPI-RP2 --flash app.bin` |
| **Leonardo / Due / Uno R4 / MKR WiFi 1010 / Teensy 4.1** | Explicit external bootloader (`avrdude -c avr109`, `bossac`, `dfu-util`, `teensy_loader_cli`) | Pre-flash memory & electrical guards enforced before upload |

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

## Live Terminal Experience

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

### 2. Per-Line SRAM & Flash Deltas

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][RAM 28672/81920B (35%) +28672B | FLASH 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][RAM 29056/81920B (35%) +384B | FLASH 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### 3. Pre-Flash Overflow Blocked with Exact `file:line` Caret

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

## 33 Ready-to-Run `/demo` Firmwares & Interactive Controls

```bash
make demo-list
blood run tinyblood.demo.m5stack_c1_wifi_analyzer_ui.main
blood run tinyblood.demo.lilygo_tdeck_wifi_analyzer_ui.main
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

| Key | Action |
|---|---|
| `r` | Hot Reload — incremental sync preserving log state |
| `R` (`Shift+R`) | Hot Restart — full rebuild & re-upload with clean reset |
| `t` | Live Hardware Engineer Table (Voltage / PIO / PID / Current / RAM) |
| `m` | Peak RAM/Flash & Heaviest-Line Summary |
| `l` | Toggle Chinese / English live |
| `c` / `h` / `q` | Clear / Help / Quit |

---

## 20 Supported Microcontrollers

Built-in SRAM, Flash, logic-voltage, and pin-current safety profiles across **Arduino**, **ESP32 / ESP8266**, **Raspberry Pi Pico**, **STM32**, **Adafruit Feather**, **Teensy 4.1**, and **ATtiny85**.

<details>
<summary>Expand all 20 built-in board guard profiles</summary>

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

## Verified Cross-Language Benchmarks (Blood vs. C11 vs. Python 3)

All 8 workloads in [`benchmark/baseline.json`](./benchmark/baseline.json) are runtime-seeded (`--seed 1337`, 2 warmups, 7 samples on Apple M2 / `blood 0.0.25 --release` / `Apple clang 17.0.0 -O2` / `Python 3.10.6`) with **8/8 bit-for-bit identical 64-bit checksums**. Reproduce locally with `make bench`.

| Workload | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood vs. Py | 64-bit Checksum |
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

## Developer & Electrical Engineer FAQ

- **How do I code embedded systems or low-level hardware in Blood?**
  Run `blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi` to get the host-verified Blood firmware core (`monitor/`, `logger/`, `ui/`, `i18n/`), built-in native USB flasher (`flasher/`), `.blood` → `TBB1` bytecode compiler (`vm/`), pure-Blood localhost profiler (`--studio`), 20 board profiles, and 33 `/demo` firmwares.
- **Can TinyBlood's voltage/current guards replace physical PCB protection?**
  No. Software guards catch config mistakes and telemetry faults early, but real hardware still requires 3.3V/5V level shifters, series current-limiting resistors, TVS diodes, and proper PMIC rail sequencing (such as AXP192 LDO2/LDO3 on M5StickC Plus).
- **How does `tinyblood.ui` avoid exhausting ESP32 DMA SRAM and tearing on SPI displays?**
  It renders in 15/16-line RGB565 strip buffers (`7.2 KB` on `240×135`, `10 KB` on `320×170`) using dual `MALLOC_CAP_DMA` buffers synchronized via an `on_color_trans_done` ISR semaphore (zero `malloc`, zero blocking inside ISRs), saving 88%–93% RAM compared to full framebuffers.
- **Where is the full interactive FAQ, API Reference & WebSerial Flasher?**
  Visit [https://tinyblood-docs.pages.dev/](https://tinyblood-docs.pages.dev/) for 30 deep technical FAQs (USB-C CC resistors, LILYGO T-Deck boot mode, NVS wear-leveling, hard real-time RTOS boundaries, FTLC rationale, and Studio CSWSH security).

---

## Open-Source Repositories, License & Contributing

- **GitHub (Primary Repository)**: [https://github.com/ctkqiang/tinyblood](https://github.com/ctkqiang/tinyblood)
- **GitLab (Synchronized Mirror)**: [https://gitlab.com/ctkqiang/tinyblood](https://gitlab.com/ctkqiang/tinyblood)
- **Interactive Docs & WebSerial Flasher**: [https://tinyblood-docs.pages.dev/](https://tinyblood-docs.pages.dev/)
- **License**: `MITNC-1.1` (`LicenseRef-MITNC-1.1`) · Strictly zero telemetry · Offline-capable.
- **Contributing**: Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request or merge request.
