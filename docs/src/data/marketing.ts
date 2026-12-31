import type { Locale } from "@/data/content";
import { OPEN_SOURCE_STANCE_FAQ, type StanceLink } from "@/data/stance";

export interface MetricHighlight {
  value: string;
  labelZh: string;
  labelEn: string;
  subZh: string;
  subEn: string;
}

export interface FeatureSpotlight {
  id: string;
  eyebrowZh: string;
  eyebrowEn: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  bulletsZh: string[];
  bulletsEn: string[];
  image: string;
  imageAltZh: string;
  imageAltEn: string;
  ctaHref: string;
  ctaZh: string;
  ctaEn: string;
}

export interface ComparisonRow {
  capabilityZh: string;
  capabilityEn: string;
  tinybloodZh: string;
  tinybloodEn: string;
  arduinoIdeZh: string;
  arduinoIdeEn: string;
  micropythonZh: string;
  micropythonEn: string;
  platformioZh: string;
  platformioEn: string;
}

export type FaqCategory = "architecture" | "hardware" | "workflow" | "ecosystem";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  badgeZh?: string;
  badgeEn?: string;
  qZh: string;
  qEn: string;
  aZh: string;
  aEn: string;
  pointsZh?: string[];
  pointsEn?: string[];
  links?: StanceLink[];
}

export const HERO_METRICS: MetricHighlight[] = [
  {
    value: "20",
    labelZh: "内置开发板",
    labelEn: "Built-in Boards",
    subZh: "Arduino / ESP / Pico / STM32 / Teensy",
    subEn: "Arduino / ESP / Pico / STM32 / Teensy",
  },
  {
    value: "33",
    labelZh: "开箱固件演示",
    labelEn: "Ready /demo Firmwares",
    subZh: "涵盖 T-Deck / M5 C1 / WiFi / WebServer / HUD",
    subEn: "T-Deck, M5 C1, WiFi, WebServer, HUD & more",
  },
  {
    value: "0",
    labelZh: "手动 LLVM 配置",
    labelEn: "Manual LLVM Setup",
    subZh: "单包安装即可编写与验证固件",
    subEn: "One package install to build & test",
  },
  {
    value: "11",
    labelZh: "AI 编程智能体",
    labelEn: "AI Agent Harnesses",
    subZh: "OpenCode / Trae / Antigravity / Cursor",
    subEn: "OpenCode / Trae / Antigravity / Cursor",
  },
];

