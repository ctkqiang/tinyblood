# TinyBlood 安装文档与在线沙盒演练场

> 默认语言：**中文** ｜ English documentation: [README.en.md](./README.en.md)

本目录包含 TinyBlood 的静态文档与交互式沙盒网站（React + TypeScript + Vite + Tailwind CSS + shadcn/ui），支持直接部署至 **GitHub Pages** 或 **AWS S3**。

## 1. 安装 TinyBlood

### 前置条件

仅需安装 Blood CLI（开始编写和测试无需手动安装 LLVM、Arduino IDE 或 PlatformIO）：

```bash
blood --help
```

### 在你的 Blood 项目中添加依赖

从 [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) 获取最新的 GitHub Actions 发布版本号（文档站点会自动同步最新 `@version`）：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

或直接克隆本仓库并在本地验证：

```bash
blood check
blood test
blood lint
```

## 2. 在线沙盒演练场与内置演示

文档站点下方内置了 **虚拟硬件沙盒演练场**，用户无需连接真实开发板即可在线编辑 Blood 代码并模拟运行：

- 切换目标开发板（`ESP8266` / `ESP32` / `ESP32-C3` / `Arduino Uno` / `Adafruit Feather M4`）
- 体验 **ESP8266 WiFi 扫描器**、**引脚过压告警（4.95V -> 3.30V）** 与 **20MB 固件写入 4MB Flash 溢出拦截**
- 直接触发 `r` 热重载、`R` 热重启、硬件工程师表视图与内存汇总

如需在本地终端运行完整交互演示：

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 3. 已内置开发板规格（来自 `monitor/board.blood`，共 20 款）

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

## 4. 本地预览与静态部署（GitHub Pages / AWS S3）

```bash
cd docs
npm install
npm run dev
```

生成生产静态文件到 `docs/dist/`（相对路径 `base: "./"`）：

```bash
cd docs
npm run build
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
