import type { ApiDocItem } from "@/data/apiTypes";

export const API_I18N_DOCS: ApiDocItem[] = [
  {
    id: "i18n-locale",
    namespace: "tinyblood.i18n",
    name: "Locale",
    kind: "enum",
    sourceFile: "i18n/message.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum Locale {
    Zh,
    En,
}`,
    summaryZh:
      "TinyBlood 的双语环境枚举，控制串口监视器横幅、逐行内存日志标签、硬件工程师表格表头、过压与容量溢出诊断以及交互式命令提示的语言。",
    summaryEn:
      "Bilingual locale enum controlling monitor banners, per-line memory log labels, hardware engineer table headers, fault diagnostics, and interactive command prompts.",
    remarksZh:
      "TinyBlood 约定默认面向中文开发者（Locale.Zh），同时保留英文（Locale.En）作为一等辅助语言。由于派生了 Copy，可在日志器、诊断函数与事件流之间按值零成本传递。",
    remarksEn:
      "TinyBlood defaults to Chinese (Locale.Zh) with English (Locale.En) as first-class secondary output. Because Locale derives Copy, it is passed by value with zero allocation overhead.",
    variants: [
      {
        name: ".Zh",
        descZh: "简体中文输出（默认）。所有 FirmwareLogger.default() 与 MonitorSession.new() 均以此初始化。",
        descEn: "Simplified Chinese output (default). Initialized by FirmwareLogger.default() and MonitorSession.new().",
      },
      {
        name: ".En",
        descZh: "英文输出（辅助）。可在构造日志器时显式指定，或在运行期按 l / 调用 toggle_locale() 切换。",
        descEn: "English output (secondary). Select explicitly on logger creation or switch live via toggle_locale() or the l shortcut.",
      },
    ],
    example: `namespace app.locale_demo

pub fn configure_english_logger() -> tinyblood.logger.FirmwareLogger {
    let logger = tinyblood.logger.FirmwareLogger.new(.En)
    logger
}`,
    seeAlso: [
      { id: "i18n-default-locale", label: "default_locale" },
      { id: "i18n-toggle-locale", label: "toggle_locale" },
      { id: "i18n-text", label: "text" },
    ],
  },
  {
    id: "i18n-message-key",
    namespace: "tinyblood.i18n",
    name: "MessageKey",
    kind: "enum",
    sourceFile: "i18n/message.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum MessageKey {
    BannerTitle,
    HotReloadHint, HotRestartHint, TableHint, MemorySummaryHint,
    LocaleHint, ClearHint, HelpHint, QuitHint,
    HotReloadStarted, HotReloadDone, HotRestartStarted, HotRestartDone,
    UploadFailed, UploadBlockedOverflow,
    RamLabel, FlashLabel, PeakRamLabel, PeakFlashLabel,
    HeaviestLineLabel, TotalLinesLabel, MemoryWarningTag, MemorySummaryTitle,
    LocaleSwitchedNotice, ScreenClearedNotice, MonitorStoppedNotice,
    UnknownCommandNotice, PromptLabel,
    BoardLabel, PortLabel, BaudLabel, RevisionLabel, EventsLabel,
    HwTableTitle, ColPin, ColPio, ColPid, ColMode, ColVoltage,
    ColCurrent, ColSignal, ColMemory, ColSource, ColStatus,
    StatusOk, StatusOverVoltage,
    DiagHeaderFlashOverflow, DiagHeaderSramOverflow, DiagHeaderOverVoltage,
    DiagHeaderInvalidPin, DiagHeaderBusFault,
    DiagLocationLabel, DiagUsageLabel, DiagExcessLabel,
    DiagDeviceDangerNotice, DiagOverVoltageDangerNotice,
}`,
    summaryZh:
      "穷尽式强类型文案键枚举（共 56 个变体），覆盖监视器、内存报告、硬件表格与故障诊断全部可见字符串。与 tinyblood.i18n.text() 配合，确保中英文翻译在编译期始终同步无遗漏。",
    summaryEn:
      "Exhaustive typed message key enum (56 variants) covering every user-visible string across monitor banners, memory reports, hardware tables, and diagnostics. Paired with tinyblood.i18n.text() for compile-time translation safety.",
    variants: [
      {
        name: "BannerTitle .. QuitHint",
        descZh: "监视器标题与 8 条交互快捷键说明（r/R/t/m/l/c/h/q）。",
        descEn: "Monitor banner title and all 8 shortcut help descriptions (r/R/t/m/l/c/h/q).",
      },
      {
        name: "HotReloadStarted .. UploadBlockedOverflow",
        descZh: "热重载/热重启开始与完成文案、上传失败提示以及烧录前容量溢出拦截告警。",
        descEn: "Hot reload/restart lifecycle notices, upload failure tag, and overflow block header.",
      },
      {
        name: "RamLabel .. MemorySummaryTitle",
        descZh: "逐行日志与内存报告标签（内存/RAM、闪存/FLASH、峰值、最高消耗行、高内存告警）。",
        descEn: "Per-line log and memory report labels (RAM, FLASH, peak usage, heaviest line, HIGH-MEM).",
      },
      {
        name: "LocaleSwitchedNotice .. EventsLabel",
        descZh: "会话状态通知、交互提示符（命令 [r/R/t/m/l/c/h/q] > ）以及板卡元信息字段名。",
        descEn: "Session notices, interactive prompt string, and board/port/baud/revision/event labels.",
      },
      {
        name: "HwTableTitle .. StatusOverVoltage",
        descZh: "硬件实时表标题、10 列列名以及引脚正常/过压危险状态文案。",
        descEn: "Hardware live table title, all 10 column headers, and OK / OVER-V! status strings.",
      },
      {
        name: "DiagHeaderFlashOverflow .. DiagDeviceDangerNotice",
        descZh: "Flash 溢出、SRAM 溢出、过压、无效引脚、总线故障标题及源码定位/用量/超出量/危险警告。",
        descEn: "Fault diagnostic headers (Flash/SRAM overflow, over-voltage, invalid pin, bus fault) and metric labels.",
      },
    ],
    seeAlso: [
      { id: "i18n-text", label: "text" },
      { id: "logger-format-line-diagnostic", label: "format_line_diagnostic" },
    ],
  },
  {
    id: "i18n-default-locale",
    namespace: "tinyblood.i18n",
    name: "default_locale",
    kind: "fn",
    sourceFile: "i18n/message.blood",
    declaration: "pub fn default_locale() -> Locale",
    summaryZh: "返回 TinyBlood 全局默认语言设置（Locale.Zh），供自定义扩展模块与测试统一对齐默认行为。",
    summaryEn: "Returns the package-wide default locale (Locale.Zh) so custom tools and tests stay aligned with TinyBlood defaults.",
    params: [],
    returns: {
      type: "Locale",
      descZh: "恒定返回 Locale.Zh。",
      descEn: "Always returns Locale.Zh.",
    },
    example: `namespace app.i18n_check

pub fn initial_banner_title() -> str {
    let loc = tinyblood.i18n.default_locale()
    tinyblood.i18n.text(loc, .BannerTitle)
}`,
    exampleOutputZh: `"TinyBlood 串口监视器、硬件表视图与实时热更新工具链"`,
    exampleOutputEn: `Locale.Zh -> localized banner string (switch to Locale.En for "TinyBlood Serial Monitor, Hardware Table & Live Reload")`,
    seeAlso: [
      { id: "i18n-locale", label: "Locale" },
      { id: "i18n-toggle-locale", label: "toggle_locale" },
    ],
  },
  {
    id: "i18n-toggle-locale",
    namespace: "tinyblood.i18n",
    name: "toggle_locale",
    kind: "fn",
    sourceFile: "i18n/message.blood",
    declaration: "pub fn toggle_locale(locale: Locale) -> Locale",
    summaryZh: "无副作用纯函数：将当前语言在中文 (.Zh) 与英文 (.En) 之间翻转。MonitorSession 在处理快捷键 l 时内部调用此函数。",
    summaryEn: "Pure toggle function flipping .Zh to .En and .En to .Zh. Used internally by MonitorSession when handling the l shortcut.",
    params: [
      {
        name: "locale",
        type: "Locale",
        passing: "read",
        constraint: ".Zh | .En",
        descZh: "当前语言枚举值。",
        descEn: "Current active locale value.",
      },
    ],
    returns: {
      type: "Locale",
      descZh: "传入 .Zh 时返回 .En；传入 .En 时返回 .Zh。",
      descEn: "Returns .En for .Zh, and .Zh for .En.",
    },
    example: `namespace app.locale_switch

pub fn flip_logger_language(mut logger: tinyblood.logger.FirmwareLogger) -> str {
    let next = tinyblood.i18n.toggle_locale(logger.locale)
    logger.set_locale(next)
    tinyblood.i18n.text(next, .LocaleSwitchedNotice)
}`,
    exampleOutputZh: `"Display language switched to English"`,
    exampleOutputEn: `"Display language switched to English"`,
    seeAlso: [
      { id: "logger-firmware-logger", label: "FirmwareLogger.set_locale" },
      { id: "monitor-session", label: "MonitorSession.handle_input" },
    ],
  },
  {
    id: "i18n-locale-code",
    namespace: "tinyblood.i18n",
    name: "locale_code",
    kind: "fn",
    sourceFile: "i18n/message.blood",
    declaration: "pub fn locale_code(locale: Locale) -> str",
    summaryZh: "将 Locale 枚举转换为小写双字母语言代码（\"zh\" 或 \"en\"），适合输出到监视器横幅、遥测元数据或 CLI 状态栏。",
    summaryEn: "Converts a Locale enum into its lowercase two-letter ISO code (\"zh\" or \"en\") for banners, telemetry headers, or CLI status lines.",
    params: [
      {
        name: "locale",
        type: "Locale",
        passing: "read",
        constraint: ".Zh | .En",
        descZh: "需要获取语言代码的枚举值。",
        descEn: "Locale enum value to format.",
      },
    ],
    returns: {
      type: "str",
      descZh: ".Zh 返回 \"zh\"，.En 返回 \"en\"。",
      descEn: "Returns \"zh\" for .Zh and \"en\" for .En.",
    },
    example: `namespace app.header_tag

pub fn session_tag(session: tinyblood.monitor.MonitorSession) -> str {
    let code = tinyblood.i18n.locale_code(session.locale())
    "[\${session.firmware}:\${code}]"
}`,
    exampleOutputZh: `"[esp32-controller:zh]"`,
    exampleOutputEn: `"[esp32-controller:zh]"`,
    seeAlso: [{ id: "i18n-locale", label: "Locale" }],
  },
  {
    id: "i18n-text",
    namespace: "tinyblood.i18n",
    name: "text",
    kind: "fn",
    sourceFile: "i18n/message.blood",
    declaration: "pub fn text(locale: Locale, key: MessageKey) -> str",
    summaryZh: "根据目标语言与强类型 MessageKey 返回对应的完整本地化文本。适用于构建与 TinyBlood 风格一致的自定义 CLI 提示、报表表头或错误提示。",
    summaryEn: "Resolves the localized string for a given Locale and MessageKey. Use this when building custom CLI prompts, reports, or wrappers consistent with TinyBlood output.",
    params: [
      {
        name: "locale",
        type: "Locale",
        passing: "read",
        constraint: ".Zh | .En",
        descZh: "目标输出语言。",
        descEn: "Target output language.",
      },
      {
        name: "key",
        type: "MessageKey",
        passing: "read",
        constraint: "56 MessageKey variants",
        descZh: "待解析的强类型词条键。",
        descEn: "Typed localization key to look up.",
      },
    ],
    returns: {
      type: "str",
      descZh: "对应语言的本地化字符串，保证非空且无运行时缺失键错误。",
      descEn: "Non-empty localized string guaranteed at compile time.",
    },
    example: `namespace app.prompt_helper

pub fn render_prompt(session: tinyblood.monitor.MonitorSession) -> str {
    tinyblood.i18n.text(session.locale(), .PromptLabel)
}`,
    exampleOutputZh: `"命令 [r/R/t/m/l/c/h/q] > "`,
    exampleOutputEn: `"cmd [r/R/t/m/l/c/h/q] > "`,
    seeAlso: [
      { id: "i18n-message-key", label: "MessageKey" },
      { id: "i18n-locale", label: "Locale" },
    ],
  },
];
