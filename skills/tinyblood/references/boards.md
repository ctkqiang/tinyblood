# Supported Board Profiles ｜ 内置 20 款开发板硬件规格

> **Bilingual Single-Page Reference / 中英双语同页参考** — Synced directly with `monitor/board.blood`. These are the package's built-in guard baselines. `check_memory_budget` 会校验 Flash 与 SRAM，`check_pin_voltage` 会校验逻辑电压；`max_current_ma` 目前仅作为 `BoardSpec` 元数据提供，尚未有运行时校验函数。
>
> `check_memory_budget` checks Flash and SRAM, and `check_pin_voltage` checks logic voltage. `max_current_ma` is exposed as `BoardSpec` metadata; no runtime guard function currently checks current.

| `BoardTarget` | Board / 开发板 | Arch / 架构 | SRAM (Bytes) | Flash (Bytes) | Logic Voltage / 逻辑电压 | Max Current / 单脚上限 | Baud / 波特率 |
|---|---|---|---|---|---|---|---|
| `.ArduinoUno` | Arduino Uno | `avr` | `2048` (2 KB) | `32256` (31.5 KB) | `5000 mV` (5.00V) | `40 mA` | `115200` |
| `.ArduinoMega` | Arduino Mega 2560 | `avr` | `8192` (8 KB) | `253952` (248 KB) | `5000 mV` (5.00V) | `40 mA` | `115200` |
| `.ArduinoNano` | Arduino Nano | `avr` | `2048` (2 KB) | `30720` (30 KB) | `5000 mV` (5.00V) | `40 mA` | `115200` |
| `.ArduinoLeonardo` | Arduino Leonardo | `avr` | `2560` (2.5 KB) | `28672` (28 KB) | `5000 mV` (5.00V) | `40 mA` | `115200` |
| `.ArduinoDue` | Arduino Due | `thumbv7m` | `98304` (96 KB) | `524288` (512 KB) | `3300 mV` (3.30V) | `15 mA` | `115200` |
| `.ArduinoUnoR4` | Arduino Uno R4 | `thumbv7em` | `32768` (32 KB) | `262144` (256 KB) | `5000 mV` (5.00V) | `8 mA` | `115200` |
| `.ArduinoMkrWifi1010` | Arduino MKR WiFi 1010 | `thumbv6m` | `32768` (32 KB) | `262144` (256 KB) | `3300 mV` (3.30V) | `7 mA` | `115200` |
| `.Esp32` | ESP32 | `xtensa32` | `532480` (520 KB) | `4194304` (4 MB) | `3300 mV` (3.30V) | `40 mA` | `115200` |
| `.Esp32C3` | ESP32-C3 | `riscv32` | `409600` (400 KB) | `4194304` (4 MB) | `3300 mV` (3.30V) | `40 mA` | `115200` |
| `.Esp32S3` | ESP32-S3 | `xtensa32` | `524288` (512 KB) | `8388608` (8 MB) | `3300 mV` (3.30V) | `40 mA` | `115200` |
| `.Esp32C6` | ESP32-C6 | `riscv32` | `524288` (512 KB) | `4194304` (4 MB) | `3300 mV` (3.30V) | `40 mA` | `115200` |
| `.Esp8266` | ESP8266 | `xtensa32` | `81920` (80 KB) | `4194304` (4 MB) | `3300 mV` (3.30V) | `12 mA` | `115200` |
| `.RaspberryPiPico` | Raspberry Pi Pico | `thumbv6m` | `270336` (264 KB) | `2097152` (2 MB) | `3300 mV` (3.30V) | `12 mA` | `115200` |
| `.RaspberryPiPicoW` | Raspberry Pi Pico W | `thumbv6m` | `270336` (264 KB) | `2097152` (2 MB) | `3300 mV` (3.30V) | `12 mA` | `115200` |
| `.Stm32F103` | STM32F103 (Blue Pill) | `thumbv7m` | `20480` (20 KB) | `65536` (64 KB) | `3300 mV` (3.30V) | `20 mA` | `115200` |
| `.Stm32F411` | STM32F411 (Black Pill) | `thumbv7em` | `131072` (128 KB) | `524288` (512 KB) | `3300 mV` (3.30V) | `20 mA` | `115200` |
| `.AdafruitFeather` | Adafruit Feather M4 | `thumbv7em` | `196608` (192 KB) | `524288` (512 KB) | `3300 mV` (3.30V) | `20 mA` | `115200` |
| `.AdafruitFeatherNrf52840` | Adafruit Feather nRF52840 | `thumbv7em` | `262144` (256 KB) | `1048576` (1 MB) | `3300 mV` (3.30V) | `20 mA` | `115200` |
| `.Teensy41` | Teensy 4.1 | `thumbv7em` | `1048576` (1 MB) | `8388608` (8 MB) | `3300 mV` (3.30V) | `4 mA` | `115200` |
| `.Attiny85` | ATtiny85 | `avr` | `512` (512 B) | `8192` (8 KB) | `5000 mV` (5.00V) | `40 mA` | `115200` |