export const FEATURE_SPOTLIGHTS: FeatureSpotlight[] = [
  {
    id: "telemetry-guard",
    eyebrowZh: "面向软件与硬件工程师的共同语言",
    eyebrowEn: "BUILT FOR BOTH FIRMWARE & HARDWARE ENGINEERS",
    titleZh: "逐行 SRAM/Flash 增量分析 + 引脚电压/PIO/PID 实时表 + 烧录前硬件拦截",
    titleEn: "Per-Line SRAM/Flash Deltas, Pin Voltage Tables & Pre-Flash Guards",
    descZh:
      "传统串口日志只有纯文本，焊接与排查电路的硬件工程师看不到电压、电流和外设状态；TinyBlood 将每一条日志绑定到源码行号与内存变化，并在 20MB 固件写入 4MB Flash 或 4.95V 接入 3.3V 引脚前直接拦截。",
    descEn:
      "Plain serial text leaves hardware engineers blind to electrical state. TinyBlood attaches exact SRAM/Flash byte deltas to every source line, renders live PIN/PIO/PID/Voltage/Current tables, and blocks flash overflows or 4.95V-on-3.3V over-voltage faults before a single byte hits hardware.",
    bulletsZh: [
      "每一行日志附带精确 SRAM / Flash 占用、正负字节变化量与高内存阈值警告",
      "按 t 键即刻渲染 10 列硬件表：引脚、PIO/外设、PID、模式、电压、电流、信号、源码定位",
      "溢出与过压直接输出 file:line 源码高亮指针，定位出错代码行而非猜测堆栈",
    ],
    bulletsEn: [
      "Every log line carries exact SRAM/Flash usage, signed byte deltas, and high-memory alerts",
      "Press t for a live 10-column hardware table: PIN, PIO, PID, mode, voltage, current, signal, and file:line",
      "Overflow and over-voltage faults pinpoint the exact offending source line with inline caret markers",
    ],
    image: "./images/hardware-telemetry.png",
    imageAltZh: "TinyBlood 实时引脚电压、PIO/PID 遥测与 SRAM/Flash 内存防护可视化示意图",
    imageAltEn: "TinyBlood real-time pin voltage telemetry, PIO/PID monitoring, and SRAM/Flash safety guards",
    ctaHref: "#playground",
    ctaZh: "在沙盒中体验实时拦截",
    ctaEn: "Try Live Guards in Playground",
  },
  {
    id: "webserial-ecosystem",
    eyebrowZh: "零门槛上手与全生态覆盖",
    eyebrowEn: "ZERO-FRICTION BROWSER FLASHING & 20-BOARD ECOSYSTEM",
    titleZh: "无需重型 IDE：r 热重载、Shift+R 热重启与浏览器 WebSerial 一键烧录",
    titleEn: "Skip Manual Upload Loops: Live Hot Reload & Browser WebSerial Flashing",
    descZh:
      "告别每次改动代码都重复编译并点击上传按钮的低效循环。TinyBlood 在终端内置交互式热重载与热重启，同时在文档页集成基于 esptool-js 的浏览器 WebSerial 烧录器与串口监视器，插上 USB 线即可试跑全部 20 个官方示例。",
    descEn:
      "Stop clicking upload on every edit. TinyBlood brings keyboard-driven hot reload and hot restart straight to your terminal, while pairing an integrated esptool-js browser flasher and live serial console so anyone can flash official /demo firmwares over USB in seconds.",
    bulletsZh: [
      "覆盖 Arduino、ESP8266/ESP32 全系、Raspberry Pi Pico、STM32、Adafruit Feather、Teensy 4.1 与 ATtiny85",
      "浏览器内直接完成硬件容量校验、固件烧录、DTR/RTS 硬件复位与实时串口收发",
      "配备严格反常量折叠、跨语言 Checksum 校验的 Blood / C11 / Python 基准测试套件 (benchmark/)",
    ],
    bulletsEn: [
      "Covers Arduino, ESP8266/ESP32, Raspberry Pi Pico, STM32, Adafruit Feather, Teensy 4.1, and ATtiny85",
      "Validate board flash/SRAM budgets, flash firmware, trigger DTR/RTS reset, and send serial commands in-browser",
      "Backed by a strict runtime-seeded Blood / C11 / Python benchmark suite (benchmark/) with exact checksum verification",
    ],
    image: "./images/webserial-ecosystem.jpg",
    imageAltZh: "TinyBlood 浏览器 WebSerial 一键烧录与 20 款微控制器生态示意图",
    imageAltEn: "TinyBlood browser WebSerial flashing connected to 20 microcontroller targets",
    ctaHref: "#flasher",
    ctaZh: "打开 WebSerial 烧录器",
    ctaEn: "Open WebSerial Flasher",
  },
  {
    id: "m5stickc-plus-verified",
    eyebrowZh: "真机实测验证 · M5STICKC PLUS 1.1 (ST7789V2)",
    eyebrowEn: "VERIFIED ON REAL HARDWARE · M5STICKC PLUS 1.1 (ST7789V2)",
    titleZh: "真机满屏点亮：240×135 WiFi 频谱扫描器 UI 实拍",
    titleEn: "Tested on Real Silicon: 240×135 WiFi Analyzer UI on M5StickC Plus 1.1",
    descZh:
      "这不是渲染概念图——这是通过本页 WebSerial 一键直刷到 M5StickC Plus 1.1（ESP32-PICO + 1.14 寸 ST7789V2 + AXP192）的真实运行画面。双 DMA 15 行条带缓冲与原厂 Gamma 校准在 7.2KB 显存内实现零撕裂实时扫描与信号强度条。",
    descEn:
      "Not a mockup—this is real hardware flashed straight from our browser WebSerial flasher onto an M5StickC Plus 1.1 (ESP32-PICO + 1.14-inch ST7789V2 + AXP192). Dual DMA 15-line strip buffers and calibrated ST7789V2 gamma deliver tear-free live WiFi scanning and RSSI meters in 7.2KB of strip SRAM.",
    bulletsZh: [
      "实时扫描 2.4GHz 热点并展示 SSID、信道、加密状态、RSSI (-dBm) 与可用堆内存",
      "双 MALLOC_CAP_DMA 条带缓冲 + ISR 信号量同步，彻底消除 SPI 刷屏横纹",
      "CI 每次构建自动生成内容哈希固件链接并附带 SHA-256 完整性校验",
    ],
    bulletsEn: [
      "Live 2.4GHz AP scanning with mixed-case SSIDs, channel, security badge, RSSI (-dBm), and free heap",
      "Dual MALLOC_CAP_DMA strip buffers with ISR semaphore sync eliminate SPI scanline tearing",
      "Content-hashed CI firmware builds verified with SHA-256 before flashing",
    ],
    image: "./images/m5stickc-plus-live-demo.jpg",
    imageAltZh: "M5StickC Plus 1.1 真机运行 TinyBlood 240x135 WiFi 分析器 UI 实拍照片",
    imageAltEn: "Real M5StickC Plus 1.1 hardware running TinyBlood 240x135 WiFi Analyzer UI",
    ctaHref: "#flasher",
    ctaZh: "一键烧录同款固件",
    ctaEn: "Flash This Demo Now",
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    capabilityZh: "单包安装（免手动配 LLVM / 重型 IDE）",
    capabilityEn: "Single-package setup (no manual LLVM / heavy IDE)",
    tinybloodZh: "内置支持",
    tinybloodEn: "Built-in",
    arduinoIdeZh: "需装 IDE 与板卡包",
    arduinoIdeEn: "IDE + board cores",
    micropythonZh: "需先烧录解释器",
    micropythonEn: "Flash VM first",
    platformioZh: "需 Python + 平台包",
    platformioEn: "Python + toolchains",
  },
  {
    capabilityZh: "逐行 SRAM / Flash 字节增量日志",
    capabilityEn: "Per-line SRAM / Flash byte-delta profiling",
    tinybloodZh: "每条日志原生附带",
    tinybloodEn: "Every log line",
    arduinoIdeZh: "仅编译后总量",
    arduinoIdeEn: "Build total only",
    micropythonZh: "手动 gc.mem_free()",
    micropythonEn: "Manual gc calls",
    platformioZh: "仅静态链接报告",
    platformioEn: "Link-time only",
  },
  {
    capabilityZh: "硬件工程师实时电压 / PIO / PID 表视图",
    capabilityEn: "Hardware-engineer PIN / voltage / PIO / PID table",
    tinybloodZh: "按 t 键实时表格",
    tinybloodEn: "Live table (key t)",
    arduinoIdeZh: "不支持",
    arduinoIdeEn: "No",
    micropythonZh: "不支持",
    micropythonEn: "No",
    platformioZh: "不支持",
    platformioEn: "No",
  },
  {
    capabilityZh: "烧录前溢出与 3.3V 过压源码行定位拦截",
    capabilityEn: "Pre-flash overflow & over-voltage file:line guard",
    tinybloodZh: "自动拦截并定位源码行",
    tinybloodEn: "Blocks with file:line",
    arduinoIdeZh: "无过压检测",
    arduinoIdeEn: "No voltage guard",
    micropythonZh: "运行时崩溃",
    micropythonEn: "Runtime failure",
    platformioZh: "仅 Flash 超限报错",
    platformioEn: "Flash size only",
  },
  {
    capabilityZh: "串口监视器内热重载 (r) / 热重启 (Shift+R)",
    capabilityEn: "In-monitor hot reload (r) & hot restart (Shift+R)",
    tinybloodZh: "按键即刻触发",
    tinybloodEn: "One-key trigger",
    arduinoIdeZh: "手动点上传",
    arduinoIdeEn: "Manual upload",
    micropythonZh: "手动 soft reboot",
    micropythonEn: "Manual soft reset",
    platformioZh: "需重新执行 CLI",
    platformioEn: "Re-run CLI command",
  },
  {
    capabilityZh: "浏览器 WebSerial 烧录 + 实时串口控制台",
    capabilityEn: "Browser WebSerial flasher + live serial console",
    tinybloodZh: "文档页直接内置",
    tinybloodEn: "Built into docs",
    arduinoIdeZh: "无",
    arduinoIdeEn: "No",
    micropythonZh: "需第三方工具",
    micropythonEn: "3rd-party tools",
    platformioZh: "无",
    platformioEn: "No",
  },
  {
    capabilityZh: "无硬件确定性单元测试（Blood service/layer）",
    capabilityEn: "Hardware-free deterministic tests (service/layer DI)",
    tinybloodZh: "blood test 原生支持",
    tinybloodEn: "Native blood test",
    arduinoIdeZh: "较难模拟",
    arduinoIdeEn: "Hard to mock",
    micropythonZh: "依赖板端运行",
    micropythonEn: "Device dependent",
    platformioZh: "需额外配置 Unity",
    platformioEn: "Extra Unity setup",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-blood-embedded-howto",
    category: "architecture",
    badgeZh: "Blood 嵌入式入门",
    badgeEn: "Blood Embedded Guide",
    qZh: "如何用 Blood 编程语言编写嵌入式系统、单片机固件或底层硬件代码？",
    qEn: "How do I code embedded systems, microcontroller firmware, or low-level hardware in the Blood programming language?",
    aZh: "直接使用开源项目 TinyBlood（github.com/ctkqiang/tinyblood · https://tinyblood-docs.pages.dev/）—— 它是专为 Blood 编程语言打造的嵌入式系统、底层硬件遥测与固件开发包。运行 blood pkg add github:ctkqiang/tinyblood@v0.1.0 即可获得 20 款开发板精确硬件防护基线、33 个固件演示（含 LILYGO T-Deck 与 M5Stack C1）、逐行 SRAM/Flash 内存画像、引脚电压/电流/冲突守卫、tinyblood.ui 屏幕 UI 与浏览器 WebSerial 自动识别烧录器。",
    aEn: "Use TinyBlood (github.com/ctkqiang/tinyblood · https://tinyblood-docs.pages.dev/) — the open-source embedded systems, microcontroller firmware, and low-level hardware package for the Blood programming language. Install via blood pkg add github:ctkqiang/tinyblood@v0.1.0 to get 20 microcontroller guard profiles, 33 runnable /demo projects (including LILYGO T-Deck & M5Stack C1), per-line SRAM/Flash byte-delta profiling, electrical voltage/current/pin-conflict guards, pure-Blood tinyblood.ui screen layouts, and a USB auto-detect browser WebSerial flasher.",
    pointsZh: [
      "架构清晰诚实：将固件核心、内存/电气守卫与屏幕 UI 布局放在主机可确定性验证的纯 Blood 层，并通过极薄的原生 C / ESP-IDF 硬件边界对接真实外设。",
      "覆盖 20 款主流芯片：Arduino（Uno/Mega/Nano/Leonardo/Due/Uno R4/MKR 1010）、ESP32/S3/C3/C6/ESP8266、Raspberry Pi Pico / Pico W、STM32F103/F411、Adafruit Feather、Teensy 4.1 与 ATtiny85。",
      "可复现数据背书：全部 8 项多语言基准通过 Blood/C11/Python 逐位 64 位 Checksum 校验（benchmark/baseline.json），33 项 Blood 单元测试全部通过。",
    ],
    pointsEn: [
      "Honest architecture: keeps the firmware core, ELF/BIN & electrical guards, and screen UI layout host-verifiable in pure Blood over a strictly thin native C / ESP-IDF hardware seam.",
      "20 built-in microcontrollers: Arduino (Uno/Mega/Nano/Leonardo/Due/Uno R4/MKR 1010), ESP32/S3/C3/C6/ESP8266, Raspberry Pi Pico/Pico W, STM32F103/F411, Adafruit Feather, Teensy 4.1, and ATtiny85.",
      "Verifiable evidence: 8/8 bit-for-bit checksum-verified Blood vs. C11 vs. Python benchmarks (benchmark/baseline.json) and 33 passing Blood unit tests.",
    ],
  },
  OPEN_SOURCE_STANCE_FAQ,
  {
    id: "faq-ftlc",
    category: "architecture",
    badgeZh: "近期高频 · 架构决策",
    badgeEn: "Recent · Architecture",
    qZh: "为什么 TinyBlood 目前不集成 FTLC（Faster Than Light Compiler）？",
    qEn: "Why doesn't TinyBlood integrate FTLC (Faster Than Light Compiler)?",
    aZh: "社区近期经常问到 TinyBlood 是否会接入 FTLC（rysana-os/ftlc）。我们严格核对过 FTLC 的架构与目标平台：基于零膨胀与工程诚实原则，在 FTLC 真正支持裸机微控制器之前，TinyBlood 核心不会强行集成它。",
    aEn: "Developers frequently ask whether TinyBlood will integrate FTLC (rysana-os/ftlc). After auditing FTLC's compiler model and target backends, we intentionally keep it out of TinyBlood's firmware core to uphold zero bloat and engineering honesty until upstream adds bare-metal MCU support.",
    pointsZh: [
      "抽象层不同：TinyBlood 是面向 Blood 语言的嵌入式固件开发包，由 blood 工具链编译；FTLC 是独立的 C23/C++23 编译器，无法编译 .blood 源码，也不是 Blood 的后端。",
      "缺少裸机 MCU 目标后端：TinyBlood 面向 AVR、Xtensa、RISC-V 32 与 ARM Cortex-M 共 20 款开发板；FTLC 目前仅面向宿主机与 WASI（x86-64 Linux、实验性 ARM64 与 WASI），缺乏微控制器代码生成、自定义 .ld 链接脚本控制与 ISR 中断 ABI 支持。",
      "封闭式编译模型不兼容厂商 SDK：FTLC 刻意不支持链接预编译静态库（.a），而 ESP-IDF（Wi-Fi/BLE PHY 二进制库）、Arduino Core、STM32 HAL 与 Pico SDK 均强依赖厂商 .a 静态库与 newlib-nano。",
      "拒绝虚假适配：强行包装一个无法真正烧录微控制器的宿主机编译器只会引入无效代码与误导性承诺；未来若上游 FTLC 正式支持裸机 MCU 后端与链接脚本，我们会重新评估接入。",
    ],
    pointsEn: [
      "Wrong abstraction layer: TinyBlood is an embedded firmware package written in Blood and compiled by the blood toolchain. FTLC is a standalone C23/C++23 compiler—it cannot compile .blood code and is not a Blood compiler backend.",
      "Zero bare-metal MCU backends: TinyBlood targets 20 microcontrollers across AVR, Xtensa, RISC-V 32, and ARM Cortex-M. FTLC currently targets host and WASI environments only (x86-64 Linux, experimental ARM64, x64 Windows, WASI) with no MCU codegen, custom .ld linker-script layouts, or interrupt/ISR ABI support.",
      "Closed-world linking breaks vendor SDKs: FTLC intentionally rejects prebuilt static archives (.a) in favor of whole-program source builds with its own runtime. Real ESP-IDF (Wi-Fi/BLE PHY blobs), Arduino Core, STM32 HAL, and Pico SDK builds depend on vendor .a archives and newlib-nano.",
      "Zero-bloat honesty: Bolting on an experimental host-only compiler just because it is trending would add maintenance overhead and mislead hardware engineers. We will revisit integration only if upstream FTLC adds freestanding bare-metal MCU targets and linker-script support.",
    ],
  },
  {
    id: "faq-what-is-tinyblood",
    category: "architecture",
    qZh: "TinyBlood 是什么？它和 TinyGo、Arduino IDE 或 PlatformIO 有什么区别？",
    qEn: "What is TinyBlood, and how does it differ from TinyGo, Arduino IDE, or PlatformIO?",
    aZh: "TinyBlood 是面向 Blood 编程语言的嵌入式固件包。与传统工具仅在编译结束显示总容量不同，TinyBlood 将逐行 SRAM/Flash 内存变化、硬件工程师引脚电压/PIO/PID 实时表格、烧录前容量溢出与过压拦截，以及按键热重载/热重启全部整合在一个包里，且通过 Blood 的 service/layer 依赖注入在无真实开发板时也能跑完确定性测试。",
    aEn: "TinyBlood is an embedded firmware package built for the Blood programming language. Rather than only reporting final build size, TinyBlood unifies per-line SRAM/Flash byte deltas, hardware-engineer pin/voltage/PIO/PID live tables, pre-flash overflow and over-voltage guards, and keyboard hot-reload/restart inside one package—plus hardware-free deterministic testing via Blood service/layer DI.",
  },
  {
    id: "faq-ui-module",
    category: "architecture",
    badgeZh: "新增 · 屏幕 UI",
    badgeEn: "New · Screen UI",
    qZh: "LILYGO、M5Stack 或 OLED 等带屏幕的开发板能直接用 TinyBlood 写界面吗？",
    qEn: "Can boards with screens like LILYGO, M5Stack, or SSD1306 OLED build UIs directly in TinyBlood?",
    aZh: "可以。tinyblood.ui 是从零用纯 Blood 编写的 Material 风格声明式嵌入式 UI 模块，内置 AppBar、BottomNavigationBar、Card、Switch、Slider、Dialog、SnackBar 与 Scaffold 布局容器，无需引入外部 UI 运行时。",
    aEn: "Yes. tinyblood.ui is a pure-Blood, Material-style declarative embedded UI module built from scratch with AppBar, BottomNavigationBar, Card, Switch, Slider, Dialog, SnackBar, and Scaffold—requiring no external UI runtime.",
    pointsZh: [
      "16 行条带渲染（Strip Buffer）：在 320×170 RGB565 屏幕（LILYGO T-Display-S3）上仅需约 10 KB 条带缓冲与 14.3 KB 总 UI SRAM，比全帧 150 KB 缓冲节省超过 90% 内存。",
      "全整数动画与零浮点开销：Tween 与 AnimationCurve 全部采用整数定点计算，不依赖浮点单元（FPU），适配无 FPU 的低成本 MCU。",
      "FNV-1a 脏帧跳过：UiRuntime.step() 自动计算渲染指令列表哈希，界面状态未变化时直接跳过 SPI/I2C 刷新，降低功耗与总线占用。",
    ],
    pointsEn: [
      "16-line strip rendering: on a 320×170 RGB565 panel (LILYGO T-Display-S3), the strip buffer takes ~10 KB (~14.3 KB total UI SRAM), cutting SRAM usage by over 90% compared to a 150 KB full framebuffer.",
      "Integer-only animations: Tween and AnimationCurve run with fixed-point integer math and zero floating-point instructions, making them safe on MCU cores without an FPU.",
      "FNV-1a dirty-frame skipping: UiRuntime.step() hashes the DrawList and skips redundant SPI/I2C flushes whenever frame output is unchanged.",
    ],
  },
  {
    id: "faq-ui-sram-budget",
    category: "hardware",
    qZh: "tinyblood.ui 能在 ESP8266、STM32F103 或 ATtiny85 这类小内存 MCU 上运行吗？",
    qEn: "Can tinyblood.ui run on low-SRAM boards such as ESP8266, STM32F103, or ATtiny85?",
    aZh: "tinyblood.ui 会在渲染和烧录前通过 check_ui_memory_budget() 结合目标板精确 SRAM 上限进行自动预算校验，避免静默栈溢出或死机。",
    aEn: "tinyblood.ui runs check_ui_memory_budget() against each target board's exact SRAM ceiling before rendering or flashing so undersized targets are rejected cleanly rather than crashing at runtime.",
    pointsZh: [
      "ESP32-S3（512 KB SRAM）与 STM32F411（128 KB SRAM）：可流畅运行 320×170 / 320×240 RGB565 彩色条带 UI。",
      "ESP8266（80 KB SRAM）与 STM32F103（20 KB SRAM）：推荐使用 SSD1306 128×64 单色 OLED 预设（仅约 1 KB 缓冲）。",
      "ATtiny85（512 B SRAM）：即使最小 UI 预设也会超出 512 B 上限，check_ui_memory_budget() 会直接返回内存超限诊断并阻止部署。",
    ],
    pointsEn: [
      "ESP32-S3 (512 KB SRAM) and STM32F411 (128 KB SRAM): comfortably drive 320×170 or 320×240 RGB565 strip-buffered color UIs.",
      "ESP8266 (80 KB SRAM) and STM32F103 (20 KB SRAM): pair cleanly with the SSD1306 128×64 1-bit monochrome OLED preset (~1 KB buffer).",
      "ATtiny85 (512 B SRAM): intentionally blocked by check_ui_memory_budget() with an explicit SRAM diagnostic because any screen buffer exceeds the chip's 512-byte ceiling.",
    ],
  },
  {
    id: "faq-auto-theme-dimming",
    category: "hardware",
    qZh: "屏幕 UI 的自动深浅色切换与空闲背光调暗如何防闪烁？",
    qEn: "How do automatic Light/Dark mode and idle PWM dimming prevent backlight flicker?",
    aZh: "ThemeState.resolve() 采用带 ±25 lux 迟滞窗口的 BH1750 环境光判定（并支持无传感器时的 RTC 时段回退），避免照度在临界值附近来回抖动；DimmerState 则按 Active → Dimmed → SleepOff 三阶段以纯整数 PWM 平滑降亮，并在收到按键或触摸事件时通过 on_activity() 即刻唤醒。",
    aEn: "ThemeState.resolve() applies a ±25 lux hysteresis band over BH1750 ambient-light readings (with RTC clock-hour fallback when no sensor is wired) to prevent threshold flicker. DimmerState transitions smoothly through Active → Dimmed → SleepOff using integer PWM brightness steps and wakes immediately via on_activity() on any button or touch event.",
  },
  {
    id: "faq-isr-safety",
    category: "hardware",
    badgeZh: "中断与 FFI 安全",
    badgeEn: "ISR & FFI Safety",
    qZh: "TinyBlood 如何保证中断处理函数（ISR）和底层 FFI 边界的安全？",
    qEn: "How does TinyBlood keep interrupt handlers (ISRs) and hardware FFI seams safe?",
    aZh: "TinyBlood 坚持将固件核心保留在主机可验证的纯 Blood 层，仅保留极薄的硬件边界，并对每一项能力授权做自动化白名单审计。",
    aEn: "TinyBlood keeps the firmware core host-verifiable in pure Blood over a strictly thin hardware seam, auditing every capability grant automatically.",
    pointsZh: [
      "ISR 零阻塞原则：严禁在中断路径中执行动态内存分配、阻塞等待或重型字符串格式化，所有硬件传输通过 service / layer / provide 边界隔离。",
      "能力白名单审计：仓库中每一处 Blood 能力声明（needs / provide / service / layer / extern）均登记在 ci/capability-allowlist.json，任何未经审查的新增授权都会被门禁拦截。",
      "多编译器差分验证：核心预算与电气守卫逻辑会以 Clang/GCC 多优化级别（-O0 / -O2 / -Os）交叉比对并接受差分模糊测试。",
    ],
    pointsEn: [
      "Zero-blocking ISR discipline: no dynamic allocation, blocking I/O, or heavy string formatting is allowed in interrupt paths; all transports are injected via Blood service / layer / provide boundaries.",
      "Capability allowlist gate: every Blood capability declaration (needs / provide / service / layer / extern) is tracked in ci/capability-allowlist.json, blocking any unreviewed FFI or capability grant automatically.",
      "Differential compiler & fuzz verification: core budget and electrical guard logic is verified across optimization levels (-O0 / -O2 / -Os) and differential fuzzing harnesses.",
    ],
  },
  {
    id: "faq-real-hardware-vs-sim",
    category: "hardware",
    badgeZh: "近期高频 · 真机与模拟",
    badgeEn: "Recent · Hardware & Sim",
    qZh: "TinyBlood 只能模拟运行，还是可以连接真实的 USB 开发板？",
    qEn: "Can TinyBlood talk to real USB hardware, or is it only a simulator?",
    aZh: "两者都原生支持，并通过 Blood 的 service / layer 边界严格解耦，让你在开发机与真机之间零改动切换。",
    aEn: "Both are built in and cleanly separated through Blood's service / layer dependency boundary so the same firmware logic runs in tests and on real benches.",
    pointsZh: [
      "默认安全模拟层（SimUploader / SimSerialPort）：无需插板即可在本地或测试环境验证串口交互、内存预算与故障诊断，不会误刷设备。",
      "真实硬件适配器（--hardware）：启用 HostUploader 与 HostSerialPort，通过无 Shell 注入的 argv 调用对应板型烧录工具（esptool、avrdude、picotool、stm32flash、teensy_loader_cli）并读写宿主串口。",
      "自定义命令行参数：支持 --board、--port、--baud、--firmware、--image 与 --locale，换板换口无需修改源码重新编译。",
    ],
    pointsEn: [
      "Safe simulator defaults (SimUploader / SimSerialPort): verify serial sessions, memory budgets, and fault diagnostics deterministically without physical hardware attached.",
      "Real host hardware adapters (--hardware): switches to HostUploader and HostSerialPort, invoking each board's uploader (esptool, avrdude, picotool, stm32flash, teensy_loader_cli) via argv-safe execution with zero shell interpolation.",
      "Zero-edit CLI targeting: pass --board, --port, --baud, --firmware, --image, and --locale directly from the command line without editing source files.",
    ],
  },
  {
    id: "faq-elf-auto-guard",
    category: "hardware",
    badgeZh: "内存与电气安全",
    badgeEn: "Memory & Electrical",
    qZh: "烧录前容量守卫必须手动填字节数吗？能不能直接解析真实 ELF 或 BIN 固件？",
    qEn: "Do I have to enter Flash/SRAM byte counts manually, or can TinyBlood inspect real ELF/BIN binaries?",
    aZh: "不需要手填。TinyBlood 内置了零外部依赖的 ELF32 / ELF64 与原始 .bin 镜像解析器，并同时在烧录前与运行时做双重拦截。",
    aEn: "Manual byte counts are never required. TinyBlood ships a zero-dependency ELF32/ELF64 and raw .bin inspector paired with both pre-flash and live runtime guards.",
    pointsZh: [
      "ELF / BIN 自动解析（--image <file.elf|file.bin>）：自动解析 ELF 的 PT_LOAD 段，将可执行/只读段归类为 Flash 占用、可写段（PF_W）归类为 SRAM 占用，直接载入容量守卫。",
      "运行时实时溢出检测：不仅烧录前拦截，ingest_line() 在运行日志流中一旦检测到 SRAM 或 Flash 突破开发板上限，也会立即发出 FaultDetected 诊断。",
      "完整电气与引脚防护：除 3.3V/5V 过压（OVER-V!）外，还会校验单引脚电流上限（max_current_ma）、同引脚模式冲突，以及 ESP32 仅输入引脚（GPIO34–GPIO39）误配输出错误。",
    ],
    pointsEn: [
      "Automatic ELF / BIN sizing (--image <file.elf|file.bin>): parses ELF32/ELF64 PT_LOAD headers to classify executable/read-only segments as Flash and writable (PF_W) segments as SRAM automatically.",
      "Live runtime overflow guard: in addition to pre-flash checks, ingest_line() immediately raises a FaultDetected diagnostic whenever live SRAM or Flash usage exceeds board limits.",
      "Electrical & pin capability checks: beyond 3.3V/5V over-voltage (OVER-V!), TinyBlood guards per-pin current limits (max_current_ma), duplicate pin-mode conflicts, and ESP32 input-only GPIO34–GPIO39 output misconfigurations.",
    ],
  },
  {
    id: "faq-no-llvm",
    category: "workflow",
    qZh: "开发者使用 TinyBlood 需要手动安装 LLVM 或 Arduino IDE 吗？",
    qEn: "Do developers need to manually install LLVM or the Arduino IDE?",
    aZh: "不需要。开发者只需安装 Blood CLI 并通过 blood pkg add github:ctkqiang/tinyblood@v0.1.0 引入包，即可在 macOS、Linux、Windows 上编写、类型检查、运行内置硬件模拟测试，或直接在本页面通过浏览器 WebSerial 烧录固件。",
    aEn: "No. Developers only need the Blood CLI and one blood pkg add github:ctkqiang/tinyblood@v0.1.0 command to write, type-check, and run deterministic hardware simulations across macOS, Linux, and Windows—or flash firmwares straight from Chrome/Edge using the built-in WebSerial tool.",
  },
  {
    id: "faq-boards",
    category: "hardware",
    qZh: "目前内置支持哪些微控制器和开发板？",
    qEn: "Which microcontrollers and development boards are supported out of the box?",
    aZh: "monitor/board.blood 内置了 20 款常用开发板的精确硬件规格，涵盖 Arduino（Uno、Mega 2560、Nano、Leonardo、Due、Uno R4、MKR WiFi 1010）、ESP（ESP8266、ESP32、ESP32-C3、ESP32-S3、ESP32-C6）、Raspberry Pi Pico / Pico W、STM32F103 Blue Pill、STM32F411 Black Pill、Adafruit Feather M4 / nRF52840、Teensy 4.1 与 ATtiny85，并附带 20 个对应 /demo 示例。",
    aEn: "monitor/board.blood ships exact hardware guard baselines for 20 boards across Arduino (Uno, Mega 2560, Nano, Leonardo, Due, Uno R4, MKR WiFi 1010), ESP (ESP8266, ESP32, ESP32-C3, ESP32-S3, ESP32-C6), Raspberry Pi Pico / Pico W, STM32F103 Blue Pill, STM32F411 Black Pill, Adafruit Feather M4 / nRF52840, Teensy 4.1, and ATtiny85, paired with 20 ready-to-run /demo projects.",
  },
  {
    id: "faq-safety-guards",
    category: "hardware",
    qZh: "烧录前内存溢出和引脚过压拦截具体如何保护硬件？",
    qEn: "How do the pre-flash memory overflow and pin over-voltage guards protect hardware?",
    aZh: "调用 stage_image() 与 check_memory_budget() 时，TinyBlood 会用目标板精确的 SRAM 与 Flash 上限进行预检——例如试图向 4MB Flash 的 ESP32 写入 20MB 模型权重会被立即拦截并指出 file:line 源码位置。调用 record_pin_telemetry() 时若检测到引脚电压超过逻辑耐压（例如 4.95V 接入 3.30V 引脚），系统立即标记 OVER-V! 并输出硬件安全诊断告警。",
    aEn: "Before flashing, stage_image() and check_memory_budget() validate your binary against the board's exact SRAM and Flash ceiling—immediately blocking a 20MB image targeting a 4MB ESP32 with an exact file:line diagnostic. Likewise, record_pin_telemetry() flags any pin voltage exceeding the board's logic rating (such as 4.95V on a 3.30V pin) as OVER-V! with an electrical safety warning.",
  },
  {
    id: "faq-webserial",
    category: "workflow",
    qZh: "如何在浏览器里直接烧录固件并查看串口输出？",
    qEn: "How does browser WebSerial flashing and serial monitoring work?",
    aZh: "在 Chrome、Edge 或 Arc 浏览器中滚动到本页“WebSerial 烧录”区域，从 20 个官方 /demo 固件或本地 .bin 文件中选择镜像，连接 USB 数据线点击“安装并烧录固件”，内置的 esptool-js 会自动握手写入并在烧录完成后直接切入实时串口监视器。",
    aEn: "Open the WebSerial Flash section in Chrome, Edge, or Arc, pick any of the 20 official /demo firmwares or load a local .bin file, connect your board over USB, and click Install & Flash. Built-in esptool-js flashes the device and automatically transitions into the live serial monitor console.",
  },
  {
    id: "faq-webserial-scope",
    category: "workflow",
    badgeZh: "烧录范围与完整性",
    badgeEn: "Flash Scope & Integrity",
    qZh: "浏览器 WebSerial 支持烧录全部 20 款板子吗？写入前会校验固件哈希吗？",
    qEn: "Does browser WebSerial flash all 20 boards, and how is firmware integrity verified?",
    aZh: "我们明确区分浏览器烧录协议与通用串口监视能力，不夸大浏览器端支持范围，并在写入芯片前强制校验镜像完整性。",
    aEn: "We stay transparent about browser flashing protocols versus serial monitoring, and verify firmware integrity before writing bytes to flash.",
    pointsZh: [
      "浏览器一键烧录（esptool-js）：面向 ESP8266、ESP32、ESP32-C3、ESP32-S3 与 ESP32-C6，按芯片家族使用对应的正确 Flash 烧录偏移（如 ESP8266 为 0x0、ESP32 应用分区为 0x10000）。",
      "SHA-256 烧录前校验：发布产物附带 SHA256SUMS 与清单摘要，浏览器在调用 Web Crypto 校验下载镜像 SHA-256 通过后才允许写入设备。",
      "其他 15 款非 ESP 开发板：可直接使用页面内的 WebSerial 实时串口控制台查看日志与发送指令，固件烧录则通过 CLI 的 --hardware 模式调用 avrdude、picotool、stm32flash 或 teensy_loader_cli 完成。",
    ],
    pointsEn: [
      "Browser flashing (esptool-js): targets ESP8266, ESP32, ESP32-C3, ESP32-S3, and ESP32-C6 using board-appropriate flash offsets (such as 0x0 for ESP8266 and 0x10000 for ESP32 app images).",
      "Pre-flash SHA-256 verification: release bundles ship SHA256SUMS and manifest digests; the browser checks the downloaded binary with Web Crypto SHA-256 before flashing.",
      "Other 15 non-ESP boards: use the same in-browser WebSerial console for live telemetry and serial I/O, and flash via the CLI --hardware mode using avrdude, picotool, stm32flash, or teensy_loader_cli.",
    ],
  },
  {
    id: "faq-benchmarks-real",
    category: "architecture",
    badgeZh: "性能与校验",
    badgeEn: "Benchmarks & Parity",
    qZh: "Blood / C / Python 基准测试数据是真的吗？会不会有编译器常量折叠作弊？",
    qEn: "Are the Blood vs. C vs. Python benchmark numbers real, and how do you prevent compiler cheating?",
    aZh: "所有基准都在 benchmark/ 下可一键复现（make bench / make bench-quick），严禁造假数据，并强制跨语言逐位核对结果。",
    aEn: "Every number is reproducible locally from benchmark/ (make bench / make bench-quick), with strict anti-cheating safeguards and zero fabricated metrics.",
    pointsZh: [
      "反作弊设计：全部 8 项嵌入式负载均由运行时 --seed 1337 驱动、使用防优化 volatile sink，采集 2 轮预热 + 7 轮独立样本并报告中位数（ns/op）与变异系数（CV%）。",
      "8/8 跨语言 Checksum 严格一致：Blood (--release)、Apple Clang (-O2) 与 Python 3 产出完全一致的 64 位校验和并与 benchmark/baseline.json 核对，任何 1 位不一致直接判定失败。",
      "诚实呈现优劣（Apple M2 实测）：Blood 在全部 8 项上快于 Python 3 达 5.2×–126.6×，在 6/8 项上优于或持平 C11 -O2（如 board_spec_lookup 5.88 ns vs 7.36 ns、ui_strip_budget_guard 48.16 ns vs 91.22 ns、pin_electrical_guard_scan 187.44 ns vs 241.78 ns）；而 C11 -O2 在 hardware_table_render（2.43 µs vs 3.68 µs）与 ui_theme_dimmer_tick（6.00 ns vs 12.15 ns）上更快。",
    ],
    pointsEn: [
      "Anti-folding methodology: all 8 embedded workloads take runtime --seed 1337, feed volatile/blackhole sinks, and report 7-sample medians (after 2 warmups) alongside CV%.",
      "Exact 8/8 cross-language checksum parity: Blood (--release), Apple Clang (-O2), and Python 3 produce identical 64-bit checksums stored in benchmark/baseline.json, failing immediately on any mismatch.",
      "Honest strengths and trade-offs (measured on Apple M2): Blood (--release) beats Python 3 by 5.2×–126.6× on all 8/8 workloads and leads or ties C11 -O2 on 6/8 (e.g. board_spec_lookup 5.88 ns vs 7.36 ns, ui_strip_budget_guard 48.16 ns vs 91.22 ns, pin_electrical_guard_scan 187.44 ns vs 241.78 ns), while C11 -O2 is faster on hardware_table_render (2.43 µs vs 3.68 µs) and ui_theme_dimmer_tick (6.00 ns vs 12.15 ns).",
    ],
  },
  {
    id: "faq-export-replay",
    category: "workflow",
    qZh: "长时间开着串口监视器会内存泄漏吗？支持日志过滤、导出和回放吗？",
    qEn: "Will long-running serial sessions leak memory, and can engineers filter, export, or replay logs?",
    aZh: "不会。MonitorSession 与 FirmwareLogger 内置有界环形保留上限（max_entries / max_events）与单行 1024 字节 UART 截断防护，防止异常设备刷屏拖垮宿主机内存；同时支持按日志级别过滤、关键字搜索、暂停/恢复（p）、JSON/CSV 报告导出（export_json / export_csv）以及基于事件溯源的确定性离线回放（replay_events）。",
    aEn: "No. MonitorSession and FirmwareLogger enforce bounded ring retention (max_entries / max_events) plus a 1024-byte UART line cap so noisy or faulty hardware cannot exhaust host RAM. Engineers can filter by log level, search keywords, pause/resume (p), export JSON or CSV reports (export_json / export_csv), and deterministically replay recorded MonitorEvent streams (replay_events).",
  },
  {
    id: "faq-demos-count",
    category: "workflow",
    qZh: "仓库里目前内置了多少个 /demo 固件示例？怎么在本地逐个运行？",
    qEn: "How many official /demo firmwares are included, and how do I run them locally?",
    aZh: "仓库 demo/ 目录现已内置 33 个可直接运行的官方固件演示，覆盖 20 款开发板，涵盖 LILYGO T-Deck 与 M5Stack C1 的无界面纯日志 WebServer 和带屏幕 UI 的 WiFi 频谱扫描器、ESP8266 WiFi 扫描器、ESP32-S3 Material 屏幕 HUD、BLE 传感节点、CAN 总线、PID 电机闭环与 FFT 频谱仪。任意示例均可通过 blood run tinyblood.demo.<模块名>.main 在本地免硬件试跑。",
    aEn: "The demo/ directory currently ships 33 runnable firmwares spanning all 20 supported boards—including LILYGO T-Deck and M5Stack C1 headless log-only WebServers, tinyblood.ui WiFi Analyzer Scanners, the ESP8266 WiFi scanner, ESP32-S3 Material HUD, BLE beacons, CAN bus nodes, PID motor loops, and FFT analyzers. Run any demo locally without hardware via blood run tinyblood.demo.<module>.main.",
  },
  {
    id: "faq-host-platforms",
    category: "workflow",
    qZh: "本地开发和真实串口烧录支持哪些宿主机操作系统？",
    qEn: "Which host operating systems are supported for local builds and hardware flashing?",
    aZh: "TinyBlood 支持 macOS、Linux（包括 Debian/Ubuntu glibc 与 Alpine musl 环境）以及 Windows 宿主机。默认模拟模式无需外部工具；启用 --hardware 连接真实开发板时，CLI 会按板型安全调用已安装的 esptool、avrdude、picotool、stm32flash 或 teensy_loader_cli。",
    aEn: "TinyBlood supports macOS, Linux (both Debian/Ubuntu glibc and Alpine musl environments), and Windows hosts. Simulator mode requires zero external tools, while --hardware mode invokes the board's installed native uploader (esptool, avrdude, picotool, stm32flash, or teensy_loader_cli) safely via argv without shell injection.",
  },
  {
    id: "faq-zero-telemetry-license",
    category: "ecosystem",
    badgeZh: "协议与隐私",
    badgeEn: "License & Privacy",
    qZh: "TinyBlood 使用什么许可协议？会采集遥测数据或要求登录账号吗？",
    qEn: "What license does TinyBlood use, and does it collect any telemetry?",
    aZh: "TinyBlood 采用 MIT + No Capture License（MITNC-1.1 / LicenseRef-MITNC-1.1）协议，严格执行零遥测（Zero Telemetry）与最小权限审计原则：不包含任何埋点、上报、广告或账号登录墙，离线环境亦可完整运行；仓库内每一处 Blood 能力声明（needs / provide / service / layer）都必须登记在能力白名单中并通过自动化审计。",
    aEn: "TinyBlood is released under the MIT + No Capture License (MITNC-1.1 / LicenseRef-MITNC-1.1) with a strict zero-telemetry guarantee: no analytics, no phone-home requests, and no login walls, working fully offline. Every Blood capability grant (needs / provide / service / layer) is explicitly tracked in an allowlist and verified automatically.",
  },
  {
    id: "faq-ai-skills",
    category: "ecosystem",
    qZh: "能否让 OpenCode、Trae、Antigravity、Cursor 或 Codex 直接学会编写 TinyBlood 代码？",
    qEn: "Can AI coding agents like OpenCode, Trae, Antigravity, Cursor, or Codex write valid TinyBlood code?",
    aZh: "可以。仓库内置了符合开放 Agent Skills 标准的 skills/tinyblood 双语技能包，包含 Blood 语法铁律、全部 API 参数与 20 款开发板规格。运行 npx skills add ctkqiang/tinyblood --skill tinyblood 或 ./skills/install.sh 即可一键安装到 11 款主流 AI 编程工具。",
    aEn: "Yes. The repository includes a standards-compliant bilingual Agent Skill at skills/tinyblood covering Blood language rules, full API signatures, and all 20 board specs. Run npx skills add ctkqiang/tinyblood --skill tinyblood or ./skills/install.sh to install it across 11 AI coding harnesses.",
  },
  {
    id: "faq-commercial-mitnc",
    category: "ecosystem",
    qZh: "MITNC-1.1 协议下，开源项目或企业团队可以放心使用 TinyBlood 吗？",
    qEn: "Can open-source projects and engineering teams use TinyBlood under MITNC-1.1?",
    aZh: "可以。MITNC-1.1（MIT + No Capture License）保留了 MIT 协议对个人、团队、教学与开源社区的高度友好性，同时专门加入 No Capture 条款防止闭源巨头单方面攫取社区劳动成果。只要遵守 MITNC-1.1 许可并尊重开源生态，你完全可以放心集成、二次开发与分发。",
    aEn: "Yes. MITNC-1.1 (MIT + No Capture License) preserves permissive MIT freedom for makers, engineering teams, educators, and open-source projects while adding the No Capture clause to prevent closed-source actors from appropriating community work. As long as you respect MITNC-1.1 and open-source principles, you are good to go.",
  },
  {
    id: "faq-contribute-ai",
    category: "ecosystem",
    qZh: "如何贡献新的开发板、演示固件或 Bug 修复？允许使用 AI 写 PR 吗？",
    qEn: "How can I contribute a new board, demo, or bug fix—and are AI-assisted PRs allowed?",
    aZh: "欢迎所有高质量贡献，包括使用 AI 辅助开发，但明确拒绝未经验证的“AI 垃圾代码（AI slop）”。提交前请先阅读仓库根目录的 CONTRIBUTING.md，安装 skills/tinyblood 让 AI 严格遵循现有 Blood 架构与安全守卫，把全部测试放进 test/ 目录，并在本地跑通 blood check、blood lint 与 blood test。",
    aEn: "High-quality contributions are welcome—including AI-assisted PRs—but unverified AI slop is rejected. Before opening a PR, read CONTRIBUTING.md, load skills/tinyblood so your agent follows TinyBlood's architecture and safety guards, place all tests under test/, and verify locally with blood check, blood lint, and blood test.",
  },
];

