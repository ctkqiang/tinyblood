<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/images/og-card.jpg" width="100%" alt="TinyBlood — Embedded Systems, Native Flasher & Hardware Toolkit for the Blood Programming Language" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  <strong>Electrical-Grade Embedded Systems SDK, Direct-USB Native Flasher, On-Chip Bytecode VM &amp; Hardware Telemetry Workbench for the Blood Programming Language</strong>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitHub-ctkqiang%2Ftinyblood-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" /></a>
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitLab-ctkqiang%2Ftinyblood-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab Mirror" /></a>
  <a href="https://gitee.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Gitee-ctkqiang%2Ftinyblood-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee Mirror" /></a>
  <a href="https://gitea.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Gitea-ctkqiang%2Ftinyblood-609926?style=for-the-badge&logo=gitea&logoColor=white" alt="Gitea Mirror" /></a>
  <a href="https://tinyblood-docs.pages.dev/"><img src="https://img.shields.io/badge/Interactive%20Docs-%26%20WebSerial%20Flasher-dc2626?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Docs and WebSerial Flasher" /></a>
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?style=for-the-badge&label=Release&color=0f172a" alt="Latest Release" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Targets-20%20MCUs-059669?style=flat-square" alt="20 MCUs" />
  <img src="https://img.shields.io/badge/Demos-33%20Firmwares-0284c7?style=flat-square" alt="33 Firmwares" />
  <img src="https://img.shields.io/badge/Tests-71%20Blood%20Unit%20Tests-16a34a?style=flat-square" alt="71 Blood Unit Tests" />
  <img src="https://img.shields.io/badge/Benchmarks-12%2F12%20Checksum%20Verified-7c3aed?style=flat-square" alt="12/12 Checksum Verified" />
  <img src="https://img.shields.io/badge/Host%20OS-macOS%20%7C%20Linux%20%7C%20Windows-2563eb?style=flat-square" alt="macOS Linux Windows" />
  <img src="https://img.shields.io/badge/License-MITNC--1.1-dc2626?style=flat-square" alt="MITNC-1.1" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-18181b?style=flat-square" alt="Zero Telemetry" />
</p>

<p align="center">
  <strong>English</strong>
  &nbsp;·&nbsp;
  <a href="./README.zh.md">简体中文</a>
  &nbsp;·&nbsp;
  <a href="#verified-on-real-silicon">Real Silicon</a>
  &nbsp;·&nbsp;
  <a href="#visual-feature-tour">Features</a>
  &nbsp;·&nbsp;
  <a href="#architecture--module-map">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#quick-start">Quick Start</a>
  &nbsp;·&nbsp;
  <a href="#electrical--hardware-engineering-reference">EE Reference</a>
  &nbsp;·&nbsp;
  <a href="#tbb1-on-chip-bytecode-vm--wire-format">TBB1 VM</a>
  &nbsp;·&nbsp;
  <a href="#verified-cross-language-benchmarks">Benchmarks</a>
  &nbsp;·&nbsp;
  <a href="#developer--electrical-engineer-faq">FAQ</a>
</p>

---

> **Why TinyBlood exists:** Embedded teams still waste hours juggling Arduino IDE, PlatformIO, `esptool.py`, `avrdude`, plain-text serial logs that hide voltage/current state, and guesswork over which source line blew a 2 KB or 80 KB SRAM budget.
>
> **TinyBlood** unifies the entire firmware workflow in one audited Blood package (`MITNC-1.1`, strictly zero telemetry): **20 built-in MCU safety profiles**, **ELF32/64 & BIN pre-flash overflow/over-voltage guards**, a **built-in direct-USB native flasher (`--flash`)**, an **on-chip `TBB1` bytecode VM (`--run`)**, a **pure-Blood localhost profiling portal (`--studio`)**, **dual-DMA strip screen UI (`tinyblood.ui`)**, and a **zero-install Chrome/Edge WebSerial Flasher**.

---

