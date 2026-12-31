export type Locale = "zh" | "en";

export type BoardFamily =
  | "Arduino"
  | "ESP"
  | "Raspberry Pi"
  | "STM32"
  | "Adafruit"
  | "Teensy"
  | "AVR";

export type SandboxBoardKey =
  | "ArduinoUno"
  | "ArduinoMega"
  | "ArduinoNano"
  | "ArduinoLeonardo"
  | "ArduinoDue"
  | "ArduinoUnoR4"
  | "ArduinoMkrWifi1010"
  | "Esp32"
  | "Esp32C3"
  | "Esp32S3"
  | "Esp32C6"
  | "Esp8266"
  | "RaspberryPiPico"
  | "RaspberryPiPicoW"
  | "Stm32F103"
  | "Stm32F411"
  | "AdafruitFeather"
  | "AdafruitFeatherNrf52840"
  | "Teensy41"
  | "Attiny85";

export interface WifiAp {
  ssid: string;
  bssid: string;
  channel: number;
  rssi: number;
  bars: string;
  auth: string;
  hidden: boolean;
}

export interface PinTelemetryRow {
  pin: string;
  pio: string;
  pid: number;
  mode: string;
  voltageV: string;
  currentMa: number;
  signal: string;
  ramBytes: number;
  source: string;
  overVoltage?: boolean;
}

export interface BoardSpecRow {
  key: SandboxBoardKey;
  name: string;
  arch: string;
  sramBytes: number;
  flashBytes: number;
  logicVoltageMv: number;
  maxCurrentMa: number;
  defaultBaud: number;
  sram: string;
  flash: string;
  voltage: string;
  maxCurrent: string;
  badge: BoardFamily;
}

export interface PurchaseSource {
  id: string;
  label: string;
  searchUrl: (query: string) => string;
}

export interface ShortcutItem {
  key: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
}

export const WIFI_NETWORKS: WifiAp[] = [
  {
    ssid: "Lab-ESP-2.4G",
    bssid: "A4:CF:12:8B:31:04",
    channel: 6,
    rssi: -42,
    bars: "[####]",
    auth: "WPA2-PSK",
    hidden: false,
  },
  {
    ssid: "TinyBlood-Bench",
    bssid: "24:6F:28:11:9A:C0",
    channel: 1,
    rssi: -57,
    bars: "[### ]",
    auth: "WPA/WPA2",
    hidden: false,
  },
  {
    ssid: "IoT-Sensor-Mesh",
    bssid: "EC:FA:BC:44:02:19",
    channel: 11,
    rssi: -71,
    bars: "[##  ]",
    auth: "WPA2-PSK",
    hidden: false,
  },
  {
    ssid: "",
    bssid: "5C:CF:7F:90:E1:72",
    channel: 3,
    rssi: -84,
    bars: "[#   ]",
    auth: "OPEN",
    hidden: true,
  },
];

