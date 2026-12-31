<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/logo.svg" width="108" height="108" alt="TinyBlood Logo" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  <strong>面向 Blood 编程语言的嵌入式系统、原生 USB 直连烧录器与电气级硬件工程开发包</strong>
  <br />
  <sub>用 Blood 编写单片机固件，在写入芯片前自动守卫 SRAM / Flash / 电压与电流上限，免装 Arduino IDE / esptool / PlatformIO 直接通过 USB 刷机并实时观测硬件遥测。</sub>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitHub-ctkqiang%2Ftinyblood-181717?style=for-the-badge&logo=github" alt="GitHub 主仓库" /></a>
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitLab-ctkqiang%2Ftinyblood-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab 镜像仓库" /></a>
  <a href="https://tinyblood-docs.pages.dev/?lang=zh"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E6%96%87%E6%A1%A3-%E4%B8%8E%20WebSerial%20%E7%83%A7%E5%BD%95%E5%99%A8-dc2626?style=for-the-badge" alt="在线文档与 WebSerial 烧录器" /></a>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?label=release&color=dc2626" alt="最新版本" /></a>
  <img src="https://img.shields.io/badge/Boards-20%20MCUs-059669" alt="20 款开发板" />
  <img src="https://img.shields.io/badge/Demos-33%20Firmwares-0284c7" alt="33 个固件示例" />
  <img src="https://img.shields.io/badge/Benchmarks-8%2F8%20Checksum%20Verified-7c3aed" alt="8/8 校验和通过" />
  <img src="https://img.shields.io/badge/License-MITNC--1.1-dc2626" alt="MITNC-1.1" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-18181b" alt="零遥测" />
</p>

<p align="center">
  <a href="./README.md">English</a>
  &nbsp;·&nbsp;
  <strong>简体中文</strong>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood">GitHub 主仓库</a>
  &nbsp;·&nbsp;
  <a href="https://gitlab.com/ctkqiang/tinyblood">GitLab 镜像</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/?lang=zh">在线文档与 WebSerial</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest">版本发布</a>
  &nbsp;·&nbsp;
  <a href="https://tinyblood-docs.pages.dev/llms-full.txt">AI 完整索引</a>
</p>

---

## 真机实测验证 —— 拒绝纸上谈兵

<p align="center">
  <img src="./docs/public/images/m5stickc-plus-live-demo.jpg" width="760" alt="M5StickC Plus 1.1 真机运行 TinyBlood 240x135 ST7789V2 WiFi 分析器 UI 实拍" />
</p>

> **上方为真实开发板实拍画面：** 一台 **M5StickC Plus 1.1**（`ESP32-PICO 4 MB` · `1.14 寸 240×135 ST7789V2` · `AXP192` 电源管理芯片）经由本项目的浏览器 WebSerial 烧录器一键直刷后，在真实芯片上实时扫描 2.4 GHz 热点（`12 AP | 192KB` 可用堆内存、大小写混合 SSID、信道/加密标识、实时 RSSI 信号条），底层通过 **7.2 KB 双 `MALLOC_CAP_DMA` 条带缓冲 + ISR 完成信号量同步**彻底消除刷屏横纹撕裂。

| 实机验证指标 | 实测硬件规格 |
|---|---|
| **实测真机硬件** | M5StickC Plus 1.1（`ESP32-PICO`、FTDI `0x0403:0x6001`、AXP192 I2C `0x34`） |
| **显示管线校准** | `240×135` ST7789V2（`MADCTL=0x60`、偏移 `+40/+53`、原厂 Porch/VCOM/Gamma 曲线） |
| **条带显存占用** | **7.2 KB**（`240 × 15 × 2 B`）对比全帧 RGB565 `64.8 KB`（**节省 88.9% 内部 SRAM**） |
| **零撕裂同步机制** | 双 `MALLOC_CAP_DMA` 乒乓缓冲 + `on_color_trans_done` ISR 信号量（中断内零 `malloc`） |
| **镜像完整性校验** | 内容哈希固件产物，写入芯片前强制执行 SHA-256 校验 |

---

## 端到端系统架构