## Verified on Real Silicon

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/public/images/m5stickc-plus-live-demo.jpg" width="100%" alt="M5StickC Plus 1.1 real hardware running TinyBlood 240x135 ST7789V2 WiFi Analyzer UI" />
      <p align="center"><sub><strong>M5StickC Plus 1.1:</strong> <code>ESP32-PICO 4 MB</code> · <code>1.14" 240×135 ST7789V2</code> · <code>AXP192</code> running TinyBlood's live 2.4 GHz WiFi Analyzer UI (<code>12 AP | 192KB</code>), flashed via WebSerial.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/public/images/lilygo-tdeck-live-demo.jpg" width="100%" alt="LILYGO T-Deck real hardware running TinyBlood 320x240 ST7789 WiFi Analyzer UI" />
      <p align="center"><sub><strong>LILYGO T-Deck:</strong> <code>ESP32-S3 16 MB</code> · <code>2.8" 320×240 ST7789</code> · QWERTY + trackball running TinyBlood's live 2.4 GHz WiFi Analyzer UI (<code>8 AP | 232KB</code>), flashed via WebSerial.</sub></p>
    </td>
  </tr>
</table>

| Measured Real-Silicon Proof Point | M5StickC Plus 1.1 (`ESP32-PICO`) | LILYGO T-Deck (`ESP32-S3`) |
|---|---|---|
| **Physical Hardware Verified** | `ESP32-PICO 4 MB` · FTDI `0x0403:0x6001` · `AXP192` PMIC (`I2C 0x34`) | `ESP32-S3 16 MB` · Native USB-JTAG `0x303A:0x1001` · QWERTY + Trackball |
| **Live RF & Heap Telemetry** | Active 2.4 GHz AP scan (`12 AP \| 192KB` free heap), RSSI bars & tags | Active 2.4 GHz AP scan (`8 AP \| 232KB` free heap), RSSI bars & tags |
| **Display Pipeline Calibration** | `240×135` ST7789V2 · `SPI2_HOST @ 20 MHz`, `MADCTL=0x60`, gap `+40/+53` | `320×240` ST7789 · `SPI2_HOST @ 40 MHz`, `GPIO10` power + `GPIO42` backlight |
| **DMA Strip-Buffer Footprint** | **7.2 KB** (`240 × 15 × 2 B`) vs. `64.8 KB` full frame — **88.9% saved** | **10.0 KB** (`320 × 16 × 2 B`) vs. `153.6 KB` full frame — **93.3% saved** |
| **Tear-Free ISR Synchronization** | Dual `MALLOC_CAP_DMA` ping-pong strip buffers + `on_color_trans_done` (`xSemaphoreGiveFromISR`, zero `malloc` in ISR) | Dual `MALLOC_CAP_DMA` ping-pong strip buffers + `on_color_trans_done` (`xSemaphoreGiveFromISR`, zero `malloc` in ISR) |
| **Firmware Supply Integrity** | Content-hashed firmware builds verified via SHA-256 before flashing | Content-hashed firmware builds verified via SHA-256 before flashing |

---

## Visual Feature Tour