export const BOARD_SPECS: BoardSpecRow[] = [
  {
    key: "ArduinoUno",
    name: "Arduino Uno",
    arch: "avr",
    sramBytes: 2048,
    flashBytes: 32256,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "2 KB",
    flash: "31.5 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoMega",
    name: "Arduino Mega 2560",
    arch: "avr",
    sramBytes: 8192,
    flashBytes: 253952,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "8 KB",
    flash: "248 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoNano",
    name: "Arduino Nano",
    arch: "avr",
    sramBytes: 2048,
    flashBytes: 30720,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "2 KB",
    flash: "30 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoLeonardo",
    name: "Arduino Leonardo",
    arch: "avr",
    sramBytes: 2560,
    flashBytes: 28672,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "2.5 KB",
    flash: "28 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoDue",
    name: "Arduino Due",
    arch: "thumbv7m",
    sramBytes: 98304,
    flashBytes: 524288,
    logicVoltageMv: 3300,
    maxCurrentMa: 15,
    defaultBaud: 115200,
    sram: "96 KB",
    flash: "512 KB",
    voltage: "3.30V",
    maxCurrent: "15 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoUnoR4",
    name: "Arduino Uno R4",
    arch: "thumbv7em",
    sramBytes: 32768,
    flashBytes: 262144,
    logicVoltageMv: 5000,
    maxCurrentMa: 8,
    defaultBaud: 115200,
    sram: "32 KB",
    flash: "256 KB",
    voltage: "5.00V",
    maxCurrent: "8 mA",
    badge: "Arduino",
  },
  {
    key: "ArduinoMkrWifi1010",
    name: "Arduino MKR WiFi 1010",
    arch: "thumbv6m",
    sramBytes: 32768,
    flashBytes: 262144,
    logicVoltageMv: 3300,
    maxCurrentMa: 7,
    defaultBaud: 115200,
    sram: "32 KB",
    flash: "256 KB",
    voltage: "3.30V",
    maxCurrent: "7 mA",
    badge: "Arduino",
  },
  {
    key: "Esp32",
    name: "ESP32",
    arch: "xtensa32",
    sramBytes: 532480,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "520 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    key: "Esp32C3",
    name: "ESP32-C3",
    arch: "riscv32",
    sramBytes: 409600,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "400 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    key: "Esp32S3",
    name: "ESP32-S3",
    arch: "xtensa32",
    sramBytes: 524288,
    flashBytes: 8388608,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "512 KB",
    flash: "8 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    key: "Esp32C6",
    name: "ESP32-C6",
    arch: "riscv32",
    sramBytes: 524288,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "512 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    key: "Esp8266",
    name: "ESP8266",
    arch: "xtensa32",
    sramBytes: 81920,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 12,
    defaultBaud: 115200,
    sram: "80 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "12 mA",
    badge: "ESP",
  },
  {
    key: "RaspberryPiPico",
    name: "Raspberry Pi Pico",
    arch: "thumbv6m",
    sramBytes: 270336,
    flashBytes: 2097152,
    logicVoltageMv: 3300,
    maxCurrentMa: 12,
    defaultBaud: 115200,
    sram: "264 KB",
    flash: "2 MB",
    voltage: "3.30V",
    maxCurrent: "12 mA",
    badge: "Raspberry Pi",
  },
  {
    key: "RaspberryPiPicoW",
    name: "Raspberry Pi Pico W",
    arch: "thumbv6m",
    sramBytes: 270336,
    flashBytes: 2097152,
    logicVoltageMv: 3300,
    maxCurrentMa: 12,
    defaultBaud: 115200,
    sram: "264 KB",
    flash: "2 MB",
    voltage: "3.30V",
    maxCurrent: "12 mA",
    badge: "Raspberry Pi",
  },
  {
    key: "Stm32F103",
    name: "STM32F103 (Blue Pill)",
    arch: "thumbv7m",
    sramBytes: 20480,
    flashBytes: 65536,
    logicVoltageMv: 3300,
    maxCurrentMa: 20,
    defaultBaud: 115200,
    sram: "20 KB",
    flash: "64 KB",
    voltage: "3.30V",
    maxCurrent: "20 mA",
    badge: "STM32",
  },
  {
    key: "Stm32F411",
    name: "STM32F411 (Black Pill)",
    arch: "thumbv7em",
    sramBytes: 131072,
    flashBytes: 524288,
    logicVoltageMv: 3300,
    maxCurrentMa: 20,
    defaultBaud: 115200,
    sram: "128 KB",
    flash: "512 KB",
    voltage: "3.30V",
    maxCurrent: "20 mA",
    badge: "STM32",
  },
  {
    key: "AdafruitFeather",
    name: "Adafruit Feather M4",
    arch: "thumbv7em",
    sramBytes: 196608,
    flashBytes: 524288,
    logicVoltageMv: 3300,
    maxCurrentMa: 20,
    defaultBaud: 115200,
    sram: "192 KB",
    flash: "512 KB",
    voltage: "3.30V",
    maxCurrent: "20 mA",
    badge: "Adafruit",
  },
  {
    key: "AdafruitFeatherNrf52840",
    name: "Adafruit Feather nRF52840",
    arch: "thumbv7em",
    sramBytes: 262144,
    flashBytes: 1048576,
    logicVoltageMv: 3300,
    maxCurrentMa: 20,
    defaultBaud: 115200,
    sram: "256 KB",
    flash: "1 MB",
    voltage: "3.30V",
    maxCurrent: "20 mA",
    badge: "Adafruit",
  },
  {
    key: "Teensy41",
    name: "Teensy 4.1",
    arch: "thumbv7em",
    sramBytes: 1048576,
    flashBytes: 8388608,
    logicVoltageMv: 3300,
    maxCurrentMa: 4,
    defaultBaud: 115200,
    sram: "1 MB",
    flash: "8 MB",
    voltage: "3.30V",
    maxCurrent: "4 mA",
    badge: "Teensy",
  },
  {
    key: "Attiny85",
    name: "ATtiny85",
    arch: "avr",
    sramBytes: 512,
    flashBytes: 8192,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
    defaultBaud: 115200,
    sram: "512 B",
    flash: "8 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "AVR",
  },
];

