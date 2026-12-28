export type Locale = "zh" | "en";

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
  name: string;
  arch: string;
  sram: string;
  flash: string;
  voltage: string;
  maxCurrent: string;
  badge: "Arduino" | "ESP" | "Adafruit";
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

export const ESP8266_PIN_ROWS: PinTelemetryRow[] = [
  {
    pin: "GPIO2",
    pio: "LED_BUILTIN",
    pid: 301,
    mode: "OUTPUT",
    voltageV: "3.29V",
    currentMa: 6,
    signal: "SCAN BLINK",
    ramBytes: 64,
    source: "demo/esp8266_wifi_scanner.blood:169",
  },
  {
    pin: "TX0/IO1",
    pio: "UART0_TX",
    pid: 302,
    mode: "UART",
    voltageV: "3.30V",
    currentMa: 8,
    signal: "115200 8N1",
    ramBytes: 256,
    source: "demo/esp8266_wifi_scanner.blood:182",
  },
  {
    pin: "RF_2G4",
    pio: "WIFI_STA",
    pid: 303,
    mode: "RF_RX",
    voltageV: "3.27V",
    currentMa: 72,
    signal: "CH 1..13",
    ramBytes: 16384,
    source: "demo/esp8266_wifi_scanner.blood:195",
  },
  {
    pin: "A0",
    pio: "ADC0_VDD",
    pid: 304,
    mode: "ADC",
    voltageV: "3.28V",
    currentMa: 1,
    signal: "VDD 3.28V",
    ramBytes: 32,
    source: "demo/esp8266_wifi_scanner.blood:208",
  },
];

export const BOARD_SPECS: BoardSpecRow[] = [
  {
    name: "ESP8266",
    arch: "xtensa32",
    sram: "80 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "12 mA",
    badge: "ESP",
  },
  {
    name: "ESP32",
    arch: "xtensa32",
    sram: "520 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    name: "ESP32-C3",
    arch: "riscv32",
    sram: "400 KB",
    flash: "4 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    name: "ESP32-S3",
    arch: "xtensa32",
    sram: "512 KB",
    flash: "8 MB",
    voltage: "3.30V",
    maxCurrent: "40 mA",
    badge: "ESP",
  },
  {
    name: "Arduino Uno",
    arch: "avr",
    sram: "2 KB",
    flash: "31.5 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    name: "Arduino Mega 2560",
    arch: "avr",
    sram: "8 KB",
    flash: "248 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    name: "Arduino Nano",
    arch: "avr",
    sram: "2 KB",
    flash: "30 KB",
    voltage: "5.00V",
    maxCurrent: "40 mA",
    badge: "Arduino",
  },
  {
    name: "Adafruit Feather M4",
    arch: "thumbv7em",
    sram: "192 KB",
    flash: "512 KB",
    voltage: "3.30V",
    maxCurrent: "20 mA",
    badge: "Adafruit",
  },
];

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