<table>
  <tr>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/hardware-telemetry.png" width="100%" alt="TinyBlood per-line SRAM/Flash profiler, 10-column pin voltage table, and pre-flash safety guards" />
    </td>
    <td width="50%" valign="top">
      <h3>1. Per-Line Memory Profiling &amp; Electrical Safety Guards</h3>
      <p>Plain serial logs leave hardware engineers blind. TinyBlood binds every firmware log line to signed SRAM/Flash byte deltas and renders a live 10-column electrical table on keypress (<code>t</code>).</p>
      <ul>
        <li><strong>Automatic ELF32/64 &amp; BIN sizing (<code>--image</code>)</strong>: Parses <code>PT_LOAD</code> headers into Flash (RX/R) vs. SRAM (PF_W) automatically.</li>
        <li><strong>Pre-flash &amp; live fault blocking</strong>: Aborts oversized images (e.g., 20 MB on 4 MB ESP32) and flags <code>OVER-V!</code>, <code>max_current_ma</code> violations, pin conflicts, and ESP32 input-only <code>GPIO34–GPIO39</code> outputs with exact <code>file:line</code> carets.</li>
        <li><strong>Zero-leak long sessions</strong>: Bounded ring retention + 1024 B UART line truncation, JSON/CSV export, and deterministic event-sourced replay.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>2. Native Direct-USB Flasher, Pure-Blood Studio &amp; Browser WebSerial</h3>
      <p>Flash chips without installing Arduino IDE, PlatformIO, <code>esptool.py</code>, or <code>avrdude</code> — from CLI, from a localhost visual profiler, or directly from Chrome/Edge.</p>
      <ul>
        <li><strong>Direct-USB Flasher (<code>--flash</code>)</strong>: Blood-native <code>EspSlip</code>, <code>AvrStk500</code> (+ Intel HEX parser), <code>Stm32An3155</code>, and <code>Uf2MassStorage</code> over a 360-line C11 OS serial seam.</li>
        <li><strong>Pure-Blood Localhost Studio (<code>--studio</code>)</strong>: Zero-framework RFC 6455 WebSocket + HTTP server strictly bound to <code>127.0.0.1</code> (session token + <code>Origin</code> CSWSH guard) with live SVG SRAM curves, port scan, pin table, and direct flashing.</li>
        <li><strong>Zero-Install Browser WebSerial</strong>: Auto-detects plugged-in USB boards via VID:PID + silicon probe, validates SHA-256 digests, flashes ESP targets, and opens a live serial console.</li>
      </ul>
    </td>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/webserial-ecosystem.jpg" width="100%" alt="TinyBlood browser WebSerial flasher and 20 microcontroller ecosystem" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/studio-portal.png" width="100%" alt="TinyBlood Studio pure-Blood localhost hardware profiler streaming live USB telemetry" />
    </td>
    <td width="50%" valign="top">
      <h3>3. Pure-Blood Localhost Studio (<code>./tinyblood studio</code>)</h3>
      <p>Compiled directly into the single <code>tinyblood</code> binary with zero Electron or Node.js runtime — serves an authenticated RFC 6455 WebSocket + HTTP hardware workbench on <code>127.0.0.1:4177</code>.</p>
      <ul>
        <li><strong>Real USB auto-detect &amp; live telemetry</strong>: Connects over native serial, streams live SRAM timeline curves and hardware pin tables, and switches cleanly to an empty disconnected state on unplug.</li>
        <li><strong>Developer serial console &amp; cross-platform shortcuts</strong>: Supports timestamps (<code>TS</code>), <code>HEX</code> view, <code>LF</code>/<code>CRLF</code> line endings, command history, CSV/JSON export, and shortcuts (<code>1–4</code>, <code>r/R</code>, <code>s</code>, <code>p</code>, <code>c</code>, <code>/</code>, <code>?</code>).</li>
        <li><strong>Optional remote sharing (<code>--share</code>)</strong>: Opens an authenticated Cloudflare Quick Tunnel with a 256-bit token and strict session <code>Origin</code> pinning.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Architecture & Module Map

```mermaid
flowchart LR
    SRC[".blood Source / .elf / .bin / .hex"] --> GUARD["Pre-Flash & Runtime Guards<br/>ELF PT_LOAD · SRAM/Flash · 3.3V/5V · mA · GPIO34-39"]
    GUARD --> F1["Native USB Flasher (--flash)<br/>EspSlip · AvrStk500 · Stm32An3155 · UF2"]
    GUARD --> F2["On-Chip Bytecode (--run)<br/>TBB1 Compiler · CRC16-CCITT · NVS VM"]
    GUARD --> F3["TinyBlood Studio (--studio)<br/>Pure-Blood 127.0.0.1 WebSocket Profiler"]
    GUARD --> F4["Browser WebSerial<br/>Zero-Install Chrome/Edge + SHA-256"]
    F1 --> HW["20 Microcontroller Targets<br/>ESP32 · ESP8266 · Arduino · RP2040 · STM32 · Feather · Teensy · AVR"]
    F2 --> HW
    F3 --> HW
    F4 --> HW
    HW --> TEL["Real-Time Bench Observability<br/>Per-Line RAM Deltas · 10-Col PIN/PIO/V/mA Table · r Hot Reload"]
```

### Codebase Boundary & Module Layout

TinyBlood maintains a strict, auditable split between the **host-verified pure-Blood firmware core** and the **thin C11/ESP-IDF hardware seam**:

| Directory | Key Modules | Execution Layer | Engineering Responsibility |
|---|---|---|---|
| `monitor/` | `board.blood`, `session.blood`, `serial.blood` | Pure Blood (Host-Verified) | 20 MCU guard specs, event-sourced `MonitorSession`, ELF32/64 sizing, `Uploader`/`SerialPort` DI traits |
| `logger/` | `logger.blood`, `memory.blood`, `diagnostic.blood` | Pure Blood (Host-Verified) | Per-line SRAM/Flash byte deltas, 10-column hardware table renderer, `file:line` fault diagnostics |
| `ui/` | `components.blood`, `layout.blood`, `display.blood`, `theme.blood`, `animation.blood`, `runtime.blood` | Pure Blood (Host-Verified) | Declarative Material-style widgets, 15/16-line strip SRAM estimator, FNV-1a dirty-frame skip, ±25 lux hysteresis & PWM dimming |
| `flasher/` | `protocol.blood`, `transport.blood` | Pure Blood + C11 Seam | Native `EspSlip`, `AvrStk500` (+ Intel HEX), `Stm32An3155`, `Uf2MassStorage`, explicit `ExternalBootloader` |
| `vm/` | `bytecode.blood`, `compiler.blood`, `pusher.blood` | Pure Blood → On-Chip VM | Lowers `.blood` primitives to CRC16-CCITT `TBB1` bytecode and pushes over USB with NVS persistence |
| `studio/` | `server.blood`, `ws.blood`, `api.blood`, `portal.blood` | Pure Blood (`127.0.0.1`) | Zero-framework HTTP + RFC 6455 WebSocket localhost profiler with live SVG graphs and bilingual UI |
| `native/` | `tb_serial.c` (~360 LOC) | Audited C11 OS Seam | Cross-platform serial I/O (macOS `termios`/`IOSSIOSPEED`, Linux `termios`, Windows Win32 `CreateFileA`) |
| `firmware/` | `esp-idf/` (`tinyblood_lcd.h`, `tinyblood_vm.h`, `tinyblood_firmware.c`), `esp8266-rtos/`, `baremetal/` | On-Chip C11 / HAL | Hard real-time ISRs, dual-DMA ST7789V2 driver, AXP192 PMIC init, zero-malloc `TBB1` VM, AVR/ARM targets |
| `i18n/` | `i18n.blood` | Pure Blood | Live Chinese (`zh`) / English (`en`) diagnostics and monitor UI toggled with `l` |
| `demo/` | 33 runnable `.blood` firmwares | Pure Blood + On-Chip | M5StickC Plus / C1 & LILYGO T-Deck WebServer + WiFi UI, BLE, LoRa, CAN, PID, Audio FFT, BMS |
| `benchmark/` | `run.py`, `baseline.json`, Blood/C11/Python suites | Host Verification | 12 runtime-seeded workloads with strict 64-bit cross-language checksum parity |
| `test/` | 71 Blood unit tests + C11 VM smoke + fuzz harness | Host Verification | Deterministic hardware-free verification via `SimUploader` and `SimSerialPort` |

---

## Toolchain Comparison

| Engineering Capability | TinyBlood | Arduino IDE | PlatformIO | MicroPython |
|---|---|---|---|---|
| **Single-package install (no heavy IDE / manual LLVM)** | **Built-in** | IDE + board cores | Python + toolchains | Flash VM first |
| **Native direct-USB flasher built into toolchain** | **Built-in (`--flash`)** | External tools | External wrappers | External tools |
| **Per-line SRAM & Flash byte-delta profiling** | **Every log line** | Build total only | Link-time total only | Manual `gc.mem_free()` |
| **Live 10-column PIN / PIO / PID / Voltage / Current table** | **Key `t` live table** | None | None | None |
| **Pre-flash ELF/BIN overflow & 3.3V over-voltage `file:line` guard** | **Blocks with caret** | No voltage guard | Flash limit only | Runtime crash |
| **Localhost visual profiler without Electron/Node** | **Pure Blood `--studio`** | Serial Plotter only | Separate extensions | Third-party tools |
| **Browser WebSerial flasher + live serial console** | **Built into docs** | None | None | Third-party tools |
| **Hardware-free deterministic unit testing** | **Native `blood test`** | Difficult to mock | Extra Unity setup | Device-dependent |

---

## Quick Start

### Install as a Blood Package

```bash
blood new my-firmware && cd my-firmware
blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi
blood pkg lock
```

`--allow-ffi` lets `blood build` compile the 360-line C11 serial seam (`native/tb_serial.c`) with no external build tools.

### Build & Verify Locally

```bash
git clone https://github.com/ctkqiang/tinyblood.git
# Mirrors: https://gitlab.com/ctkqiang/tinyblood.git | https://gitee.com/ctkqiang/tinyblood.git | https://gitea.com/ctkqiang/tinyblood.git
cd tinyblood
blood check && blood lint && blood test
make build
```

### Monitor, Studio & Direct USB Flashing

```bash
# Interactive serial monitor (t = hardware table, m = memory report, r/R = reload/restart, w = Studio)
./tinyblood --board esp32 --locale en

# Localhost hardware profiler & flasher portal (127.0.0.1:4177, 256-bit token, live USB auto-detect)
./tinyblood studio

# Optional: expose the local Studio session over an authenticated Cloudflare Quick Tunnel
./tinyblood studio --share

# Native USB binary flasher (SLIP / STK500 / AN3155 / UF2)
./tinyblood flash m5stack_c1_wifi_analyzer_ui.bin --board esp32 --port /dev/cu.usbserial-0001

# Compile .blood -> TBB1 bytecode & push to on-chip NVS VM
./tinyblood run demo/m5stack_c1_wifi_analyzer_ui.blood --board esp32 --port /dev/cu.usbserial-0001
```

