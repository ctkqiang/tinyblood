<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood">
    <img src="./docs/public/images/og-card.jpg" width="100%" alt="TinyBlood — 面向 Blood 编程语言的嵌入式系统、原生烧录器与硬件工程开发包" />
  </a>
</p>

<h1 align="center">TinyBlood</h1>

<p align="center">
  <strong>面向 Blood 编程语言的电气级嵌入式系统 SDK、原生 USB 直连烧录器、片上字节码虚拟机与硬件遥测工作台</strong>
</p>

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitHub-ctkqiang%2Ftinyblood-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub 主仓库" /></a>
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/GitLab-ctkqiang%2Ftinyblood-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab 同步镜像" /></a>
  <a href="https://gitee.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Gitee-ctkqiang%2Ftinyblood-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee 同步镜像" /></a>
  <a href="https://gitea.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/Gitea-ctkqiang%2Ftinyblood-609926?style=for-the-badge&logo=gitea&logoColor=white" alt="Gitea 同步镜像" /></a>
  <a href="https://tinyblood-docs.pages.dev/?lang=zh"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E6%96%87%E6%A1%A3-%E4%B8%8E%20WebSerial%20%E7%83%A7%E5%BD%95%E5%99%A8-dc2626?style=for-the-badge&logo=googlechrome&logoColor=white" alt="在线文档与 WebSerial 烧录器" /></a>
  <a href="https://github.com/ctkqiang/tinyblood/releases/latest"><img src="https://img.shields.io/github/v/release/ctkqiang/tinyblood?style=for-the-badge&label=Release&color=0f172a" alt="最新正式版" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%E6%94%AF%E6%8C%81%E8%8A%AF%E7%89%87-20%20MCUs-059669?style=flat-square" alt="20 款开发板" />
  <img src="https://img.shields.io/badge/%E5%9B%BA%E4%BB%B6%E7%A4%BA%E4%BE%8B-33%20%E4%B8%AA-0284c7?style=flat-square" alt="33 个示例固件" />
  <img src="https://img.shields.io/badge/%E5%8D%95%E5%85%83%E6%B5%8B%E8%AF%95-71%20%E9%A1%B9%E9%80%9A%E8%BF%87-16a34a?style=flat-square" alt="71 项 Blood 单元测试" />
  <img src="https://img.shields.io/badge/%E5%9F%BA%E5%87%86%E6%A0%A1%E9%AA%8C-12%2F12%20Checksum%20%E4%B8%80%E8%87%B4-7c3aed?style=flat-square" alt="12/12 校验和一致" />
  <img src="https://img.shields.io/badge/%E5%AE%BF%E4%B8%BB%E7%B3%BB%E7%BB%9F-macOS%20%7C%20Linux%20%7C%20Windows-2563eb?style=flat-square" alt="跨平台支持" />
  <img src="https://img.shields.io/badge/License-MITNC--1.1-dc2626?style=flat-square" alt="MITNC-1.1" />
  <img src="https://img.shields.io/badge/%E9%81%A5%E6%B5%8B%E6%95%B0%E6%8D%AE-%E9%9B%B6%E9%87%87%E9%9B%86-18181b?style=flat-square" alt="零遥测" />
</p>

<p align="center">
  <a href="./README.md">English</a>
  &nbsp;·&nbsp;
  <strong>简体中文</strong>
  &nbsp;·&nbsp;
  <a href="#真机实测验证">真机实测</a>
  &nbsp;·&nbsp;
  <a href="#核心能力全景展示">核心能力</a>
  &nbsp;·&nbsp;
  <a href="#系统架构与模块边界">系统架构</a>
  &nbsp;·&nbsp;
  <a href="#快速上手">快速上手</a>
  &nbsp;·&nbsp;
  <a href="#硬件与电气工程参考手册">电气参考</a>
  &nbsp;·&nbsp;
  <a href="#tbb1-片上字节码虚拟机与帧格式">TBB1 虚拟机</a>
  &nbsp;·&nbsp;
  <a href="#实测跨语言性能基准">实测基准</a>
  &nbsp;·&nbsp;
  <a href="#开发者与电气工程师高频问答">技术 FAQ</a>
</p>

---

> **为什么需要 TinyBlood？** 嵌入式团队至今仍在 Arduino IDE、PlatformIO、`esptool.py`、`avrdude` 之间疲于奔命；传统纯文本串口日志看不到引脚电压和电流，一旦撑爆 2 KB 或 80 KB 内存只能靠猜。
>
> **TinyBlood** 将整套嵌入式研发链路收敛为一个经过安全审计的开源 Blood 包（`MITNC-1.1` 协议，严格零遥测）：内置 **20 款微控制器硬件防护基线**、**ELF32/64 与 BIN 烧录前溢出/过压拦截**、**原生 USB 直连烧录器（`--flash`）**、**片上 `TBB1` 字节码虚拟机（`--run`）**、**纯 Blood 本地性能分析面板（`--studio`）**、**双 DMA 条带屏幕 UI（`tinyblood.ui`）**以及 **Chrome/Edge 免安装 WebSerial 烧录器**。