export const COPY = {
  zh: {
    brandSub: "嵌入式 Blood 工具链文档",
    navGuide: "测试与运行",
    navPlayground: "交互演示",
    navShortcuts: "快捷键",
    navBoards: "开发板",
    navDeploy: "静态部署",
    heroBadge: "Stage 1 · ESP8266 WiFi 扫描器演示已就绪",
    heroTitle: "用 Blood 编写嵌入式固件，像 Flutter 一样实时调试硬件",
    heroDesc:
      "TinyBlood 提供面向软硬件工程师的双语串口监视器、逐行 SRAM/Flash 内存画像、电压/PIO/PID 实时表格视图，以及烧录前的硬件容量溢出拦截。",
    heroPrimaryCta: "直接查看运行步骤",
    heroSecondaryCta: "体验交互式终端",
    quickRunLabel: "一行命令启动 ESP8266 WiFi 扫描器演示",
    stepsTitle: "如何测试并运行演示",
    stepsSubtitle: "在仓库根目录执行以下 4 个步骤，无需额外安装硬件驱动即可完整验证。",
    step1Title: "1. 静态类型、所有权与代码规范检查",
    step1Desc: "验证所有 Blood 模块、服务边界与零警告规范检查。",
    step2Title: "2. 运行全部单元测试（含 ESP8266 扫描器）",
    step2Desc: "验证双语输出、逐行内存增量、硬件过压告警、20MB 溢出拦截与热更新事件流。",
    step3Title: "3. 启动 ESP8266 WiFi 扫描器演示",
    step3Desc: "在 ESP8266（80 KB SRAM / 4 MB Flash / 3.30V）配置下扫描 2.4GHz 热点并进入实时交互监视器。",
    step4Title: "4. 运行默认控制器串口监视器",
    step4Desc: "体验 ESP32-C3 的 PWM/ADC 遥测表格与逐行内存日志。",
    playgroundTitle: "ESP8266 交互式串口监视器预览",
    playgroundSubtitle: "无需打开终端即可先体验 Flutter 风格快捷键、硬件表视图与 20MB 溢出拦截告警。",
    tabLogs: "逐行内存日志",
    tabWifi: "WiFi 扫描表",
    tabHardware: "硬件工程师表视图",
    tabGuard: "20MB 溢出拦截",
    actionReload: "r 热重载",
    actionRestart: "R 热重启",
    actionOverflow: "模拟 20MB 溢出",
    actionReset: "恢复正常",
    shortcutsTitle: "Flutter 风格实时监视器快捷键",
    shortcutsSubtitle: "告别每次修改都手动点上传按钮，直接在串口日志中热重载或热重启设备。",
    boardsTitle: "内置开发板硬件规格与防护基线",
    boardsSubtitle: "每个目标板自带精确的 SRAM、Flash 与逻辑耐压上限，烧录前自动校验。",
    deployTitle: "部署到 GitHub Pages 或 AWS S3",
    deploySubtitle: "本文档基于 React + TypeScript + Vite + shadcn/ui 构建，已配置相对路径 base: './'，可直接托管在任意静态存储。",
    colBoard: "开发板",
    colFamily: "生态",
    colArch: "架构",
    colSram: "SRAM 上限",
    colFlash: "Flash 上限",
    colVolt: "逻辑电压",
    colCurr: "单脚上限",
    copied: "已复制",
    copy: "复制",
    footerNote: "TinyBlood · 纯英文零注释 Blood 源码 · 默认中文 / 辅助英文文档与监视器界面",
  },
  en: {
    brandSub: "Embedded Blood Toolchain Docs",
    navGuide: "Test & Run",
    navPlayground: "Live Preview",
    navShortcuts: "Shortcuts",
    navBoards: "Boards",
    navDeploy: "Static Deploy",
    heroBadge: "Stage 1 · ESP8266 WiFi Scanner Demo Ready",
    heroTitle: "Build Embedded Firmware in Blood with Flutter-Speed Live Debugging",
    heroDesc:
      "TinyBlood brings per-line SRAM/Flash telemetry, hardware engineer table views (voltage, PIO, PID, current), pre-flash memory overflow guards, and r/R hot reload to Arduino, ESP, and Adafruit targets.",
    heroPrimaryCta: "Test & Run Guide",
    heroSecondaryCta: "Try Interactive Monitor",
    quickRunLabel: "Launch the ESP8266 WiFi scanner demo in one command",
    stepsTitle: "How to Test & Run the Demo",
    stepsSubtitle: "Run these four commands from the repository root to verify and launch without extra hardware setup.",
    step1Title: "1. Typecheck, ownership & lint verification",
    step1Desc: "Confirm every Blood module, typed service layer, and zero-warning lint gate passes.",
    step2Title: "2. Run the full unit test suite (including ESP8266 scanner)",
    step2Desc: "Verifies bilingual output, per-line RAM deltas, over-voltage alerts, 20MB overflow blocking, and hot reload events.",
    step3Title: "3. Launch the ESP8266 WiFi Scanner demo",
    step3Desc: "Runs a 2.4GHz scan against the ESP8266 profile (80 KB SRAM / 4 MB Flash / 3.30V) inside the interactive monitor.",
    step4Title: "4. Launch the default ESP32-C3 monitor demo",
    step4Desc: "Inspect PWM/ADC hardware table telemetry and per-line SRAM tracking.",
    playgroundTitle: "ESP8266 Interactive Serial Monitor Preview",
    playgroundSubtitle: "Try the Flutter-style hotkeys, hardware engineer telemetry table, and 20MB-on-4MB overflow guard directly in the browser.",
    tabLogs: "Per-Line Memory Logs",
    tabWifi: "WiFi Scan Table",
    tabHardware: "Hardware Table View",
    tabGuard: "20MB Overflow Guard",
    actionReload: "r Hot Reload",
    actionRestart: "R Hot Restart",
    actionOverflow: "Simulate 20MB Overflow",
    actionReset: "Reset",
    shortcutsTitle: "Flutter-Style Live Monitor Shortcuts",
    shortcutsSubtitle: "Stop clicking upload manually on every edit—trigger incremental reload or full restart straight from the monitor.",
    boardsTitle: "Built-in Board Profiles & Guard Baselines",
    boardsSubtitle: "Every target profile enforces exact SRAM, Flash, and logic voltage limits before flashing.",
    deployTitle: "Deploy to GitHub Pages or AWS S3",
    deploySubtitle: "Built with React + TypeScript + Vite + shadcn/ui using relative base './' for zero-config static hosting.",
    colBoard: "Board",
    colFamily: "Family",
    colArch: "Arch",
    colSram: "SRAM Limit",
    colFlash: "Flash Limit",
    colVolt: "Logic Voltage",
    colCurr: "Pin Current",
    copied: "Copied",
    copy: "Copy",
    footerNote: "TinyBlood · Pure English zero-comment Blood source · Chinese-default / English-secondary docs & monitor UX",
  },
} as const;