For browser-based flashing in Chrome/Edge, open **[tinyblood-docs.pages.dev/#flasher](https://tinyblood-docs.pages.dev/#flasher)**.

---

## Electrical & Hardware Engineering Reference

Designed for real lab benches—transparent about physics, pinouts, memory math, and hardware boundaries.

### 1. Verified Hardware Pinout & Display Bus Matrix (`firmware/esp-idf/main/tinyblood_lcd.h`)

| Subsystem | M5StickC Plus 1.1 (`TINYBLOOD_UI_PANEL=1`) | LILYGO T-Deck (`TINYBLOOD_UI_PANEL=2`) |
|---|---|---|
| **MCU & USB Interface** | `ESP32-PICO (4 MB)` · FTDI `0x0403:0x6001` | `ESP32-S3 (16 MB)` · Native USB-JTAG `0x303A:0x1001` |
| **Display Panel & Resolution** | `1.14" ST7789V2` · `240×135` (`MADCTL=0x60`, gap `+40/+53`) | `2.8" ST7789` · `320×240` (landscape) |
| **SPI Bus & Pixel Clock** | `SPI2_HOST` · `20 MHz` (`SCLK=13`, `MOSI=15`, `DC=23`, `CS=5`, `RST=18`) | `SPI2_HOST` · `40 MHz` (`SCLK=40`, `MOSI=41`, `MISO=38`, `DC=11`, `CS=12`) |
| **Power Rail / Backlight Control** | `AXP192` PMIC over `I2C0` `0x34` (`SDA=21`, `SCL=22`, `LDO2`/`LDO3` reg `0x28`/`0x12`) | Peripheral power enable `GPIO10=HIGH` (50 ms settle) + backlight `GPIO42=HIGH` |
| **DMA Strip Buffer Math** | `240 × 15 × 2 B = 7,200 B` (**7.2 KB**, saves **88.9%** vs. `64.8 KB` full frame) | `320 × 16 × 2 B = 10,240 B` (**10 KB**, saves **93.3%** vs. `153.6 KB` full frame) |

### 2. Electrical Safety & Real-Time ISR Boundaries

- **Software Guards Complement — Never Replace — PCB Protection**: `record_pin_telemetry()`, `logic_voltage_mv`, `max_current_ma`, pin-conflict checks, and ESP32 input-only `GPIO34–GPIO39` guards catch misconfigurations and ADC-sampled rail faults in software, **not physical over-voltage transients**.
  - Always use bidirectional level shifters (`TXS0108E` / `BSS138`) when bridging 5V AVR boards to 3.3V MCUs. **Teensy 4.1 pins are strictly non-5V-tolerant and capped at `4 mA`.**
  - Protect exposed GPIO headers with `220Ω–1kΩ` series resistors + TVS diodes; route ESP32 analog rail/battery telemetry to **ADC1 (`GPIO32–GPIO39`)** because ADC2 is unavailable during Wi-Fi RF operation.
- **Zero-Blocking ISR Contract**: Zero `malloc`, zero blocking I/O, and zero heavy formatting inside interrupts. Display DMA callbacks synchronize strictly via `xSemaphoreGiveFromISR` in `on_color_trans_done`; hard real-time loops (PWM timers, CAN/I2C ISRs, FreeRTOS pinned tasks) reside in the thin C11/HAL layer while the Blood core executes deterministically with zero GC pauses.
- **USB-C & Bootloader Bench Troubleshooting**:
  - **USB-C 5.1 kΩ CC Resistor Quirk**: Boards omitting CC1/CC2 5.1 kΩ pull-downs will not negotiate 5V VBUS over C-to-C cables on MacBooks/PD ports — use a **USB-A to USB-C data cable** (or unpowered USB hub).
  - **LILYGO T-Deck Boot Mode**: Ensure the side power switch is **ON**; hold the trackball button (`GPIO0=LOW`) while toggling power/reset to force ESP32-S3 ROM download mode (`0x303A:0x1001`).
  - **Slow `EN` Reset / Full Erase**: Native `EspSlip` enforces a **15-second `FLASH_BEGIN` erase timeout** so large RC reset circuits and full-chip erases complete reliably.

### 3. Native Direct-USB Bootloader Protocol Matrix (`flasher/protocol.blood`)

| Target MCU Family | Built-in Protocol Engine | CLI Flash Command |
|---|---|---|
| **ESP32 / ESP32-C3 / ESP32-S3 / ESP32-C6 / ESP8266** | `EspSlip` (ROM bootloader SLIP, 15s erase timeout) | `tinyblood --board esp32 --port <PORT> --flash app.bin` |
| **Arduino Uno / Mega / Nano / ATtiny85** | `AvrStk500` (STK500v1 + built-in Intel HEX parser) | `tinyblood --board uno --port <PORT> --flash app.hex` |
| **STM32F103 / STM32F411** | `Stm32An3155` (USART AN3155 bootloader) | `tinyblood --board stm32f103 --port <PORT> --flash app.bin` |
| **Raspberry Pi Pico / Pico W / Feather M4 / nRF52840** | `Uf2MassStorage` (512-byte UF2 block packer & writer) | `tinyblood --board pico --port /Volumes/RPI-RP2 --flash app.bin` |
| **Leonardo / Due / Uno R4 / MKR 1010 / Teensy 4.1** | Explicit `ExternalBootloader` (`avr109`, `bossac`, `dfu-util`, `teensy_loader_cli`) | Pre-flash memory & electrical guards verified before upload |

---

## `TBB1` On-Chip Bytecode VM & Wire Format

`tinyblood --run <file.blood>` compiles supported `.blood` hardware primitives into a deterministic, CRC-protected `TBB1` binary image executed inside a static, zero-malloc C11 VM (`firmware/esp-idf/main/tinyblood_vm.h`, max image size `4,108 B`) persisted across reboots in wear-leveled ESP-IDF NVS (4 KB page rotation, written only on change).

```text
Offset:   0    1    2    3    4       5          6..7           8..9           10..11          12 .. (12 + code_len - 1)
        +----+----+----+----+------+----------+--------------+--------------+---------------+----------------------------+
Field:  | 'T'| 'B'| 'B'| '1'| Ver=1| board_id | insn_count   | code_len     | CRC16-CCITT   | Bytecode Payload           |
        +----+----+----+----+------+----------+--------------+--------------+---------------+----------------------------+
                                                (u16 LE)       (u16 LE<=4096) (poly 0x1021)   (static arena, zero malloc)
```

| Opcode | Mnemonic | Hardware Action | Opcode | Mnemonic | Hardware Action |
|---|---|---|---|---|---|
| `0x00` | `TB_OP_NOP` | No-op / alignment | `0x06` | `TB_OP_LOG_TEXT` | Emit UTF-8 telemetry line |
| `0x01` | `TB_OP_GPIO_MODE` | Configure pin direction | `0x07` | `TB_OP_UI_CLEAR` | Clear strip canvas (RGB565) |
| `0x02` | `TB_OP_GPIO_WRITE` | Drive digital pin level | `0x08` | `TB_OP_UI_TEXT` | Render bitmap text `(x, y, rgb565)` |
| `0x03` | `TB_OP_GPIO_TOGGLE` | Invert latched pin state | `0x09` | `TB_OP_WIFI_SCAN` | Trigger active 2.4 GHz AP scan |
| `0x04` | `TB_OP_PWM_WRITE` | Set duty cycle (`0–100%`) | `0x0A` | `TB_OP_LOOP_FOREVER` | Loop VM PC cleanly (WDT-safe) |
| `0x05` | `TB_OP_SLEEP_MS` | Yielding RTOS delay (`ms`) | `0xFF` | `TB_OP_HALT` | Cleanly halt bytecode execution |

---

## Code & Live Terminal Experience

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

### Live Hardware Engineer Telemetry Table (`t`)

```text
=== Hardware Live Telemetry Table View [ESP8266 @ 3.30V] ===
| PIN      | PIO/PERIPH  | PID    | MODE     | VOLTAGE  | CURRENT  | SIGNAL     | RAM      | SOURCE                              | STATUS |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|--------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | OK     |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | OK     |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | OK     |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | OK     |
```

### Per-Line Memory Deltas & Pre-Flash Overflow Blocking

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][RAM 28672/81920B (35%) +28672B | FLASH 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][RAM 29056/81920B (35%) +384B | FLASH 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK

[Upload blocked: firmware exceeds device memory capacity]
!!! FATAL: Flash Memory Overflow (firmware exceeds device capacity)
Exact Fault Location: camera-fw -> model_weights.blood:54
  54 | pub const WEIGHTS: [u8; 20971520] = load_blob()
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Required / Device Limit: 20.00 MB / 4.00 MB | Overflow Excess: +16.00 MB
WARNING: Flashing this image will exhaust device memory and fail on hardware; upload aborted
```

| Monitor Hotkey | Action | Monitor Hotkey | Action |
|---|---|---|---|
| `r` | Hot Reload (incremental sync keeping log state) | `m` | Peak SRAM/Flash & heaviest-line hotspot summary |
| `R` (`Shift+R`) | Hot Restart (full rebuild + clean reset) | `l` | Toggle Chinese (`zh`) / English (`en`) live |
| `t` | Render live 10-column Hardware Engineer Table | `p` / `c` / `h` / `q` | Pause / Clear / Help / Quit |

---

## 33 Built-in `/demo` Firmwares & 20 Supported Microcontrollers

```bash
make demo-list
blood run tinyblood.demo.m5stack_c1_wifi_analyzer_ui.main
blood run tinyblood.demo.lilygo_tdeck_wifi_analyzer_ui.main
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

<details>
<summary><strong>Expand all 20 built-in MCU safety profiles (<code>monitor/board.blood</code>)</strong></summary>

| Target | Board | Arch | SRAM | Flash | Logic Voltage | Max Pin Current |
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

## Verified Cross-Language Benchmarks

Every number in [`benchmark/baseline.json`](./benchmark/baseline.json) is runtime-seeded (`--seed 1337`, 2 warmups, 7 samples on Apple M2 / Darwin arm64 / `blood 0.0.25 --release` / `Apple clang 17.0.0 -O2` / `Python 3.10.6`), guarded against constant folding, and verified for **12/12 exact 64-bit checksum parity**. Reproduce locally with `make bench`.

| Workload | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood vs. Py | Blood vs. C11 | 64-bit Checksum |
|---|---:|---:|---:|---:|---:|---:|
| `board_spec_lookup` | **7.75 ns** | 10.29 ns | 810.26 ns | **104.6×** | **1.33×** | `23029522999` |
| `budget_guard_check` | **73.56 ns** | 234.84 ns | 1.51 µs | **20.5×** | **3.19×** | `78754008766` |
| `logger_record_format` | **335.76 ns** | 500.50 ns | 1.78 µs | **5.3×** | **1.49×** | `1361570` |
| `hardware_table_render` | 3.86 µs | **2.80 µs** | 74.56 µs | **19.3×** | 0.73× | `2094000` |
| `session_event_pipeline` | 508.58 ns | **468.00 ns** | 4.30 µs | **8.5×** | 0.92× | `6463467` |
| `ui_theme_dimmer_tick` | 12.77 ns | **6.35 ns** | 1.28 µs | **100.3×** | 0.50× | `12773710500` |
| `ui_strip_budget_guard` | **59.03 ns** | 102.68 ns | 1.02 µs | **17.3×** | **1.74×** | `3182410962` |
| `pin_electrical_guard_scan` | **200.48 ns** | 310.78 ns | 1.43 µs | **7.1×** | **1.55×** | `33257817` |
| `tbb1_crc16_verify` | **281.57 ns** | 289.80 ns | 31.09 µs | **110.4×** | **1.03×** | `1333525000` |
| `slip_frame_codec` | 127.98 ns | **68.10 ns** | 8.03 µs | **62.7×** | 0.53× | `109863709` |
| `uf2_block_pack` | 708.36 ns | **493.10 ns** | 50.84 µs | **71.8×** | 0.70× | `13809744` |
| `elf_section_sizing` | 14.39 ns | **6.83 ns** | 4.36 µs | **303.0×** | 0.47× | `1264509664` |

> **Honest measurement scope:** These benchmarks measure host-compiled core firmware logic (guard scans, telemetry formatting, CRC16-CCITT, SLIP codec, UF2 packing, ELF32 parsing)—not synthetic on-chip MCU clock cycles. Blood `--release` beats C11 `-O2` on 6/12 workloads (C11 leads on 6/12) and beats Python 3 by `5.3×–303.0×` across all 12/12.

---

## AI Agent Skills (`skills/tinyblood`)

Install our standards-compliant bilingual Agent Skill across **11 open-standard AI coding harnesses** (OpenCode, Trae, Antigravity, Kiro CLI, Hermes Agent, Cursor, Codex, Windsurf, Cline, GitHub Copilot) so your coding agent writes idiomatic, guard-compliant TinyBlood firmware:

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood
# or locally:
./skills/install.sh
```

---

## Developer & Electrical Engineer FAQ

<details open>
<summary><strong>Can TinyBlood's 3.3V/5V and current guards replace physical PCB protection?</strong></summary>

No. Software guards catch pin misconfigurations, over-current estimates, and ADC-sampled rail faults early, but never replace physical 3.3V/5V level shifters (`TXS0108E`/`BSS138`), `220Ω–1kΩ` series resistors, TVS diodes, or proper PMIC rail sequencing (such as `AXP192` `LDO2`/`LDO3` on M5StickC Plus).

</details>

<details>
<summary><strong>How does TinyBlood drive 240×135 / 320×240 RGB565 SPI displays without tearing or blowing DMA RAM?</strong></summary>

Using dual `MALLOC_CAP_DMA` 15/16-line strip buffers (`7.2 KB` on `240×135`, `10 KB` on `320×170`, saving 88%–93% internal SRAM vs. full frames) synchronized via an `on_color_trans_done` ISR binary semaphore (`xSemaphoreGiveFromISR`, zero `malloc` and zero blocking inside interrupts).

</details>

<details>
<summary><strong>Why isn't my LILYGO T-Deck or ESP32-S3 detected over USB?</strong></summary>

Check three hardware items first: (1) some boards lack 5.1 kΩ USB-C CC pull-down resistors—use a **USB-A to USB-C data cable** instead of direct C-to-C; (2) on LILYGO T-Deck, confirm the side power switch is **ON** and hold the trackball button (`GPIO0`) while toggling power/reset to expose ESP32-S3 ROM download mode (`0x303A:0x1001`); (3) close any other serial monitor holding an exclusive lock on the UART port.

</details>

<details>
<summary><strong>How is <code>tinyblood --studio</code> secured without Electron or Node.js?</strong></summary>

`--studio` is a 100% pure-Blood HTTP + RFC 6455 WebSocket server compiled directly into the `tinyblood` binary. It binds strictly to `127.0.0.1` (never LAN/WAN), generates a per-session random authentication token, and validates HTTP `Origin` headers to prevent cross-site WebSocket hijacking (CSWSH).

</details>

<details>
<summary><strong>Where can I read all 30 technical FAQs (including FTLC rationale, NVS wear, and hard real-time RTOS boundaries)?</strong></summary>

Open the interactive documentation site at **[https://tinyblood-docs.pages.dev/#faq](https://tinyblood-docs.pages.dev/#faq)**.

</details>

---

## Open-Source Repositories, License & Contributing

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Primary%20Repo-GitHub%20%E2%86%92-181717?style=for-the-badge&logo=github" alt="GitHub Primary Repo" /></a>
  &nbsp;
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Synchronized%20Mirror-GitLab%20%E2%86%92-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab Synchronized Mirror" /></a>
  &nbsp;
  <a href="https://gitee.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/China%20Mirror-Gitee%20%E2%86%92-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee Mirror" /></a>
  &nbsp;
  <a href="https://gitea.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Open%20Mirror-Gitea%20%E2%86%92-609926?style=for-the-badge&logo=gitea&logoColor=white" alt="Gitea Mirror" /></a>
  &nbsp;
  <a href="https://tinyblood-docs.pages.dev/"><img src="https://img.shields.io/badge/Interactive%20Docs-tinyblood--docs.pages.dev-dc2626?style=for-the-badge" alt="Interactive Docs" /></a>
</p>

- **GitHub (Primary)**: [https://github.com/ctkqiang/tinyblood](https://github.com/ctkqiang/tinyblood)
- **GitLab (Synchronized Mirror)**: [https://gitlab.com/ctkqiang/tinyblood](https://gitlab.com/ctkqiang/tinyblood)
- **Gitee (Synchronized Mirror)**: [https://gitee.com/ctkqiang/tinyblood](https://gitee.com/ctkqiang/tinyblood)
- **Gitea (Synchronized Mirror)**: [https://gitea.com/ctkqiang/tinyblood](https://gitea.com/ctkqiang/tinyblood)
- **License**: **MIT + No Capture License (`MITNC-1.1` / `LicenseRef-MITNC-1.1`)** — strictly zero telemetry, fully offline-capable, open-source community first.
- **Contributing**: Pull requests and merge requests are welcome! Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`SECURITY.md`](./SECURITY.md) before submitting.