---

## 真机实测验证

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/public/images/m5stickc-plus-live-demo.jpg" width="100%" alt="M5StickC Plus 1.1 真机运行 TinyBlood 240x135 ST7789V2 WiFi 分析器 UI 实拍" />
      <p align="center"><sub><strong>M5StickC Plus 1.1：</strong><code>ESP32-PICO 4 MB</code> · <code>1.14 寸 240×135 ST7789V2</code> · <code>AXP192</code>，经由 WebSerial 直刷实机运行 2.4 GHz WiFi 分析器 UI（<code>12 AP | 192KB</code>）。</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/public/images/lilygo-tdeck-live-demo.jpg" width="100%" alt="LILYGO T-Deck 真机运行 TinyBlood 320x240 ST7789 WiFi 分析器 UI 实拍" />
      <p align="center"><sub><strong>LILYGO T-Deck：</strong><code>ESP32-S3 16 MB</code> · <code>2.8 寸 320×240 ST7789</code> · QWERTY 键盘与轨迹球，经由 WebSerial 直刷实机运行 2.4 GHz WiFi 分析器 UI（<code>8 AP | 232KB</code>）。</sub></p>
    </td>
  </tr>
</table>

| 真机实测验证项 | M5StickC Plus 1.1（`ESP32-PICO`） | LILYGO T-Deck（`ESP32-S3`） |
|---|---|---|
| **实测物理开发板** | `ESP32-PICO 4 MB` · FTDI `0x0403:0x6001` · `AXP192`（`I2C 0x34`） | `ESP32-S3 16 MB` · 原生 USB-JTAG `0x303A:0x1001` · QWERTY 与轨迹球 |
| **实时射频与堆内存** | 2.4 GHz 主动热点扫描（`12 AP \| 192KB` 空闲堆）、RSSI 条与信道标识 | 2.4 GHz 主动热点扫描（`8 AP \| 232KB` 空闲堆）、RSSI 条与信道标识 |
| **显示管线硬件校准** | `240×135` ST7789V2 · `SPI2_HOST @ 20 MHz`，`MADCTL=0x60`，偏移 `+40/+53` | `320×240` ST7789 · `SPI2_HOST @ 40 MHz`，`GPIO10` 电源与 `GPIO42` 背光 |
| **DMA 条带显存开销** | **7.2 KB**（`240 × 15 × 2 B`）对比全帧 `64.8 KB` —— **节省 88.9%** | **10.0 KB**（`320 × 16 × 2 B`）对比全帧 `153.6 KB` —— **节省 93.3%** |
| **零撕裂 ISR 同步** | 双 `MALLOC_CAP_DMA` 乒乓条带缓冲 + `on_color_trans_done`（`xSemaphoreGiveFromISR`，中断内零 `malloc`） | 双 `MALLOC_CAP_DMA` 乒乓条带缓冲 + `on_color_trans_done`（`xSemaphoreGiveFromISR`，中断内零 `malloc`） |
| **固件供应链完整性** | 内容哈希固件产物，写入芯片前强制执行 SHA-256 摘要校验 | 内容哈希固件产物，写入芯片前强制执行 SHA-256 摘要校验 |

---

## 核心能力全景展示