```mermaid
flowchart LR
    A[".blood 固件 / .elf / .bin"] --> B["烧录前硬件安全守卫<br/>ELF PT_LOAD · SRAM/Flash · 3.3V/5V · mA · GPIO34-39"]
    B --> C1["原生 USB 烧录器 (--flash)<br/>EspSlip · AvrStk500 · Stm32An3155 · UF2"]
    B --> C2["片上字节码运行 (--run)<br/>TBB1 + CRC16-CCITT + NVS 虚拟机"]
    B --> C3["本地性能面板 (--studio)<br/>纯 Blood 127.0.0.1 WebSocket 门户"]
    B --> C4["浏览器 WebSerial<br/>Chrome/Edge 免安装一键烧录"]
    C1 --> D["20 款主流微控制器<br/>ESP32 · ESP8266 · Arduino · RP2040 · STM32 · Teensy · AVR"]
    C2 --> D
    C3 --> D
    C4 --> D
    D --> E["实时硬件工程遥测<br/>逐行内存增量 · 10 列引脚电压电流表 · r 热重载"]
```

---

## 为什么嵌入式与硬件工程师选择 TinyBlood

| 嵌入式与硬件研发日常痛点 | TinyBlood 的工程解法 |
|---|---|
| **为了刷一块板子要装 Arduino IDE、PlatformIO、esptool 和 avrdude** | **内置原生 USB 烧录器（`--flash`）**（纯 Blood 协议引擎 + 360 行 C11 串口薄层 `native/tb_serial.c`），或使用浏览器免安装 **WebSerial 烧录器** |
| **纯文本串口日志让硬件工程师看不到电气状态** | 按 `t` 弹出**实时 10 列硬件表格**：`PIN`、`PIO/PERIPH`、`PID`、`MODE`、`VOLTAGE`、`CURRENT`、`SIGNAL`、`RAM`、`SOURCE` 与 `STATUS` |
| **不知道哪一行代码吃爆了 2 KB / 80 KB 内存** | **逐行 SRAM / Flash 字节增量日志**（`+384B`）、占用百分比、峰值追踪与最耗内存热点代码行定位 |
| **把 20 MB 镜像硬刷进 4 MB Flash，或 5V 接入 3.3V 引脚烧芯片** | **烧录前 ELF/BIN 溢出拦截与电气守卫**（`OVER-V!`、`max_current_ma`、引脚冲突、ESP32 仅输入 GPIO34–39），精准标出 `file:line` 源码指针 |
| **带屏硬件想写现代 UI，但全帧缓冲直接撑爆 DMA 内存** | **`tinyblood.ui`**：内置 `Scaffold`、`AppBar`、`Card`、`Switch`、`Slider`、`Dialog`、`SnackBar`，15/16 行条带渲染、纯整型动画、环境光迟滞深浅色与 PWM 背光调暗 |
| **想要可视化硬件剖析面板，但拒绝 Electron / Node.js 臃肿依赖** | **`tinyblood --studio`**：100% 纯 Blood 实现的 RFC 6455 WebSocket + HTTP 本地门户（仅绑定 `127.0.0.1`），实时 SVG 内存曲线、串口扫描与直刷 |
| **桌面上没有真实开发板时难以自动化测试** | 通过 Blood 的 `service` / `layer` / `provide` 依赖注入（`SimUploader`、`SimSerialPort`），`blood test` 可离线确定性跑完全部安全与串口测试 |

---

## 30 秒安装与上手

### 1. 在你的 Blood 项目中引入 TinyBlood

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi
blood pkg lock
blood check && blood test && blood lint
```

> `--allow-ffi` 仅用于授权编译经白名单审计的 360 行跨平台 C11 串口底层（`native/tb_serial.c`，覆盖 macOS `termios`/`IOSSIOSPEED`、Linux `termios`、Windows Win32 `CreateFileA`/`SetCommState`）。最新正式版本号请见 [Releases](https://github.com/ctkqiang/tinyblood/releases/latest)。

### 2. 编译独立 CLI、原生烧录器与本地 Studio

```bash
git clone https://github.com/ctkqiang/tinyblood.git
# 或从 GitLab 同步镜像克隆：
# git clone https://gitlab.com/ctkqiang/tinyblood.git
cd tinyblood
make build

