# TinyBlood Installation Docs & Interactive Sandbox Playground

> Primary documentation (Chinese): [README.md](./README.md)

This directory contains the static documentation and interactive sandbox site for TinyBlood built with **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**, ready for **GitHub Pages** or **AWS S3**.

## 1. Install TinyBlood

### Prerequisite

Only the Blood CLI is required (no manual LLVM, Arduino IDE, or PlatformIO setup needed to start):

```bash
blood --help
```

### Add TinyBlood to Your Blood Project

Use the latest GitHub Actions release tag from [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) (the React docs site automatically resolves `@version` from the latest release):

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

Or clone this repository and verify locally:

```bash
blood check
blood test
blood lint
```

## 2. Interactive Sandbox Playground & Built-in Demos

Beneath the installation guide, the docs site embeds a **virtual hardware sandbox** where developers can edit and run Blood firmware code in the browser:

- Switch target boards (`ESP8266`, `ESP32`, `ESP32-C3`, `Arduino Uno`, `Adafruit Feather M4`)
- Load presets including the **ESP8266 WiFi Scanner**, **4.95V Over-Voltage Alert**, and **20MB-on-4MB Flash Overflow Guard**
- Trigger live `r` Hot Reload, `R` Hot Restart, Hardware Engineer Table View, and Memory Summary

To run the real CLI demos locally from the repo root:

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 3. Supported Boards (`monitor/board.blood`, 20 Targets)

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

## 4. Preview & Static Deploy (GitHub Pages / AWS S3)

```bash
cd docs
npm install
npm run dev
```

Build static files into `docs/dist/` (relative `base: "./"`):

```bash
cd docs
npm run build
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