<table>
  <tr>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/hardware-telemetry.png" width="100%" alt="TinyBlood 逐行 SRAM/Flash 内存分析、10 列引脚电压表与烧录前安全守卫" />
    </td>
    <td width="50%" valign="top">
      <h3>1. 逐行内存增量剖析与电气安全守卫</h3>
      <p>纯文本日志无法反映硬件电路状态。TinyBlood 为每条固件日志绑定正负字节级 SRAM/Flash 变化，并支持按 <code>t</code> 一键展开 10 列实时电气表。</p>
      <ul>
        <li><strong>ELF32/64 与 BIN 自动解析（<code>--image</code>）</strong>：自动读取 <code>PT_LOAD</code> 段头，将只读/可执行段计入 Flash，将可写段（PF_W）计入 SRAM。</li>
        <li><strong>烧录前 + 运行时双重拦截</strong>：阻断超限固件（如 20 MB 刷向 4 MB ESP32），并标出 <code>OVER-V!</code>、<code>max_current_ma</code> 超流、引脚模式冲突与 ESP32 仅输入 <code>GPIO34–GPIO39</code> 误配，精确指向 <code>file:line</code>。</li>
        <li><strong>长稳运行零内存泄漏</strong>：内置有界环形保留与 1024 B UART 单行截断，支持 JSON/CSV 导出与事件溯源离线回放。</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>2. 原生 USB 直连烧录、纯 Blood Studio 与浏览器 WebSerial</h3>
      <p>无需安装 Arduino IDE、PlatformIO、<code>esptool.py</code> 或 <code>avrdude</code> —— 终端 CLI、本地可视化分析面板与浏览器三端均可直接刷机。</p>
      <ul>
        <li><strong>原生 USB 烧录器（<code>--flash</code>）</strong>：纯 Blood 实现 <code>EspSlip</code>、<code>AvrStk500</code>（含 Intel HEX 解析）、<code>Stm32An3155</code> 与 <code>Uf2MassStorage</code>，底层仅需 360 行跨平台 C11 串口层。</li>
        <li><strong>纯 Blood 本地 Studio（<code>--studio</code>）</strong>：零前端框架依赖的 RFC 6455 WebSocket + HTTP 服务，严格绑定 <code>127.0.0.1</code>（会话令牌 + <code>Origin</code> 防 CSWSH），内置实时 SVG 内存曲线、串口扫描、引脚表与直刷。</li>
        <li><strong>免安装浏览器 WebSerial</strong>：USB 插入自动识别 VID:PID 与芯片型号，校验 SHA-256 摘要后直刷 ESP 系列并无缝切入实时串口台。</li>
      </ul>
    </td>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/webserial-ecosystem.jpg" width="100%" alt="TinyBlood 浏览器 WebSerial 烧录器与 20 款微控制器生态" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="middle">
      <img src="./docs/public/images/studio-portal.png" width="100%" alt="TinyBlood Studio 纯 Blood 本地硬件工作台实时 USB 遥测截图" />
    </td>
    <td width="50%" valign="top">
      <h3>3. 纯 Blood 本地硬件工作台（<code>./tinyblood studio</code>）</h3>
      <p>直接编译进同一个 <code>tinyblood</code> 可执行文件，零 Electron 与 Node.js 依赖，在 <code>127.0.0.1:4177</code> 提供带 256-bit 会话令牌保护的 RFC 6455 WebSocket + HTTP 工作台。</p>
      <ul>
        <li><strong>真实 USB 自动识别与实时遥测</strong>：原生串口自动连接开发板，实时绘制 SRAM 时间线曲线与引脚遥测表；未接入硬件时诚实显示空态，不伪造占位数据。</li>
        <li><strong>开发者串口台与全平台快捷键</strong>：支持时间戳（<code>TS</code>）、<code>HEX</code> 视图、<code>LF</code>/<code>CRLF</code> 换行、历史指令、JSON/CSV 导出以及 <code>1–4</code>、<code>r/R</code>、<code>s</code>、<code>p</code>、<code>c</code>、<code>/</code>、<code>?</code> 快捷键。</li>
        <li><strong>可选跨网分享（<code>--share</code>）</strong>：自动通过 Cloudflare Quick Tunnel 提供临时 HTTPS/<code>wss://</code> 访问，严格锁定会话 <code>Origin</code> 与 256-bit 令牌。</li>
      </ul>
    </td>
  </tr>
</table>

---

## 系统架构与模块边界

```mermaid
flowchart LR
    SRC[".blood 源码 / .elf / .bin / .hex"] --> GUARD["烧录前与运行时硬件守卫<br/>ELF PT_LOAD · SRAM/Flash · 3.3V/5V · mA · GPIO34-39"]
    GUARD --> F1["原生 USB 烧录器 (--flash)<br/>EspSlip · AvrStk500 · Stm32An3155 · UF2"]
    GUARD --> F2["片上字节码运行 (--run)<br/>TBB1 编译器 · CRC16-CCITT · NVS 虚拟机"]
    GUARD --> F3["TinyBlood Studio (--studio)<br/>纯 Blood 127.0.0.1 WebSocket 面板"]
    GUARD --> F4["浏览器 WebSerial<br/>Chrome/Edge 免安装 + SHA-256 校验"]
    F1 --> HW["20 款主流微控制器<br/>ESP32 · ESP8266 · Arduino · RP2040 · STM32 · Feather · Teensy · AVR"]
    F2 --> HW
    F3 --> HW
    F4 --> HW
    HW --> TEL["实时硬件工程遥测<br/>逐行内存增量 · 10 列引脚电压电流表 · r 热重载"]
```

### 仓库目录与主机/目标机分层地图

TinyBlood 严格贯彻**主机可验证的纯 Blood 核心层**与**极薄 C11 / ESP-IDF 硬件边界层**分离原则：