export const PURCHASE_SOURCES: Record<Locale, PurchaseSource[]> = {
  zh: [
    {
      id: "lcsc",
      label: "立创商城",
      searchUrl: (query) => `https://so.szlcsc.com/global.html?k=${encodeURIComponent(query)}`,
    },
    {
      id: "taobao",
      label: "淘宝",
      searchUrl: (query) => `https://s.taobao.com/search?q=${encodeURIComponent(query)}`,
    },
    {
      id: "pdd",
      label: "拼多多",
      searchUrl: (query) =>
        `https://mobile.yangkeduo.com/search_result.html?search_key=${encodeURIComponent(query)}`,
    },
    {
      id: "alibaba",
      label: "阿里巴巴",
      searchUrl: (query) =>
        `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(query)}`,
    },
  ],
  en: [
    {
      id: "amazon",
      label: "Amazon",
      searchUrl: (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query)}`,
    },
    {
      id: "adafruit",
      label: "Adafruit",
      searchUrl: (query) =>
        `https://www.adafruit.com/search?q=${encodeURIComponent(query)}`,
    },
    {
      id: "sparkfun",
      label: "SparkFun",
      searchUrl: (query) =>
        `https://www.sparkfun.com/catalogsearch/result/?q=${encodeURIComponent(query)}`,
    },
  ],
};

export const SHORTCUTS: ShortcutItem[] = [
  {
    key: "r",
    titleZh: "热重载 (Hot Reload)",
    titleEn: "Hot Reload",
    descZh: "增量同步固件更新到设备，保留当前串口日志上下文。",
    descEn: "Incremental firmware sync to target device while preserving log state.",
  },
  {
    key: "R",
    titleZh: "热重启 (Shift+R)",
    titleEn: "Hot Restart (Shift+R)",
    descZh: "全量重编并重新烧录固件，自动复位并清空旧会话状态。",
    descEn: "Full rebuild and re-upload to device with a clean runtime reset.",
  },
  {
    key: "t",
    titleZh: "硬件工程师表格视图",
    titleEn: "Hardware Table View",
    descZh: "以实时表格查看引脚、PIO/外设、PID、电压、电流、信号与源码行号。",
    descEn: "Inspect PIN, PIO/peripheral, PID, voltage, current, signal, and source line in a table.",
  },
  {
    key: "m",
    titleZh: "固件内存汇总",
    titleEn: "Memory Summary",
    descZh: "统计日志总行数、峰值 SRAM/Flash 以及最高内存消耗代码行。",
    descEn: "Summarize log lines, peak SRAM/Flash, and the heaviest allocating line.",
  },
  {
    key: "w",
    titleZh: "打开本地网页门户 (Studio)",
    titleEn: "Launch Web Portal (Studio)",
    descZh: "立即启动纯 Blood 驱动的 127.0.0.1:4177 本地硬件分析、SVG 内存曲线与原生直刷门户。",
    descEn: "Launch the 100% pure-Blood 127.0.0.1:4177 hardware profiler, SVG memory graph & USB flash portal.",
  },
  {
    key: "l",
    titleZh: "中英双语切换",
    titleEn: "Toggle Locale",
    descZh: "在默认中文与辅助英文输出之间即时切换，无需重启监视器。",
    descEn: "Switch live between Chinese (default) and English output without restarting.",
  },
  {
    key: "c / h / q",
    titleZh: "清屏 / 帮助 / 退出",
    titleEn: "Clear / Help / Quit",
    descZh: "清空日志缓冲区、打印快捷键提示或安全结束串口监视器。",
    descEn: "Clear the buffer, print available shortcuts, or stop the session cleanly.",
  },
];

export const STARTER_BLOOD_CODE = `namespace my_firmware

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "my-sensor",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )
        session.stage_image(32768, 262144, "main.blood", 10, "init_sensor()")
        let _ = session.record_pin_telemetry(
            "GPIO4", "ADC1/CH4", 101, "ADC", 1650, 2, "RAW 2048", 64,
            "main.blood", 12, "adc.sample(GPIO4)",
        )
        let line = session.ingest_line(.Info, "main.blood", 15, 32832, 262144, "sensor ready")
        std.sys.Stdio.write_out("\${session.hardware_table()}\\n\${line}\\n")?
    }
}`;