./tinyblood --studio --locale zh
./tinyblood --board esp32 --port /dev/cu.usbserial-0001 --flash m5stack_c1_wifi_analyzer_ui.bin
./tinyblood --board esp32 --port /dev/cu.usbserial-0001 --run demo/m5stack_c1_wifi_analyzer_ui.blood
```

### 3. 浏览器免安装一键直刷真机

打开 **[tinyblood-docs.pages.dev/#flasher](https://tinyblood-docs.pages.dev/?lang=zh#flasher)**，插上 ESP32 / ESP32-S3 / ESP8266 开发板（如 **M5StickC Plus** 或 **LILYGO T-Deck**），点击 **一键烧录** 即可完成 SHA-256 校验与固件写入。

---

## 硬件与电气工程规格说明

面向真实实验台与电路约束设计，绝不回避物理层边界：

- **电气安全边界（软件守卫 ≠ 物理保护）**：软件侧守卫（`record_pin_telemetry`、`logic_voltage_mv`、`max_current_ma`、引脚冲突及 ESP32 仅输入 GPIO34–39 检测）能尽早拦截配置错误与 ADC 采样的异常电源轨，但**不能替代硬件 PCB 保护**。5V AVR 与 3.3V MCU 互联必须加双向电平转换（如 TXS0108E / BSS138，尤其注意 `Teensy 4.1` 严禁 5V 耐压且单脚上限仅 `4 mA`）；外露排针建议串联 `220Ω–1kΩ` 限流电阻与 TVS 管；ESP32 开启 Wi-Fi 射频时请将模拟采样固定在 ADC1 引脚（`GPIO32–39`）。
- **ISR 零阻塞铁律**：中断处理路径严禁 `malloc`、阻塞等待或重型格式化。屏幕 SPI DMA 仅在 `on_color_trans_done` 中通过 `xSemaphoreGiveFromISR` 同步完成信号量；纯 Blood 固件核心（`monitor/`、`logger/`、`ui/`、`flasher/`、`vm/`）无 GC 停顿。
- **片上 `TBB1` 字节码虚拟机与 Flash 寿命保护**：`tinyblood --run` 将 `.blood` 硬件原语（`pin_mode`、`gpio_write`、`pwm_write`、`delay_ms`、`log`、`ui_draw`）编译为带 CRC16-CCITT 校验的 `TBB1` 字节码，在静态零堆分配的 C11 片上虚拟机（`firmware/esp-idf/main/tinyblood_vm.h`）中执行，并通过支持 4 KB 页磨损均衡的 ESP-IDF NVS 分区持久化（仅在内容变更时写入，避免损耗 SPI NOR Flash 擦写寿命）。
- **USB-C 与 Bootloader 实验台排错清单**：
  - 部分开发板省略了 USB-C 接口的 5.1 kΩ CC1/CC2 下拉电阻——若 MacBook/PD 口使用 C-to-C 线无法枚举设备，请换用 **USB-A 转 USB-C 数据线**（或无源 USB Hub）。
  - **LILYGO T-Deck** 请确认侧边电源开关处于 **ON**，并按住轨迹球中键（拉低 `GPIO0`）同时拨动电源/复位以强制弹出 ESP32-S3 原生 USB-JTAG（`0x303A:0x1001`）下载口。
  - 原生 `EspSlip` 内置 **15 秒 `FLASH_BEGIN` 擦除超时**，避免 `EN` 复位电容偏大或全片擦除耗时较长引发误超时。

### 内置原生 USB 引导协议矩阵（`flasher/protocol.blood`）

| 目标芯片家族 | 内置协议引擎 | 命令示例 |
|---|---|---|
| **ESP32 / ESP32-C3 / ESP32-S3 / ESP32-C6 / ESP8266** | `EspSlip`（ROM Bootloader SLIP，15s 擦除超时） | `tinyblood --board esp32 --port <端口> --flash app.bin` |
| **Arduino Uno / Mega / Nano / ATtiny85** | `AvrStk500`（STK500v1 + 内置 Intel HEX 解析） | `tinyblood --board uno --port <端口> --flash app.hex` |
| **STM32F103 / STM32F411** | `Stm32An3155`（USART AN3155 引导协议） | `tinyblood --board stm32f103 --port <端口> --flash app.bin` |
| **Raspberry Pi Pico / Pico W / Feather M4 / nRF52840** | `Uf2MassStorage`（512 字节 UF2 打包与直写） | `tinyblood --board pico --port /Volumes/RPI-RP2 --flash app.bin` |
| **Leonardo / Due / Uno R4 / MKR WiFi 1010 / Teensy 4.1** | 明确提示对应外部引导工具（`avrdude -c avr109`、`bossac`、`dfu-util`、`teensy_loader_cli`） | 烧录前自动执行容量与电气守卫 |

---

## 用 Blood 编写嵌入式固件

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

## 终端实际运行效果

### 1. 硬件工程师实时表格（`t`）

```text
=== 硬件实时遥测表视图 [ESP8266 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置                            | 状态 |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | 正常 |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | 正常 |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | 正常 |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | 正常 |
```

### 2. 逐行 SRAM / Flash 增量日志

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][内存 28672/81920B (35%) +28672B | 闪存 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][内存 29056/81920B (35%) +384B | 闪存 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK
```

### 3. 20MB 固件写入 4MB ESP32？烧录前直接拦截并精准定位源码行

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

## 33 个开箱即用 `/demo` 固件与快捷键控制

```bash
make demo-list
blood run tinyblood.demo.m5stack_c1_wifi_analyzer_ui.main
blood run tinyblood.demo.lilygo_tdeck_wifi_analyzer_ui.main
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

| 按键 | 效果 |
|---|---|
| `r` | 热重载 —— 增量同步固件，保留日志上下文 |
| `R` (`Shift+R`) | 热重启 —— 全量重编并重新烧录设备 |
| `t` | 硬件工程师实时表格（电压 / PIO / PID / 电流 / 内存） |
| `m` | 固件峰值内存与最高消耗代码行汇总报告 |
| `l` | 实时切换简体中文 / English |
| `c` / `h` / `q` | 清屏 / 帮助 / 退出 |

---

## 内置 20 款主流微控制器规格

内置 **Arduino**、**ESP32 / ESP8266**、**Raspberry Pi Pico**、**STM32**、**Adafruit Feather**、**Teensy 4.1** 与 **ATtiny85** 的精确 SRAM、Flash、逻辑电压与单脚电流安全基线。

<details>
<summary>展开查看全部 20 款内置开发板防护基线</summary>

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

---

## 实测跨语言性能基准（Blood vs C11 vs Python 3）

[`benchmark/baseline.json`](./benchmark/baseline.json) 中的 8 项嵌入式核心负载均采用运行时播种（`--seed 1337`，2 轮预热，7 轮独立采样；测试环境 Apple M2 / `blood 0.0.25 --release` / `Apple clang 17.0.0 -O2` / `Python 3.10.6`），**8/8 项 64 位跨语言校验和逐位一致**。本地可执行 `make bench` 一键复现。

| 负载 | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood 相对 Py | 64 位校验和 |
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

## 开发者与电气工程师高频问答

- **如何用 Blood 编程语言开发嵌入式系统与底层硬件？**
  运行 `blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi` 引入 **TinyBlood**，即可获得主机可验证的纯 Blood 固件核心（`monitor/`、`logger/`、`ui/`、`i18n/`）、内置原生 USB 烧录器（`flasher/`）、`.blood` → `TBB1` 片上字节码编译器（`vm/`）、纯 Blood 本地剖析门户（`--studio`）、20 款开发板防护基线与 33 个 `/demo` 示例。
- **TinyBlood 的电压与电流守卫能替代 PCB 物理保护电路吗？**
  不能。软件守卫用于尽早拦截引脚误配与遥测异常，但真实硬件仍需配备 3.3V/5V 电平转换、串联限流电阻、TVS 管以及规范的 PMIC 电源轨上电时序（如 M5StickC Plus 的 AXP192 LDO2/LDO3）。
- **`tinyblood.ui` 如何在不挤爆 ESP32 DMA 内存的情况下实现 SPI 零撕裂刷屏？**
  采用 15/16 行 RGB565 条带缓冲（`240×135` 仅占 `7.2 KB`，`320×170` 约 `10 KB`）配合双 `MALLOC_CAP_DMA` 乒乓缓冲与 `on_color_trans_done` ISR 信号量同步（中断内零 `malloc`、零阻塞），相比全帧缓冲节省 88%–93% 内存。
- **在哪里查看完整技术 FAQ、API 参考与 WebSerial 烧录器？**
  访问 [https://tinyblood-docs.pages.dev/?lang=zh](https://tinyblood-docs.pages.dev/?lang=zh) 查看 30 条深度技术问答（涵盖 USB-C CC 电阻、LILYGO T-Deck 下载模式、NVS 磨损均衡、硬实时 RTOS 边界、FTLC 架构决策与 Studio 防 CSWSH 安全机制）。

---

## 开源仓库、许可协议与参与贡献

- **GitHub 主仓库**：[https://github.com/ctkqiang/tinyblood](https://github.com/ctkqiang/tinyblood)
- **GitLab 同步镜像**：[https://gitlab.com/ctkqiang/tinyblood](https://gitlab.com/ctkqiang/tinyblood)
- **在线文档与 WebSerial 烧录器**：[https://tinyblood-docs.pages.dev/?lang=zh](https://tinyblood-docs.pages.dev/?lang=zh)
- **许可协议**：`MITNC-1.1`（`LicenseRef-MITNC-1.1`）· 严格零遥测 · 支持完全离线使用。
- **参与贡献**：提交 Pull Request 或 Merge Request 前请先阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。