| 目录 | 核心源码文件 | 运行边界 | 工程职责 |
|---|---|---|---|
| `monitor/` | `board.blood`、`session.blood`、`serial.blood` | 纯 Blood（主机可验证） | 20 款芯片防护规格、事件溯源 `MonitorSession`、ELF32/64 解析、`Uploader`/`SerialPort` 依赖注入接口 |
| `logger/` | `logger.blood`、`memory.blood`、`diagnostic.blood` | 纯 Blood（主机可验证） | 逐行 SRAM/Flash 字节增量、10 列硬件表格渲染、`file:line` 源码指针诊断 |
| `ui/` | `components.blood`、`layout.blood`、`display.blood`、`theme.blood`、`animation.blood`、`runtime.blood` | 纯 Blood（主机可验证） | 声明式 Material 风格组件、15/16 行条带 SRAM 估算、FNV-1a 脏帧跳过、±25 lux 迟滞深浅色与 PWM 调光 |
| `flasher/` | `protocol.blood`、`transport.blood` | 纯 Blood + C11 串口层 | 原生 `EspSlip`、`AvrStk500`（含 Intel HEX）、`Stm32An3155`、`Uf2MassStorage` 与诚实的 `ExternalBootloader` 标识 |
| `vm/` | `bytecode.blood`、`compiler.blood`、`pusher.blood` | 纯 Blood → 片上 VM | 将 `.blood` 硬件原语编译为带 CRC16-CCITT 校验的 `TBB1` 字节码并经 USB 写入 NVS |
| `studio/` | `server.blood`、`ws.blood`、`api.blood`、`portal.blood` | 纯 Blood（`127.0.0.1`） | 零外部框架 HTTP + RFC 6455 WebSocket 本地剖析面板，提供实时 SVG 曲线与中英双语界面 |
| `native/` | `tb_serial.c`（约 360 行） | 白名单审计 C11 层 | 跨平台系统串口调用（macOS `termios`/`IOSSIOSPEED`、Linux `termios`、Windows Win32 `CreateFileA`） |
| `firmware/` | `esp-idf/`（`tinyblood_lcd.h`、`tinyblood_vm.h`、`tinyblood_firmware.c`）、`esp8266-rtos/`、`baremetal/` | 片上 C11 / HAL | 硬实时 ISR、双 DMA ST7789V2 驱动、AXP192 上电时序、零堆分配 `TBB1` 虚拟机、AVR/ARM 固件目标 |
| `i18n/` | `i18n.blood` | 纯 Blood | 简体中文（`zh`）/ 英文（`en`）实时切换（按 `l`） |
| `demo/` | 33 个可运行 `.blood` 固件示例 | 纯 Blood + 片上固件 | M5StickC Plus / C1 与 LILYGO T-Deck WebServer + WiFi UI、BLE、LoRa、CAN、PID、音频 FFT、BMS |
| `benchmark/` | `run.py`、`baseline.json`、Blood/C11/Python 套件 | 主机基准校验 | 12 项运行时播种嵌入式负载，强制 64 位跨语言校验和逐位一致 |
| `test/` | 71 项 Blood 单元测试 + C11 VM 冒烟 + 模糊测试 | 主机确定性验证 | 借助 `SimUploader` 与 `SimSerialPort` 实现免硬件确定性回归测试 |

---

## 嵌入式工具链能力对比

| 工程能力 | TinyBlood | Arduino IDE | PlatformIO | MicroPython |
|---|---|---|---|---|
| **单包安装（免重型 IDE / 免手配 LLVM）** | **原生内置** | 需装 IDE + 板卡包 | 需 Python + 平台工具链 | 需先刷写解释器 |
| **工具链内置原生 USB 直连烧录器** | **内置（`--flash`）** | 依赖外部工具 | 封装外部工具 | 依赖外部工具 |
| **逐行 SRAM / Flash 字节增量剖析** | **每条日志附带** | 仅编译总量 | 仅链接期总量 | 需手动 `gc.mem_free()` |
| **实时 10 列 PIN / PIO / PID / 电压 / 电流表** | **按 `t` 实时表格** | 无 | 无 | 无 |
| **烧录前 ELF/BIN 溢出与 3.3V 过压 `file:line` 拦截** | **源码指针拦截** | 无过压守卫 | 仅 Flash 大小检查 | 运行时崩溃 |
| **免 Electron/Node 的本地可视化性能面板** | **纯 Blood `--studio`** | 仅简易曲线图 | 需额外插件 | 需第三方工具 |
| **浏览器 WebSerial 一键烧录 + 实时串口台** | **文档页直接内置** | 无 | 无 | 需第三方工具 |
| **免真实开发板的确定性单元测试** | **原生 `blood test`** | 难以模拟 | 需额外配置 Unity | 强依赖真机 |

---

## 快速上手

### 作为 Blood 依赖包引入

```bash
blood new my-firmware && cd my-firmware
blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi
blood pkg lock
```

`--allow-ffi` 用于允许 `blood build` 直接编译 360 行跨平台 C11 串口层（`native/tb_serial.c`），无需额外构建工具。

### 本地编译与测试