export const COPY = {
  zh: {
    brandSub: "嵌入式 Blood 固件包文档",
    navFeatures: "亮点",
    navInstall: "安装指南",
    navApi: "API 文档",
    navPlayground: "沙盒演练场",
    navUiPlayground: "屏幕 UI",
    navFlasher: "WebSerial 烧录",
    navShortcuts: "快捷键",
    navBoards: "开发板",
    navSkills: "AI 技能",
    navFaq: "常见问题",
    heroBadge: "TinyBlood · 面向 Arduino / ESP / Pico / STM32 / Adafruit / Teensy 的嵌入式包",
    heroTitle: "只需安装一个 Blood 包，实时开发、监控与热更新嵌入式固件",
    heroDesc:
      "无需手动折腾 LLVM 或外部 IDE。安装 TinyBlood 即可获得逐行 SRAM/Flash 内存日志、硬件工程师电压/PIO/PID 实时表格、烧录前容量溢出拦截，以及下方自带模拟环境的在线沙盒。",
    heroPrimaryCta: "开始安装",
    heroSecondaryCta: "进入沙盒演练场",
    quickInstallLabel: "在你的 Blood 项目中添加 TinyBlood 依赖",
    installTitle: "如何安装与开始编写代码",
    installSubtitle: "只需安装 Blood CLI 和 TinyBlood 包即可在 macOS、Linux、Windows 上零硬件启动开发与测试。",
    installStep1Title: "1. 前置条件（无需安装 LLVM / Arduino IDE）",
    installStep1Desc: "确认终端已有 Blood 工具链，验证版本即可开始。",
    installStep2Title: "2. 安装 TinyBlood 包",
    installStep2Desc: "在新建的 Blood 项目中直接添加包依赖，或克隆仓库以本地路径引入。",
    installStep3Title: "3. 验证包与单元测试",
    installStep3Desc: "执行类型、所有权、规范检查与全部内置模拟测试。",
    installStep4Title: "4. 编写你的第一个固件入口 (main.blood)",
    installStep4Desc: "Blood 无 import 语句，直接通过点路径调用 tinyblood.* 并用 provide 注入硬件或模拟层。",
    apiTitle: "完整 API 参考文档",
    apiSubtitle:
      "按命名空间、类型与函数逐一详解每个公开接口：完整 Blood 签名、每个参数的类型与传递方式（read / mut）、字段与枚举变体、返回值语义、能力依赖（needs）及错误类型（fails）。",
    playgroundTitle: "在线沙盒演练场（模拟硬件环境）",
    playgroundSubtitle:
      "直接在虚拟环境中编辑 Blood 代码、切换 monitor/board.blood 中的全部 20 款开发板，实时体验逐行内存增量、ESP8266 WiFi 扫描、过压告警与 20MB 溢出拦截。",
    localDemoTitle: "在本地终端运行内置演示",
    localDemoDesc: "安装完成后，也可以直接在仓库根目录启动真实 CLI 交互监视器：",
    flasherTitle: "一键烧录 /demo 固件并打开实时串口监视器",
    flasherSubtitle:
      "选择仓库 /demo 发布的官方固件镜像（自动关联 GitHub Releases），通过浏览器 Web Serial 直接烧录进你的开发板，并在同一页面实时查看设备运行日志与发送串口指令。",
    shortcutsTitle: "实时监视器快捷键",
    shortcutsSubtitle: "告别每次修改都手动点上传按钮，直接在串口日志中热重载或热重启设备。",
    boardsTitle: "内置开发板硬件规格与防护基线",
    boardsSubtitle: "完整同步自 monitor/board.blood，每个目标板自带精确的 SRAM、Flash 与逻辑耐压上限，烧录前自动校验。",
    skillsTitle: "AI 编程智能体技能包 (skills/tinyblood)",
    skillsSubtitle:
      "内置符合开放 Agent Skills 标准的单页中英双语技能包，可通过通用 skills CLI（npx skills）或内置 install.sh 安装到 OpenCode、Trae、Antigravity、Kiro CLI、Hermes Agent、Cursor、Codex、Windsurf、Cline 与 GitHub Copilot 等工具。",
    colTarget: "Blood 枚举",
    colBoard: "开发板",
    colFamily: "生态",
    colArch: "架构",
    colSram: "SRAM 上限",
    colFlash: "Flash 上限",
    colVolt: "逻辑电压",
    colCurr: "单脚上限",
    colBaud: "默认波特率",
    colPurchase: "购买渠道",
    allFamilies: "全部",
    copied: "已复制",
    copy: "复制",
    footerNote: "TinyBlood · 面向 Blood 语言的嵌入式固件开发包",
  },
  en: {
    brandSub: "Embedded Blood Package Docs",
    navFeatures: "Features",
    navInstall: "Install",
    navApi: "API Reference",
    navPlayground: "Playground",
    navUiPlayground: "Screen UI",
    navFlasher: "WebSerial Flash",
    navShortcuts: "Shortcuts",
    navBoards: "Boards",
    navSkills: "AI Skills",
    navFaq: "FAQ",
    heroBadge: "TinyBlood · Embedded Blood Package for Arduino / ESP / Pico / STM32 / Adafruit / Teensy",
    heroTitle: "Install One Blood Package. Build, Inspect & Hot-Reload Embedded Firmware.",
    heroDesc:
      "No manual LLVM or Arduino IDE setup required to get started. TinyBlood gives you per-line SRAM/Flash logs, hardware engineer voltage/PIO/PID table views, pre-flash overflow guards, and an interactive sandbox below.",
    heroPrimaryCta: "Install Guide",
    heroSecondaryCta: "Open Sandbox Playground",
    quickInstallLabel: "Add TinyBlood to your Blood project",
    installTitle: "Installation & First Firmware",
    installSubtitle: "Install the Blood CLI and add TinyBlood to start coding and testing across macOS, Linux, and Windows.",
    installStep1Title: "1. Prerequisite (No LLVM or Arduino IDE needed)",
    installStep1Desc: "Make sure the Blood CLI is installed and available in your shell.",
    installStep2Title: "2. Install the TinyBlood Package",
    installStep2Desc: "Add TinyBlood via blood pkg in a new project, or clone the repo locally.",
    installStep3Title: "3. Verify Installation & Tests",
    installStep3Desc: "Run compile-time checks, lint rules, and the deterministic hardware test suite.",
    installStep4Title: "4. Write Your First Firmware (main.blood)",
    installStep4Desc: "Blood uses dotted paths with no imports; wire real or simulated hardware via provide.",
    apiTitle: "Comprehensive API Reference",
    apiSubtitle:
      "Full namespace, type, and function specification documenting exact Blood signatures, every parameter (type, passing mode, meaning), struct fields, enum variants, return values, capabilities (needs), and errors (fails).",
    playgroundTitle: "Interactive Sandbox Playground (Virtual Hardware)",
    playgroundSubtitle:
      "Edit Blood code directly in a virtual hardware sandbox, switch across all 20 boards from monitor/board.blood, run ESP8266 WiFi scan presets, and test over-voltage or 20MB flash overflow guards live.",
    localDemoTitle: "Run Built-in Demos Locally",
    localDemoDesc: "After installation, run the real interactive terminal monitor from the repo root:",
    flasherTitle: "Flash /demo Firmware & Live Serial Monitor",
    flasherSubtitle:
      "Pick an official /demo firmware release from GitHub Releases, flash it directly onto your device in the browser over Web Serial, and immediately monitor live boot output and send serial commands in the same panel.",
    shortcutsTitle: "Live Monitor Shortcuts",
    shortcutsSubtitle: "Stop clicking upload manually on every edit—trigger incremental reload or full restart straight from the monitor.",
    boardsTitle: "Built-in Board Profiles & Guard Baselines",
    boardsSubtitle: "Synced directly from monitor/board.blood. Every target enforces exact SRAM, Flash, and logic voltage limits before flashing.",
    skillsTitle: "AI Agent Skills Package (skills/tinyblood)",
    skillsSubtitle:
      "Ships a single-page bilingual (Chinese + English) Agent Skill following the open SKILL.md standard—install with the universal skills CLI (npx skills) or the bundled install.sh for OpenCode, Trae, Antigravity, Kiro CLI, Hermes Agent, Cursor, Codex, Windsurf, Cline, and GitHub Copilot.",
    colTarget: "BoardTarget",
    colBoard: "Board",
    colFamily: "Family",
    colArch: "Arch",
    colSram: "SRAM Limit",
    colFlash: "Flash Limit",
    colVolt: "Logic Voltage",
    colCurr: "Pin Current",
    colBaud: "Baud",
    colPurchase: "Purchase",
    allFamilies: "All",
    copied: "Copied",
    copy: "Copy",
    footerNote: "TinyBlood · Embedded Firmware Package for Blood",
  },
} as const;
