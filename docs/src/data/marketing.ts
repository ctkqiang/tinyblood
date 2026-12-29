import type { Locale } from "@/data/content";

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

export interface FaqItem {
  id: string;
  qZh: string;
  qEn: string;
  aZh: string;
  aEn: string;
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
    value: "20",
    labelZh: "开箱固件演示",
    labelEn: "Ready /demo Firmwares",
    subZh: "涵盖 WiFi、BLE、CAN、PID、FFT",
    subEn: "WiFi, BLE, CAN, PID, FFT & more",
  },
  {
    value: "0",
    labelZh: "手动 LLVM 配置",
    labelEn: "Manual LLVM Setup",
    subZh: "单包安装即可编写与验证固件",
    subEn: "One package install to build & test",
  },
  {
    value: "12",
    labelZh: "AI 编程智能体",
    labelEn: "AI Agent Harnesses",
    subZh: "OpenCode / Claude / Trae / Antigravity",
    subEn: "OpenCode / Claude / Trae / Antigravity",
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
    id: "faq-what-is-tinyblood",
    qZh: "TinyBlood 是什么？它和 TinyGo、Arduino IDE 或 PlatformIO 有什么区别？",
    qEn: "What is TinyBlood, and how does it differ from TinyGo, Arduino IDE, or PlatformIO?",
    aZh: "TinyBlood 是面向 Blood 编程语言的嵌入式固件包。与传统工具仅在编译结束显示总容量不同，TinyBlood 将逐行 SRAM/Flash 内存变化、硬件工程师引脚电压/PIO/PID 实时表格、烧录前容量溢出与过压拦截，以及按键热重载/热重启全部整合在一个包里，且通过 Blood 的 service/layer 依赖注入在无真实开发板时也能跑完确定性测试。",
    aEn: "TinyBlood is an embedded firmware package built for the Blood programming language. Rather than only reporting final build size, TinyBlood unifies per-line SRAM/Flash byte deltas, hardware-engineer pin/voltage/PIO/PID live tables, pre-flash overflow and over-voltage guards, and keyboard hot-reload/restart inside one package—plus hardware-free deterministic testing via Blood service/layer DI.",
  },
  {
    id: "faq-no-llvm",
    qZh: "开发者使用 TinyBlood 需要手动安装 LLVM 或 Arduino IDE 吗？",
    qEn: "Do developers need to manually install LLVM or the Arduino IDE?",
    aZh: "不需要。开发者只需安装 Blood CLI 并通过 blood pkg add github:ctkqiang/tinyblood@v0.1.0 引入包，即可在 macOS、Linux、Windows 上编写、类型检查、运行内置硬件模拟测试，或直接在本页面通过浏览器 WebSerial 烧录固件。",
    aEn: "No. Developers only need the Blood CLI and one blood pkg add github:ctkqiang/tinyblood@v0.1.0 command to write, type-check, and run deterministic hardware simulations across macOS, Linux, and Windows—or flash firmwares straight from Chrome/Edge using the built-in WebSerial tool.",
  },
  {
    id: "faq-boards",
    qZh: "目前内置支持哪些微控制器和开发板？",
    qEn: "Which microcontrollers and development boards are supported out of the box?",
    aZh: "monitor/board.blood 内置了 20 款常用开发板的精确硬件规格，涵盖 Arduino（Uno、Mega 2560、Nano、Leonardo、Due、Uno R4、MKR WiFi 1010）、ESP（ESP8266、ESP32、ESP32-C3、ESP32-S3、ESP32-C6）、Raspberry Pi Pico / Pico W、STM32F103 Blue Pill、STM32F411 Black Pill、Adafruit Feather M4 / nRF52840、Teensy 4.1 与 ATtiny85，并附带 20 个对应 /demo 示例。",
    aEn: "monitor/board.blood ships exact hardware guard baselines for 20 boards across Arduino (Uno, Mega 2560, Nano, Leonardo, Due, Uno R4, MKR WiFi 1010), ESP (ESP8266, ESP32, ESP32-C3, ESP32-S3, ESP32-C6), Raspberry Pi Pico / Pico W, STM32F103 Blue Pill, STM32F411 Black Pill, Adafruit Feather M4 / nRF52840, Teensy 4.1, and ATtiny85, paired with 20 ready-to-run /demo projects.",
  },
  {
    id: "faq-safety-guards",
    qZh: "烧录前内存溢出和引脚过压拦截具体如何保护硬件？",
    qEn: "How do the pre-flash memory overflow and pin over-voltage guards protect hardware?",
    aZh: "调用 stage_image() 与 check_memory_budget() 时，TinyBlood 会用目标板精确的 SRAM 与 Flash 上限进行预检——例如试图向 4MB Flash 的 ESP32 写入 20MB 模型权重会被立即拦截并指出 file:line 源码位置。调用 record_pin_telemetry() 时若检测到引脚电压超过逻辑耐压（例如 4.95V 接入 3.30V 引脚），系统立即标记 OVER-V! 并输出硬件安全诊断告警。",
    aEn: "Before flashing, stage_image() and check_memory_budget() validate your binary against the board's exact SRAM and Flash ceiling—immediately blocking a 20MB image targeting a 4MB ESP32 with an exact file:line diagnostic. Likewise, record_pin_telemetry() flags any pin voltage exceeding the board's logic rating (such as 4.95V on a 3.30V pin) as OVER-V! with an electrical safety warning.",
  },
  {
    id: "faq-webserial",
    qZh: "如何在浏览器里直接烧录固件并查看串口输出？",
    qEn: "How does browser WebSerial flashing and serial monitoring work?",
    aZh: "在 Chrome、Edge 或 Arc 浏览器中滚动到本页“WebSerial 烧录”区域，从 20 个官方 /demo 固件或本地 .bin 文件中选择镜像，连接 USB 数据线点击“安装并烧录固件”，内置的 esptool-js 会自动握手写入并在烧录完成后直接切入实时串口监视器。",
    aEn: "Open the WebSerial Flash section in Chrome, Edge, or Arc, pick any of the 20 official /demo firmwares or load a local .bin file, connect your board over USB, and click Install & Flash. Built-in esptool-js flashes the device and automatically transitions into the live serial monitor console.",
  },
  {
    id: "faq-ai-skills",
    qZh: "能否让 Claude Code、OpenCode、Trae、Antigravity 或 Cursor 直接学会编写 TinyBlood 代码？",
    qEn: "Can AI coding agents like Claude Code, OpenCode, Trae, Antigravity, or Cursor write valid TinyBlood code?",
    aZh: "可以。仓库内置了符合开放 Agent Skills 标准的 skills/tinyblood 双语技能包，包含 Blood 语法铁律、全部 API 参数与 20 款开发板规格。运行 npx skills add ctkqiang/tinyblood --skill tinyblood 或 ./skills/install.sh 即可一键安装到 12 款主流 AI 编程工具。",
    aEn: "Yes. The repository includes a standards-compliant bilingual Agent Skill at skills/tinyblood covering Blood language rules, full API signatures, and all 20 board specs. Run npx skills add ctkqiang/tinyblood --skill tinyblood or ./skills/install.sh to install it across 12 AI coding harnesses.",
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
    faqEyebrow: "常见问题解答 (FAQ)",
    faqTitle: "关于 TinyBlood、硬件支持与开发流程的高频问题",
    faqSubtitle:
      "快速了解 TinyBlood 的零配置体验、20 款开发板防护机制、WebSerial 烧录与 AI Agent Skills 集成。",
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
    faqEyebrow: "DEVELOPER FAQ",
    faqTitle: "Frequently Asked Questions About TinyBlood",
    faqSubtitle:
      "Straight answers on zero-LLVM setup, 20 built-in board profiles, electrical and memory guards, WebSerial flashing, and AI Agent Skills.",
    heroImageCaption: "Unified Blood embedded workflow across Arduino, ESP32/ESP8266, RP2040, and STM32",
    heroImageBadge: "Live Serial Telemetry · 3.3V/5V Guards",
    footerRepo: "GitHub Repo",
    footerReleases: "Releases",
    footerLlms: "AI Index (llms.txt)",
    footerSitemap: "Sitemap",
  },
};