```bash
git clone https://github.com/ctkqiang/tinyblood.git
# 同步镜像：https://gitlab.com/ctkqiang/tinyblood.git | https://gitee.com/ctkqiang/tinyblood.git | https://gitea.com/ctkqiang/tinyblood.git
cd tinyblood
blood check && blood lint && blood test
make build
```

### 监视器、Studio 与原生 USB 烧录

```bash
# 交互式串口监视器（t 硬件表 / m 内存报告 / r/R 热重载重启 / w 打开 Studio）
./tinyblood --board esp32 --locale zh

# 本地硬件剖析与直连烧录门户（127.0.0.1:4177，256-bit 令牌，USB 实时自动识别）
./tinyblood studio

# 可选：通过 Cloudflare Quick Tunnel 分享当前本地 Studio 会话
./tinyblood studio --share

# 原生 USB 二进制烧录（SLIP / STK500 / AN3155 / UF2）
./tinyblood flash m5stack_c1_wifi_analyzer_ui.bin --board esp32 --port /dev/cu.usbserial-0001

# 编译 .blood -> TBB1 字节码并写入片上 NVS 虚拟机
./tinyblood run demo/m5stack_c1_wifi_analyzer_ui.blood --board esp32 --port /dev/cu.usbserial-0001
```

在 Chrome/Edge 浏览器免安装烧录，请访问 **[tinyblood-docs.pages.dev/#flasher](https://tinyblood-docs.pages.dev/?lang=zh#flasher)**。

---

## 硬件与电气工程参考手册

面向真实硬件实验室与电路约束编写——所有引脚、时序、显存换算与物理边界均来自源码实测。

### 1. 已验证的硬件引脚与显示总线对照表（`firmware/esp-idf/main/tinyblood_lcd.h`）

| 硬件子系统 | M5StickC Plus 1.1（`TINYBLOOD_UI_PANEL=1`） | LILYGO T-Deck（`TINYBLOOD_UI_PANEL=2`） |
|---|---|---|
| **主控芯片与 USB 接口** | `ESP32-PICO (4 MB)` · FTDI `0x0403:0x6001` | `ESP32-S3 (16 MB)` · 原生 USB-JTAG `0x303A:0x1001` |
| **屏幕面板与分辨率** | `1.14 寸 ST7789V2` · `240×135`（`MADCTL=0x60`，偏移 `+40/+53`） | `2.8 寸 ST7789` · `320×240`（横屏） |
| **SPI 总线与像素时钟** | `SPI2_HOST` · `20 MHz`（`SCLK=13`、`MOSI=15`、`DC=23`、`CS=5`、`RST=18`） | `SPI2_HOST` · `40 MHz`（`SCLK=40`、`MOSI=41`、`MISO=38`、`DC=11`、`CS=12`） |
| **电源轨与背光控制** | `AXP192` PMIC 挂载 `I2C0` `0x34`（`SDA=21`、`SCL=22`，`LDO2`/`LDO3` 寄存器 `0x28`/`0x12`） | 外设总电源使能 `GPIO10=HIGH`（50 ms 稳定延时）+ 背光 `GPIO42=HIGH` |
| **DMA 条带显存精确换算** | `240 × 15 × 2 B = 7,200 B`（**7.2 KB**，较 `64.8 KB` 全帧节省 **88.9%**） | `320 × 16 × 2 B = 10,240 B`（**10 KB**，较 `153.6 KB` 全帧节省 **93.3%**） |

### 2. 电气安全边界与硬实时 ISR 约束

- **软件守卫只能互补，绝不能替代物理 PCB 保护**：`record_pin_telemetry()`、`logic_voltage_mv`、`max_current_ma`、引脚冲突及 ESP32 仅输入 `GPIO34–GPIO39` 守卫在软件侧拦截误配与 ADC 异常采样，**无法抵御物理过压冲击**。
  - 5V AVR 与 3.3V MCU 互联必须加双向电平转换（`TXS0108E` / `BSS138`）。**Teensy 4.1 严禁 5V 耐压且单脚电流上限仅 `4 mA`。**
  - 外露 GPIO 排针建议串联 `220Ω–1kΩ` 限流电阻并加 TVS 管；ESP32 开启 Wi-Fi 射频时请将电源轨/电池电压采样固定在 **ADC1（`GPIO32–GPIO39`）**，避免与 Wi-Fi 占用 ADC2 冲突。
- **ISR 零阻塞铁律**：中断路径严禁 `malloc`、阻塞等待与重型格式化。屏幕 SPI DMA 回调严格通过 `on_color_trans_done` 内的 `xSemaphoreGiveFromISR` 同步；硬实时控制（PWM 定时器、CAN/I2C 中断、FreeRTOS 绑核任务）驻留在薄 C11/HAL 层，纯 Blood 核心层无 GC 停顿。
- **USB-C 与 Bootloader 实验台排错清单**：
  - **USB-C 5.1 kΩ CC 电阻坑**：部分开发板省略了 CC1/CC2 的 5.1 kΩ 下拉电阻，导致 MacBook / PD 端口用 C-to-C 线无法协商 5V 供电枚举——改用 **USB-A 转 USB-C 数据线**（或无源 USB Hub）即可识别。
  - **LILYGO T-Deck 下载模式**：确认侧边电源开关拨至 **ON**，按住轨迹球中键（拉低 `GPIO0`）再拨动电源或复位键，强制弹出 ESP32-S3 原生 ROM 下载口（`0x303A:0x1001`）。
  - **大电容复位与全片擦除**：原生 `EspSlip` 内置 **15 秒 `FLASH_BEGIN` 擦除超时**，保障大电容 `EN` 复位电路与全片擦除稳定完成。

### 3. 内置原生 USB 引导协议矩阵（`flasher/protocol.blood`）

| 目标芯片家族 | 内置协议引擎 | CLI 烧录命令示例 |
|---|---|---|
| **ESP32 / ESP32-C3 / ESP32-S3 / ESP32-C6 / ESP8266** | `EspSlip`（ROM Bootloader SLIP，15s 擦除超时） | `tinyblood --board esp32 --port <端口> --flash app.bin` |
| **Arduino Uno / Mega / Nano / ATtiny85** | `AvrStk500`（STK500v1 + 内置 Intel HEX 解析器） | `tinyblood --board uno --port <端口> --flash app.hex` |
| **STM32F103 / STM32F411** | `Stm32An3155`（USART AN3155 引导协议） | `tinyblood --board stm32f103 --port <端口> --flash app.bin` |
| **Raspberry Pi Pico / Pico W / Feather M4 / nRF52840** | `Uf2MassStorage`（512 字节 UF2 块打包与直写） | `tinyblood --board pico --port /Volumes/RPI-RP2 --flash app.bin` |
| **Leonardo / Due / Uno R4 / MKR 1010 / Teensy 4.1** | 明确标记 `ExternalBootloader`（`avr109`、`bossac`、`dfu-util`、`teensy_loader_cli`） | 烧录前自动执行容量与电气安全守卫 |

---

## `TBB1` 片上字节码虚拟机与帧格式

`tinyblood --run <file.blood>` 将受支持的 `.blood` 硬件原语编译为带 CRC 校验的确定性 `TBB1` 二进制镜像，运行于零堆分配的静态 C11 片上虚拟机（`firmware/esp-idf/main/tinyblood_vm.h`，单镜像上限 `4,108 B`），并通过具备 4 KB 页磨损均衡的 ESP-IDF NVS 分区持久化（掉电不丢，且仅在内容变化时写入）。

```text
字节偏移:  0    1    2    3    4       5          6..7           8..9           10..11          12 .. (12 + code_len - 1)
        +----+----+----+----+------+----------+--------------+--------------+---------------+----------------------------+
字段定义: | 'T'| 'B'| 'B'| '1'| Ver=1| board_id | insn_count   | code_len     | CRC16-CCITT   | 字节码载荷                  |
        +----+----+----+----+------+----------+--------------+--------------+---------------+----------------------------+
                                                (u16 小端)     (u16<=4096)    (多项式 0x1021)  (静态内存区，零 malloc)
```

| 操作码 | 助记符 | 硬件动作 | 操作码 | 助记符 | 硬件动作 |
|---|---|---|---|---|---|
| `0x00` | `TB_OP_NOP` | 空操作 / 对齐 | `0x06` | `TB_OP_LOG_TEXT` | 输出 UTF-8 串口遥测日志 |
| `0x01` | `TB_OP_GPIO_MODE` | 配置引脚方向 | `0x07` | `TB_OP_UI_CLEAR` | 清空条带画布（RGB565） |
| `0x02` | `TB_OP_GPIO_WRITE` | 输出数字引脚电平 | `0x08` | `TB_OP_UI_TEXT` | 绘制点阵文本 `(x, y, rgb565)` |
| `0x03` | `TB_OP_GPIO_TOGGLE` | 翻转锁存引脚状态 | `0x09` | `TB_OP_WIFI_SCAN` | 触发 2.4 GHz 热点扫描 |
| `0x04` | `TB_OP_PWM_WRITE` | 设置 PWM 占空比（`0–100%`） | `0x0A` | `TB_OP_LOOP_FOREVER` | 循环回跳 PC（看门狗安全） |
| `0x05` | `TB_OP_SLEEP_MS` | 让出时间片的 RTOS 延时（`ms`） | `0xFF` | `TB_OP_HALT` | 正常终止字节码执行 |

---

## 代码示例与终端实时效果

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

### 硬件工程师实时表格视图（`t`）

```text
=== 硬件实时遥测表视图 [ESP8266 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置                            | 状态 |
|----------|-------------|--------|----------|----------|----------|------------|----------|-------------------------------------|------|
| GPIO2    | LED_BUILTIN | 301    | OUTPUT   | 3.29V    | 6mA      | SCAN BLINK | 64B      | demo/esp8266_wifi_scanner.blood:169 | 正常 |
| TX0/IO1  | UART0_TX    | 302    | UART     | 3.30V    | 8mA      | 115200 8N1 | 256B     | demo/esp8266_wifi_scanner.blood:182 | 正常 |
| RF_2G4   | WIFI_STA    | 303    | RF_RX    | 3.27V    | 72mA     | CH 1..13   | 16384B   | demo/esp8266_wifi_scanner.blood:195 | 正常 |
| A0       | ADC0_VDD    | 304    | ADC      | 3.28V    | 1mA      | VDD 3.28V  | 32B      | demo/esp8266_wifi_scanner.blood:208 | 正常 |
```

### 逐行内存增量与烧录前溢出精准拦截

```text
[#1 10ms][INFO][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:222][内存 28672/81920B (35%) +28672B | 闪存 327680/4194304B (7%) +327680B] ESP8266 WiFi STA mode ready
[#2 16ms][DEBUG][esp8266-wifi-scanner demo/esp8266_wifi_scanner.blood:240][内存 29056/81920B (35%) +384B | 闪存 327680/4194304B (7%) +0B] AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK

[已拦截烧录：固件超出设备硬件内存上限]
!!! 致命错误：闪存容量溢出（设备无法承载该固件）
出错源码定位: camera-fw -> model_weights.blood:54
  54 | pub const WEIGHTS: [u8; 20971520] = load_blob()
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
实际占用 / 设备上限: 20.00 MB / 4.00 MB | 超出容量: +16.00 MB
警告：强行烧录将导致设备内存耗尽、无法正常运行甚至硬件异常，已阻止写入
```

| 监视器快捷键 | 功能说明 | 监视器快捷键 | 功能说明 |
|---|---|---|---|
| `r` | 热重载（增量同步并保留日志状态） | `m` | 峰值 SRAM/Flash 与最耗内存代码行汇总 |
| `R` (`Shift+R`) | 热重启（全量重编并复位重启） | `l` | 实时切换简体中文（`zh`）/ English（`en`） |
| `t` | 渲染实时 10 列硬件工程师电气表 | `p` / `c` / `h` / `q` | 暂停 / 清屏 / 帮助 / 退出 |

---

## 33 个内置 `/demo` 固件与 20 款支持芯片

```bash
make demo-list
blood run tinyblood.demo.m5stack_c1_wifi_analyzer_ui.main
blood run tinyblood.demo.lilygo_tdeck_wifi_analyzer_ui.main
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

<details>
<summary><strong>展开查看全部 20 款内置 MCU 防护基线（<code>monitor/board.blood</code>）</strong></summary>

| Target | 开发板 | 架构 | SRAM | Flash | 逻辑电压 | 单脚最大电流 |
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

## 实测跨语言性能基准

[`benchmark/baseline.json`](./benchmark/baseline.json) 中的每一项数据均采用运行时动态播种（`--seed 1337`，2 轮预热，7 轮独立采样；平台 Apple M2 / Darwin arm64 / `blood 0.0.25 --release` / `Apple clang 17.0.0 -O2` / `Python 3.10.6`），内置防常量折叠屏障并强制 **12/12 项 64 位跨语言校验和逐位一致**。本地运行 `make bench` 即可复现。

| 嵌入式核心负载 | Blood (`--release`) | C11 (`-O2`) | Python 3 | Blood 相对 Py | Blood 相对 C11 | 64 位校验和 |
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

> **诚实说明测试边界：** 上述基准衡量的是宿主机编译后的核心固件逻辑吞吐（安全守卫扫描、遥测格式化、CRC16-CCITT、SLIP 编解码、UF2 打包、ELF32 解析），并非虚构的片上单周期计数。Blood `--release` 在 6/12 项上快于 C11 `-O2`（C11 在另外 6/12 项领先），并在全部 12/12 项上大幅领先 Python 3（`5.3×–303.0×`）。

---

## AI Agent Skills（`skills/tinyblood`）

内置符合开放标准的双语 Agent 技能包，一键接入 **11 款主流 AI 编程工具**（OpenCode、Trae、Antigravity、Kiro CLI、Hermes Agent、Cursor、Codex、Windsurf、Cline、GitHub Copilot），让 AI 严格遵守 Blood 语法铁律与硬件防护规范：

```bash
npx skills add ctkqiang/tinyblood --skill tinyblood
# 或本地一键安装：
./skills/install.sh
```

---

## 开发者与电气工程师高频问答

<details open>
<summary><strong>TinyBlood 的 3.3V/5V 电压与电流守卫能替代 PCB 物理保护电路吗？</strong></summary>

不能。软件守卫用于在代码与遥测阶段尽早拦截引脚误配、过流估算与异常电源轨，绝不能取代物理 3.3V/5V 电平转换（`TXS0108E`/`BSS138`）、`220Ω–1kΩ` 串联限流电阻、TVS 管以及规范的 PMIC 上电时序（如 M5StickC Plus 的 `AXP192` `LDO2`/`LDO3`）。

</details>

<details>
<summary><strong>如何在不挤爆 DMA 内存的前提下驱动 240×135 / 320×240 RGB565 SPI 屏幕并消除撕裂？</strong></summary>

采用双 `MALLOC_CAP_DMA` 15/16 行条带缓冲（`240×135` 仅占 `7.2 KB`，`320×170` 约 `10 KB`，较全帧节省 88%–93% 内部 SRAM），配合 `on_color_trans_done` ISR 回调中的二值信号量（`xSemaphoreGiveFromISR`，中断内零 `malloc`、零阻塞）完成乒乓同步。

</details>

<details>
<summary><strong>为什么 LILYGO T-Deck 或 ESP32-S3 插上电脑检测不到串口？</strong></summary>

优先排查三项硬件问题：（1）部分开发板省略 5.1 kΩ USB-C CC 下拉电阻，请换用 **USB-A 转 USB-C 数据线**而非 C-to-C 直连线；（2）LILYGO T-Deck 需确认侧边电源开关为 **ON**，并按住轨迹球中键（`GPIO0`）同时拨动电源/复位键以进入 ESP32-S3 ROM 下载口（`0x303A:0x1001`）；（3）关闭其他独占串口的监视器或终端窗口。

</details>

<details>
<summary><strong><code>tinyblood --studio</code> 不依赖 Electron 或 Node.js，本地 WebSocket 安全吗？</strong></summary>

`--studio` 是 100% 纯 Blood 实现的 HTTP + RFC 6455 WebSocket 服务，直接编译进同一个 `tinyblood` 二进制中；它严格仅监听 `127.0.0.1`（不暴露局域网/公网），每次启动生成随机会话令牌并校验 HTTP `Origin` 头以防御跨站 WebSocket 劫持（CSWSH）。

</details>

<details>
<summary><strong>在哪里阅读全部 30 条深度技术问答（含 FTLC 架构决策、NVS 磨损均衡与硬实时 RTOS 边界）？</strong></summary>

请访问交互式文档站 **[https://tinyblood-docs.pages.dev/?lang=zh#faq](https://tinyblood-docs.pages.dev/?lang=zh#faq)**。

</details>

---

## 开源仓库、许可协议与参与贡献

<p align="center">
  <a href="https://github.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/%E4%B8%BB%E4%BB%93%E5%BA%93-GitHub%20%E2%86%92-181717?style=for-the-badge&logo=github" alt="GitHub 主仓库" /></a>
  &nbsp;
  <a href="https://gitlab.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/%E5%90%8C%E6%AD%A5%E9%95%9C%E5%83%8F-GitLab%20%E2%86%92-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white" alt="GitLab 同步镜像" /></a>
  &nbsp;
  <a href="https://gitee.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/%E5%9B%BD%E5%86%85%E9%95%9C%E5%83%8F-Gitee%20%E2%86%92-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee 同步镜像" /></a>
  &nbsp;
  <a href="https://gitea.com/ctkqiang/tinyblood"><img src="https://img.shields.io/badge/%E5%BC%80%E6%BA%90%E9%95%9C%E5%83%8F-Gitea%20%E2%86%92-609926?style=for-the-badge&logo=gitea&logoColor=white" alt="Gitea 同步镜像" /></a>
  &nbsp;
  <a href="https://tinyblood-docs.pages.dev/?lang=zh"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E6%96%87%E6%A1%A3-tinyblood--docs.pages.dev-dc2626?style=for-the-badge" alt="在线文档" /></a>
</p>

- **GitHub 主仓库**：[https://github.com/ctkqiang/tinyblood](https://github.com/ctkqiang/tinyblood)
- **GitLab 同步镜像**：[https://gitlab.com/ctkqiang/tinyblood](https://gitlab.com/ctkqiang/tinyblood)
- **Gitee 同步镜像**：[https://gitee.com/ctkqiang/tinyblood](https://gitee.com/ctkqiang/tinyblood)
- **Gitea 同步镜像**：[https://gitea.com/ctkqiang/tinyblood](https://gitea.com/ctkqiang/tinyblood)
- **许可协议**：**MIT + No Capture License（`MITNC-1.1` / `LicenseRef-MITNC-1.1`）** —— 严格零遥测、支持完全离线使用、坚定站在开源社区一边。
- **参与贡献**：欢迎提交 Pull Request 或 Merge Request！提交前请先阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md) 与 [`SECURITY.md`](./SECURITY.md)。