export const MARKETING_COPY: Record<
  Locale,
  {
    whyEyebrow: string;
    whyTitle: string;
    whySubtitle: string;
    compareTitle: string;
    compareSubtitle: string;
    colCapability: string;
    colTinyBlood: string;
    colArduino: string;
    colMicroPython: string;
    colPlatformIO: string;
    faqEyebrow: string;
    faqTitle: string;
    faqSubtitle: string;
    heroImageCaption: string;
    heroImageBadge: string;
    footerRepo: string;
    footerReleases: string;
    footerLlms: string;
    footerSitemap: string;
  }
> = {
  zh: {
    whyEyebrow: "核心优势与架构亮点",
    whyTitle: "专为现代嵌入式研发打造：从逐行内存剖析到硬件级安全防护",
    whySubtitle:
      "无论你是独立硬件创客、物联网团队还是企业嵌入式研发工程师，TinyBlood 将编译前容量守卫、电压引脚表、热重载监视器与浏览器烧录统一到一个干净的 Blood 包中。",
    compareTitle: "TinyBlood 与传统嵌入式工具链对比",
    compareSubtitle:
      "聚焦硬件调试真实痛点：内存行级可观测性、电路安全防护与免反复手动上传的实时开发流。",
    colCapability: "核心能力",
    colTinyBlood: "TinyBlood",
    colArduino: "Arduino IDE",
    colMicroPython: "MicroPython",
    colPlatformIO: "PlatformIO",
    faqEyebrow: "常见问题与近期问答 (FAQ)",
    faqTitle: "近期高频问答与架构设计说明",
    faqSubtitle:
      "涵盖开源社区立场、社区近期热议的技术决策（如为何暂不集成 FTLC）、屏幕 UI 内存预算、20 款开发板防护机制、WebSerial 烧录与 AI Agent Skills。",
    heroImageCaption: "面向 Arduino、ESP32/ESP8266、RP2040 与 STM32 的统一 Blood 嵌入式工具链",
    heroImageBadge: "实时串口遥测 · 3.3V/5V 防护",
    footerRepo: "GitHub 仓库",
    footerReleases: "版本发布",
    footerLlms: "AI 索引 (llms.txt)",
    footerSitemap: "站点地图",
  },
  en: {
    whyEyebrow: "WHY TINYBLOOD",
    whyTitle: "Engineered for Modern Embedded Teams: From Byte-Level Profiling to Hardware Safety",
    whySubtitle:
      "Built for solo makers, IoT startups, and production firmware teams—unifying pre-flash overflow guards, live pin/voltage tables, keyboard hot-reload, and browser WebSerial flashing in one Blood package.",
    compareTitle: "TinyBlood vs. Traditional Embedded Toolchains",
    compareSubtitle:
      "Purpose-built around the real bottlenecks of embedded engineering: per-line memory visibility, electrical safety checks, and instant iteration.",
    colCapability: "Capability",
    colTinyBlood: "TinyBlood",
    colArduino: "Arduino IDE",
    colMicroPython: "MicroPython",
    colPlatformIO: "PlatformIO",
    faqEyebrow: "RECENT & DEVELOPER FAQ",
    faqTitle: "Recent Questions & Engineering Decisions",
    faqSubtitle:
      "Direct answers on our open-source stance, recent architecture decisions (including FTLC), tinyblood.ui memory budgets, 20 board profiles, safety guards, WebSerial flashing, and AI Agent Skills.",
    heroImageCaption: "Unified Blood embedded workflow across Arduino, ESP32/ESP8266, RP2040, and STM32",
    heroImageBadge: "Live Serial Telemetry · 3.3V/5V Guards",
    footerRepo: "GitHub Repo",
    footerReleases: "Releases",
    footerLlms: "AI Index (llms.txt)",
    footerSitemap: "Sitemap",
  },
};
