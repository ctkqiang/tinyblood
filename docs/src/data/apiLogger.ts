import type { ApiDocItem } from "@/data/apiTypes";

export const API_LOGGER_DOCS: ApiDocItem[] = [
  {
    id: "logger-firmware-logger",
    namespace: "tinyblood.logger",
    name: "FirmwareLogger",
    kind: "struct",
    sourceFile: "logger/logger.blood",
    declaration: `pub struct FirmwareLogger {
    pub locale: tinyblood.i18n.Locale,
    pub high_sram_threshold_percent: u64,
    pub entries: Vec<LogEntry>,
    priv next_seq: u64,
    priv last_memory: Option<MemorySnapshot>,
}`,
    summaryZh:
      "嵌入式固件逐行内存日志器。每次记录日志时自动计算相对上一行的 SRAM/Flash 字节增量、检测高内存告警阈值，并可随时生成包含峰值与最耗内存代码行（hotspot）的分析报告。",
    summaryEn:
      "Stateful per-line firmware logger. Automatically computes SRAM/Flash byte deltas against the previous log entry, flags high-memory threshold crossings, and aggregates peak usage and hottest allocating source lines.",
    fields: [
      {
        name: "locale",
        type: "tinyblood.i18n.Locale",
        visibility: "pub",
        descZh: "当前格式化输出使用的语言，默认 Locale.Zh。",
        descEn: "Active output locale used by format_entry() and format_report(). Defaults to Locale.Zh.",
      },
      {
        name: "high_sram_threshold_percent",
        type: "u64",
        visibility: "pub",
        descZh: "触发高内存告警标记（[高内存告警] / [HIGH-MEM]）的 SRAM 占用百分比阈值，默认 80。",
        descEn: "SRAM percentage threshold (0-100) that triggers the high-memory warning tag. Defaults to 80.",
      },
      {
        name: "entries",
        type: "Vec<LogEntry>",
        visibility: "pub",
        descZh: "按记录顺序保存的所有结构化日志条目列表。",
        descEn: "Ordered history of all recorded structured LogEntry items.",
      },
      {
        name: "next_seq",
        type: "u64",
        visibility: "priv",
        descZh: "内部自增序列号计数器（从 1 开始），用于为每条日志分配唯一 seq。",
        descEn: "Internal monotonically increasing sequence counter starting at 1.",
      },
      {
        name: "last_memory",
        type: "Option<MemorySnapshot>",
        visibility: "priv",
        descZh: "上一条日志的内存快照，用于计算当前行的 MemoryDelta。",
        descEn: "Previous memory snapshot used to compute the next line's MemoryDelta.",
      },
    ],
    methods: [
      {
        id: "logger-new",
        name: "FirmwareLogger.new",
        signature: "pub fn FirmwareLogger.new(locale: tinyblood.i18n.Locale) -> FirmwareLogger",
        summaryZh: "使用指定语言创建一个全新的空日志器实例，默认高内存告警阈值为 80%。",
        summaryEn: "Creates an empty FirmwareLogger with the specified locale and a default 80% high-SRAM threshold.",
        params: [
          {
            name: "locale",
            type: "tinyblood.i18n.Locale",
            passing: "read",
            descZh: "初始输出语言（.Zh 或 .En）。",
            descEn: "Initial formatting locale (.Zh or .En).",
          },
        ],
        returns: {
          type: "FirmwareLogger",
          descZh: "初始化完成的日志器，entries 为空，next_seq 为 1，high_sram_threshold_percent 为 80。",
          descEn: "Fresh FirmwareLogger with empty entries, next_seq = 1, and threshold = 80%.",
        },
        example: `let logger = tinyblood.logger.FirmwareLogger.new(.En)`,
      },
      {
        id: "logger-default",
        name: "FirmwareLogger.default",
        signature: "pub fn FirmwareLogger.default() -> FirmwareLogger",
        summaryZh: "使用默认语言（Locale.Zh）创建日志器，等价于 FirmwareLogger.new(.Zh)。",
        summaryEn: "Creates a FirmwareLogger using the default Chinese locale (Locale.Zh).",
        params: [],
        returns: {
          type: "FirmwareLogger",
          descZh: "默认中文配置的 FirmwareLogger 实例。",
          descEn: "FirmwareLogger configured with Locale.Zh and 80% SRAM warning threshold.",
        },
        example: `let logger = tinyblood.logger.FirmwareLogger.default()`,
      },
      {
        id: "logger-set-threshold",
        name: "FirmwareLogger.set_threshold",
        signature: "pub fn FirmwareLogger.set_threshold(mut logger: FirmwareLogger, threshold_percent: u64)",
        summaryZh: "动态调整高内存告警的 SRAM 占用百分比阈值。",
        summaryEn: "Updates the SRAM usage percentage threshold that triggers high-memory alerts.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "mut",
            descZh: "需要修改阈值的可变日志器实例。",
            descEn: "Mutable logger instance to update.",
          },
          {
            name: "threshold_percent",
            type: "u64",
            passing: "read",
            descZh: "新的百分比阈值（0-100），例如 75 表示 SRAM >= 75% 时追加告警标记。",
            descEn: "New threshold percentage (0-100); entries at or above this percentage are flagged.",
          },
        ],
        returns: {
          type: "()",
          descZh: "原地修改 logger.high_sram_threshold_percent，无返回值。",
          descEn: "Mutates logger.high_sram_threshold_percent in place.",
        },
        example: `logger.set_threshold(75)`,
      },
      {
        id: "logger-set-locale",
        name: "FirmwareLogger.set_locale",
        signature: "pub fn FirmwareLogger.set_locale(mut logger: FirmwareLogger, locale: tinyblood.i18n.Locale)",
        summaryZh: "实时切换日志器的输出语言，后续调用 format_entry 与 format_report 立即生效。",
        summaryEn: "Switches the logger's output locale immediately for subsequent formatting calls.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "mut",
            descZh: "需要修改语言的可变日志器实例。",
            descEn: "Mutable logger instance.",
          },
          {
            name: "locale",
            type: "tinyblood.i18n.Locale",
            passing: "read",
            descZh: "目标语言（.Zh 或 .En）。",
            descEn: "New active locale (.Zh or .En).",
          },
        ],
        returns: {
          type: "()",
          descZh: "原地更新 logger.locale，无返回值。",
          descEn: "Updates logger.locale in place.",
        },
        example: `logger.set_locale(.En)`,
      },
      {
        id: "logger-record",
        name: "FirmwareLogger.record",
        signature: `pub fn FirmwareLogger.record(
    mut logger: FirmwareLogger,
    timestamp_ms: u64,
    level: LogLevel,
    source: SourceLoc,
    memory: MemorySnapshot,
    message: str,
) -> LogEntry`,
        summaryZh: "写入一条带源码位置和内存快照的日志，自动计算与上一条日志的内存差值并存入 entries。",
        summaryEn: "Appends a structured log entry, automatically computing SRAM/Flash deltas against the previous entry.",
        behaviorZh:
          "若这是清空后或初始化后的第一条日志，delta 等于本次绝对占用量；否则调用 memory.diff_from(prev)。随后 next_seq 自增 1，last_memory 更新为本次快照，条目追加至 logger.entries。",
        behaviorEn:
          "If no prior snapshot exists, delta equals the initial used bytes; otherwise memory.diff_from(prev) is stored. Increments next_seq, updates last_memory, and appends a copy to logger.entries.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "mut",
            descZh: "可变日志器实例。",
            descEn: "Mutable logger instance.",
          },
          {
            name: "timestamp_ms",
            type: "u64",
            passing: "read",
            descZh: "日志发生时的毫秒级时间戳。",
            descEn: "Timestamp in milliseconds when the log line occurred.",
          },
          {
            name: "level",
            type: "LogLevel",
            passing: "read",
            descZh: "日志严重等级（.Trace / .Debug / .Info / .Warn / .Error / .Fatal）。",
            descEn: "Log severity level (.Trace, .Debug, .Info, .Warn, .Error, .Fatal).",
          },
          {
            name: "source",
            type: "SourceLoc",
            passing: "read",
            descZh: "产生该日志的固件名、源文件名与行号。",
            descEn: "Originating firmware name, source filename, and line number.",
          },
          {
            name: "memory",
            type: "MemorySnapshot",
            passing: "read",
            descZh: "当前时刻的 SRAM 与 Flash 使用量及硬件总容量。",
            descEn: "Current SRAM and Flash used/total byte snapshot.",
          },
          {
            name: "message",
            type: "str",
            passing: "read",
            descZh: "人类可读的日志内容文本。",
            descEn: "Human-readable log message body.",
          },
        ],
        returns: {
          type: "LogEntry",
          descZh: "包含已分配 seq 和计算好的 MemoryDelta 的完整日志结构体，可直接传给 format_entry()。",
          descEn: "Constructed LogEntry with assigned seq and computed MemoryDelta, ready for format_entry().",
        },
        example: `let entry = logger.record(120, .Info, src, snap, "wifi ready")`,
      },
      {
        id: "logger-format-entry",
        name: "FirmwareLogger.format_entry",
        signature: "pub fn FirmwareLogger.format_entry(logger: FirmwareLogger, entry: LogEntry) -> str",
        summaryZh: "将单条 LogEntry 渲染为带时间戳、等级、源码位置、内存占比、字节增量与高内存标签的单行字符串。",
        summaryEn: "Formats a single LogEntry into a localized log line with percentages, signed deltas, and optional HIGH-MEM alert.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "read",
            descZh: "提供当前 locale 与 high_sram_threshold_percent 的日志器。",
            descEn: "Logger supplying active locale and high_sram_threshold_percent.",
          },
          {
            name: "entry",
            type: "LogEntry",
            passing: "read",
            descZh: "由 record() 生成的日志条目。",
            descEn: "Log entry returned by record().",
          },
        ],
        returns: {
          type: "str",
          descZh: "格式为 [#seq ms][LEVEL][fw file:line][内存 used/totalB (pct%) ±deltaB | 闪存 ...] [高内存告警] msg 的单行文本。",
          descEn: "Single-line formatted output: [#seq ms][LEVEL][fw file:line][RAM used/totalB (pct%) ±deltaB | FLASH ...] [HIGH-MEM] msg.",
        },
        example: `let line = logger.format_entry(entry)`,
      },
      {
        id: "logger-memory-report",
        name: "FirmwareLogger.memory_report",
        signature: "pub fn FirmwareLogger.memory_report(logger: FirmwareLogger) -> MemoryReport",
        summaryZh: "扫描 logger.entries，聚合计算日志总行数、峰值 SRAM/Flash、高内存事件数以及单行增量最大的代码热点。",
        summaryEn: "Scans logger.entries to compute total lines, peak SRAM/Flash, high-memory event count, and the heaviest allocating line.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "read",
            descZh: "要分析的日志器实例。",
            descEn: "Logger instance whose recorded entries will be aggregated.",
          },
        ],
        returns: {
          type: "MemoryReport",
          descZh: "包含统计指标的结构体；若 entries 为空，heaviest_line 为 .None，其余计数为 0。",
          descEn: "Aggregated MemoryReport; heaviest_line is .None when no entries have been recorded.",
        },
        example: `let report = logger.memory_report()`,
      },
      {
        id: "logger-format-report",
        name: "FirmwareLogger.format_report",
        signature: "pub fn FirmwareLogger.format_report(logger: FirmwareLogger) -> str",
        summaryZh: "调用 memory_report() 并将结果格式化为可直接打印到终端的双语内存汇总报告。",
        summaryEn: "Computes memory_report() and formats it as a multi-line localized terminal summary.",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "read",
            descZh: "日志器实例。",
            descEn: "Logger instance to summarize.",
          },
        ],
        returns: {
          type: "str",
          descZh: "多行文本报告，含标题、总行数、峰值 SRAM 占比、峰值 Flash 占比及最高内存消耗行。",
          descEn: "Multi-line summary containing total lines, peak SRAM/Flash percentages, and heaviest source line.",
        },
        example: `std.sys.Stdio.write_out("\${logger.format_report()}\\n")?`,
      },
      {
        id: "logger-clear",
        name: "FirmwareLogger.clear",
        signature: "pub fn FirmwareLogger.clear(mut logger: FirmwareLogger)",
        summaryZh: "清空所有历史日志并重置上一帧内存基准（last_memory = .None），常在清屏或热重启后调用。",
        summaryEn: "Clears all recorded entries and resets last_memory to .None (used on clear screen and hot restart).",
        params: [
          {
            name: "logger",
            type: "FirmwareLogger",
            passing: "mut",
            descZh: "待清空的可变日志器实例。",
            descEn: "Mutable logger instance to clear.",
          },
        ],
        returns: {
          type: "()",
          descZh: "原地清空 entries 并重置增量计算基准，保留 locale、threshold 与 next_seq。",
          descEn: "Clears entries and delta baseline while preserving locale, threshold, and next_seq.",
        },
        example: `logger.clear()`,
      },
    ],
  },
  {
    id: "logger-memory-snapshot",
    namespace: "tinyblood.logger",
    name: "MemorySnapshot",
    kind: "struct",
    sourceFile: "logger/memory.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct MemorySnapshot {
    pub sram_used_bytes: u64,
    pub sram_total_bytes: u64,
    pub flash_used_bytes: u64,
    pub flash_total_bytes: u64,
}`,
    summaryZh:
      "描述某一时刻固件 SRAM 与 Flash 占用字节数及目标板总容量的值类型快照，提供百分比、剩余内存与帧间差值计算方法。",
    summaryEn:
      "Copyable value snapshot of SRAM and Flash usage against a board's hardware totals, with helpers for percentages, free bytes, threshold checks, and deltas.",
    fields: [
      {
        name: "sram_used_bytes",
        type: "u64",
        visibility: "pub",
        descZh: "当前已占用的运行内存（SRAM）字节数。",
        descEn: "Currently consumed SRAM in bytes.",
      },
      {
        name: "sram_total_bytes",
        type: "u64",
        visibility: "pub",
        descZh: "目标开发板的 SRAM 总容量（字节）。",
        descEn: "Total available SRAM on the target board in bytes.",
      },
      {
        name: "flash_used_bytes",
        type: "u64",
        visibility: "pub",
        descZh: "当前固件镜像占用的 Flash 字节数。",
        descEn: "Firmware image size in Flash bytes.",
      },
      {
        name: "flash_total_bytes",
        type: "u64",
        visibility: "pub",
        descZh: "目标开发板的 Flash 总容量（字节）。",
        descEn: "Total available Flash capacity on the target board in bytes.",
      },
    ],
    methods: [
      {
        id: "mem-new",
        name: "MemorySnapshot.new",
        signature: `pub fn MemorySnapshot.new(
    sram_used_bytes: u64,
    sram_total_bytes: u64,
    flash_used_bytes: u64,
    flash_total_bytes: u64,
) -> MemorySnapshot`,
        summaryZh: "直接按 4 个字节数值构造 MemorySnapshot（也可通过 BoardTarget.make_memory 自动填充总容量）。",
        summaryEn: "Constructs a MemorySnapshot from explicit used/total SRAM and Flash byte counts.",
        params: [
          { name: "sram_used_bytes", type: "u64", passing: "read", descZh: "已用 SRAM 字节数。", descEn: "Used SRAM in bytes." },
          { name: "sram_total_bytes", type: "u64", passing: "read", descZh: "设备总 SRAM 字节数。", descEn: "Total board SRAM in bytes." },
          { name: "flash_used_bytes", type: "u64", passing: "read", descZh: "已用 Flash 字节数。", descEn: "Used Flash in bytes." },
          { name: "flash_total_bytes", type: "u64", passing: "read", descZh: "设备总 Flash 字节数。", descEn: "Total board Flash in bytes." },
        ],
        returns: {
          type: "MemorySnapshot",
          descZh: "新建的内存快照值。",
          descEn: "New MemorySnapshot value.",
        },
      },
      {
        id: "mem-sram-percent",
        name: "MemorySnapshot.sram_percent",
        signature: "pub fn MemorySnapshot.sram_percent(m: MemorySnapshot) -> u64",
        summaryZh: "计算 SRAM 占用整数百分比；若 sram_total_bytes 为 0 则安全返回 0。",
        summaryEn: "Returns integer SRAM utilization percentage (0 if sram_total_bytes is 0).",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "内存快照。", descEn: "Snapshot to evaluate." }],
        returns: { type: "u64", descZh: "(sram_used_bytes * 100) / sram_total_bytes 的整数结果。", descEn: "Integer percentage (sram_used_bytes * 100) / sram_total_bytes." },
      },
      {
        id: "mem-flash-percent",
        name: "MemorySnapshot.flash_percent",
        signature: "pub fn MemorySnapshot.flash_percent(m: MemorySnapshot) -> u64",
        summaryZh: "计算 Flash 占用整数百分比；若 flash_total_bytes 为 0 则安全返回 0。",
        summaryEn: "Returns integer Flash utilization percentage (0 if flash_total_bytes is 0).",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "内存快照。", descEn: "Snapshot to evaluate." }],
        returns: { type: "u64", descZh: "(flash_used_bytes * 100) / flash_total_bytes 的整数结果。", descEn: "Integer percentage (flash_used_bytes * 100) / flash_total_bytes." },
      },
      {
        id: "mem-sram-free",
        name: "MemorySnapshot.sram_free_bytes",
        signature: "pub fn MemorySnapshot.sram_free_bytes(m: MemorySnapshot) -> u64",
        summaryZh: "返回剩余可用 SRAM 字节数，发生溢出时饱和归零而不下溢。",
        summaryEn: "Returns remaining free SRAM bytes, saturating at 0 if used >= total.",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "内存快照。", descEn: "Snapshot to evaluate." }],
        returns: { type: "u64", descZh: "剩余 SRAM 字节数，最小为 0。", descEn: "Free SRAM bytes, clamped to a minimum of 0." },
      },
      {
        id: "mem-is-sram-high",
        name: "MemorySnapshot.is_sram_high",
        signature: "pub fn MemorySnapshot.is_sram_high(m: MemorySnapshot, threshold_percent: u64) -> bool",
        summaryZh: "判断当前 SRAM 占用百分比是否达到或超过指定告警阈值。",
        summaryEn: "Returns true when sram_percent() is greater than or equal to threshold_percent.",
        params: [
          { name: "m", type: "MemorySnapshot", passing: "read", descZh: "内存快照。", descEn: "Snapshot to check." },
          { name: "threshold_percent", type: "u64", passing: "read", descZh: "告警百分比阈值。", descEn: "Warning threshold percentage." },
        ],
        returns: { type: "bool", descZh: "sram_percent() >= threshold_percent 时为 true。", descEn: "true if sram_percent() >= threshold_percent." },
      },
      {
        id: "mem-diff-from",
        name: "MemorySnapshot.diff_from",
        signature: "pub fn MemorySnapshot.diff_from(current: MemorySnapshot, previous: MemorySnapshot) -> MemoryDelta",
        summaryZh: "计算当前快照相对上一快照的有符号 SRAM 与 Flash 字节变化量。",
        summaryEn: "Computes signed SRAM and Flash byte deltas between current and previous snapshots.",
        params: [
          { name: "current", type: "MemorySnapshot", passing: "read", descZh: "当前较新的内存快照。", descEn: "Newer snapshot." },
          { name: "previous", type: "MemorySnapshot", passing: "read", descZh: "作为基准的上一条内存快照。", descEn: "Baseline previous snapshot." },
        ],
        returns: { type: "MemoryDelta", descZh: "正值表示增长，负值表示内存释放。", descEn: "Signed MemoryDelta (positive for growth, negative for freed bytes)." },
      },
    ],
  },
  {
    id: "logger-check-memory-budget",
    namespace: "tinyblood.logger",
    name: "check_memory_budget",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: `pub fn check_memory_budget(
    board_name: str,
    board_sram_bytes: u64,
    board_flash_bytes: u64,
    sram_used_bytes: u64,
    flash_used_bytes: u64,
    source: SourceLoc,
    source_code: str,
) -> Option<LineDiagnostic>`,
    summaryZh:
      "静态/烧录前硬件容量校验函数。先检查 Flash 是否超限，再检查 SRAM 是否超限；超限时返回带源码位置与超出字节数的 LineDiagnostic。",
    summaryEn:
      "Pre-flash hardware capacity validator. Checks Flash overflow first and SRAM overflow second, returning a LineDiagnostic with exact excess bytes and source context when violated.",
    params: [
      { name: "board_name", type: "str", passing: "read", descZh: "目标开发板显示名称（如 \"ESP32\"）。", descEn: "Human-readable target board name (e.g. \"ESP32\")." },
      { name: "board_sram_bytes", type: "u64", passing: "read", descZh: "开发板最大 SRAM 上限（字节）。", descEn: "Maximum hardware SRAM limit in bytes." },
      { name: "board_flash_bytes", type: "u64", passing: "read", descZh: "开发板最大 Flash 上限（字节）。", descEn: "Maximum hardware Flash limit in bytes." },
      { name: "sram_used_bytes", type: "u64", passing: "read", descZh: "待校验固件的 SRAM 占用量（字节）。", descEn: "Staged firmware SRAM footprint in bytes." },
      { name: "flash_used_bytes", type: "u64", passing: "read", descZh: "待校验固件的 Flash 镜像大小（字节）。", descEn: "Staged firmware Flash size in bytes." },
      { name: "source", type: "SourceLoc", passing: "read", descZh: "触发该内存分配的固件名、文件与行号。", descEn: "Source location responsible for the allocation." },
      { name: "source_code", type: "str", passing: "read", descZh: "用于诊断输出的源码行原文。", descEn: "Source code line shown above the caret underline." },
    ],
    returns: {
      type: "Option<LineDiagnostic>",
      descZh: "容量正常时返回 .None；Flash 超限时返回 .Some(FaultKind.FlashOverflow)；SRAM 超限时返回 .Some(FaultKind.SramOverflow)。",
      descEn: "Returns .None when within limits, or .Some(LineDiagnostic) with .FlashOverflow or .SramOverflow.",
    },
    example: `let diag = tinyblood.logger.check_memory_budget("ESP32", 532480, 4194304, 65536, 20971520, src, "include_bin(\"model.bin\")")`,
  },
  {
    id: "logger-check-pin-voltage",
    namespace: "tinyblood.logger",
    name: "check_pin_voltage",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: `pub fn check_pin_voltage(
    pin_label: str,
    voltage_mv: u32,
    max_voltage_mv: u32,
    source: SourceLoc,
    source_code: str,
) -> Option<LineDiagnostic>`,
    summaryZh:
      "检测单个硬件引脚的实测毫伏电压是否超过芯片逻辑耐压上限（例如 3.30V 板卡输入 4.95V），超压时生成 FaultKind.OverVoltage 诊断。",
    summaryEn:
      "Validates a pin's millivolt reading against the board's maximum logic tolerance, returning a FaultKind.OverVoltage diagnostic when exceeded.",
    params: [
      { name: "pin_label", type: "str", passing: "read", descZh: "物理引脚名（如 \"GPIO5\"、\"A0\"）。", descEn: "Physical pin identifier (e.g. \"GPIO5\", \"A0\")." },
      { name: "voltage_mv", type: "u32", passing: "read", descZh: "实测引脚电压（毫伏 mV，如 4950 表示 4.95V）。", descEn: "Measured pin voltage in millivolts (e.g. 4950 for 4.95V)." },
      { name: "max_voltage_mv", type: "u32", passing: "read", descZh: "目标板允许的最大逻辑电压（毫伏 mV，如 3300 或 5000）。", descEn: "Board maximum logic voltage in millivolts (e.g. 3300 or 5000)." },
      { name: "source", type: "SourceLoc", passing: "read", descZh: "操作该引脚的源码位置。", descEn: "Source location driving or sampling this pin." },
      { name: "source_code", type: "str", passing: "read", descZh: "用于诊断高亮的源码片段。", descEn: "Source code line highlighted in the diagnostic." },
    ],
    returns: {
      type: "Option<LineDiagnostic>",
      descZh: "voltage_mv <= max_voltage_mv 时返回 .None；否则返回 .Some(LineDiagnostic)，其中 used_bytes/limit_bytes/excess_bytes 存储毫伏值。",
      descEn: "Returns .None if safe, or .Some(LineDiagnostic) with kind .OverVoltage and millivolt metrics.",
    },
    example: `let alert = tinyblood.logger.check_pin_voltage("GPIO5", 4950, 3300, src, "adc.read(GPIO5)")`,
  },
  {
    id: "logger-format-line-diagnostic",
    namespace: "tinyblood.logger",
    name: "format_line_diagnostic",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: "pub fn format_line_diagnostic(locale: tinyblood.i18n.Locale, diag: LineDiagnostic) -> str",
    summaryZh:
      "将 LineDiagnostic 渲染为编译器风格的源码定位错误块，包含双语告警标题、firmware -> file:line、源码行、^^^^ 指向符、用量/上限/超出量及安全警示。",
    summaryEn:
      "Renders a LineDiagnostic into a compiler-style diagnostic block with localized header, file:line pointer, source line, caret underline, metrics, and safety warning.",
    params: [
      { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", descZh: "渲染语言（.Zh 或 .En）。", descEn: "Output locale (.Zh or .En)." },
      { name: "diag", type: "LineDiagnostic", passing: "read", descZh: "由 check_memory_budget 或 check_pin_voltage 生成的诊断结构。", descEn: "Diagnostic produced by check_memory_budget or check_pin_voltage." },
    ],
    returns: {
      type: "str",
      descZh: "多行可视化诊断字符串；过压类型自动以 V 为单位格式化，内存溢出自动以 B/KB/MB 格式化。",
      descEn: "Multi-line diagnostic string; formats voltage in V for .OverVoltage and sizes in B/KB/MB for memory faults.",
    },
    example: `let text = tinyblood.logger.format_line_diagnostic(.Zh, diag)`,
  },
  {
    id: "logger-render-hardware-table",
    namespace: "tinyblood.logger",
    name: "render_hardware_table",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: `pub fn render_hardware_table(
    locale: tinyblood.i18n.Locale,
    board_name: str,
    logic_voltage_mv: u32,
    rows: Vec<HardwarePinRow>,
) -> str`,
    summaryZh:
      "面向硬件工程师渲染实时引脚遥测 ASCII 表格，内置 CJK 全角显示宽度对齐算法，展示 PIN、PIO/外设、PID、模式、电压、电流、信号、内存、源码位置与过压状态。",
    summaryEn:
      "Renders the hardware engineer live telemetry table with CJK display-width column alignment across all 10 hardware columns.",
    params: [
      { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", descZh: "表头与状态列的输出语言。", descEn: "Locale for table headers and status text." },
      { name: "board_name", type: "str", passing: "read", descZh: "显示在表顶标题中的板卡名称。", descEn: "Board name displayed in the table banner." },
      { name: "logic_voltage_mv", type: "u32", passing: "read", descZh: "板卡标称逻辑电压（毫伏 mV）。", descEn: "Nominal board logic voltage in millivolts." },
      { name: "rows", type: "Vec<HardwarePinRow>", passing: "read", descZh: "要渲染的所有引脚遥测行列表。", descEn: "Pin telemetry rows to render." },
    ],
    returns: {
      type: "str",
      descZh: "已对齐的完整多行表格字符串，超过 max_voltage_mv 的行自动标注“过压危险”或“OVER-V!”。",
      descEn: "Aligned multi-line table string automatically flagging any pin above max_voltage_mv.",
    },
    example: `let table = tinyblood.logger.render_hardware_table(.Zh, "ESP32-C3", 3300, rows)`,
  },
  {
    id: "logger-format-helpers",
    namespace: "tinyblood.logger",
    name: "format_voltage_v · format_size_human · format_signed_bytes",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood · logger/memory.blood",
    declaration: `pub fn format_voltage_v(mv: u32) -> str
pub fn format_size_human(bytes: u64) -> str
pub fn format_signed_bytes(delta: i64) -> str`,
    summaryZh:
      "无浮点运算的确定性硬件指标格式化工具函数：分别用于毫伏转伏特、字节转人类可读单位以及有符号字节增量。",
    summaryEn:
      "Deterministic integer-only formatting utilities for millivolts-to-volts, byte sizes, and signed byte deltas.",
    params: [
      { name: "mv", type: "u32", passing: "read", descZh: "format_voltage_v 输入的毫伏值（如 3300 -> \"3.30V\"）。", descEn: "Millivolt input for format_voltage_v (e.g. 3300 -> \"3.30V\")." },
      { name: "bytes", type: "u64", passing: "read", descZh: "format_size_human 输入的字节数（如 4194304 -> \"4.00 MB\"）。", descEn: "Byte count for format_size_human (e.g. 4194304 -> \"4.00 MB\")." },
      { name: "delta", type: "i64", passing: "read", descZh: "format_signed_bytes 输入的有符号差值（如 384 -> \"+384B\"，-64 -> \"-64B\"）。", descEn: "Signed byte delta for format_signed_bytes (e.g. 384 -> \"+384B\", -64 -> \"-64B\")." },
    ],
    returns: {
      type: "str",
      descZh: "格式化后的固定精度字符串（保留两位小数或显式正负号）。",
      descEn: "Formatted display string with fixed two-decimal precision or explicit sign prefix.",
    },
  },
  {
    id: "logger-data-types",
    namespace: "tinyblood.logger",
    name: "LogLevel · SourceLoc · LogEntry · MemoryReport · FaultKind · HardwarePinRow · LineDiagnostic",
    kind: "struct",
    sourceFile: "logger/logger.blood · logger/diagnostic.blood",
    derives: ["Eq", "Show"],
    declaration: `pub enum LogLevel { Trace, Debug, Info, Warn, Error, Fatal }
pub fn LogLevel.tag(level: LogLevel) -> str

pub struct SourceLoc { pub firmware: str, pub file: str, pub line: u32 }
pub fn SourceLoc.new(firmware: str, file: str, line: u32) -> SourceLoc

pub struct MemoryDelta { pub sram_delta_bytes: i64, pub flash_delta_bytes: i64 }
pub fn MemoryDelta.zero() -> MemoryDelta

pub enum FaultKind { FlashOverflow, SramOverflow, OverVoltage, InvalidPin, BusFault }`,
    summaryZh:
      "日志与诊断子系统共用的不可变数据结构，用于表达日志等级、源码坐标、每行内存热点、硬件引脚遥测记录与故障详情。",
    summaryEn:
      "Core value types shared across logging, memory profiling, hardware tables, and source-line diagnostics.",
    fields: [
      { name: "LogEntry", type: "struct", visibility: "pub", descZh: "字段：seq (u64)、timestamp_ms (u64)、level (LogLevel)、source (SourceLoc)、memory (MemorySnapshot)、delta (MemoryDelta)、message (str)。", descEn: "Fields: seq (u64), timestamp_ms (u64), level (LogLevel), source (SourceLoc), memory (MemorySnapshot), delta (MemoryDelta), message (str)." },
      { name: "LineMemoryHotspot", type: "struct", visibility: "pub", descZh: "字段：firmware (str)、file (str)、line (u32)、sram_used_bytes (u64)、sram_delta_bytes (i64)、flash_used_bytes (u64)。", descEn: "Fields: firmware (str), file (str), line (u32), sram_used_bytes (u64), sram_delta_bytes (i64), flash_used_bytes (u64)." },
      { name: "MemoryReport", type: "struct", visibility: "pub", descZh: "字段：total_lines、peak_sram_bytes、sram_total_bytes、peak_flash_bytes、flash_total_bytes、high_mem_events、heaviest_line (Option<LineMemoryHotspot>)。", descEn: "Fields: total_lines, peak_sram_bytes, sram_total_bytes, peak_flash_bytes, flash_total_bytes, high_mem_events, heaviest_line (Option<LineMemoryHotspot>)." },
      { name: "HardwarePinRow", type: "struct", visibility: "pub", descZh: "字段：pin_label、pio_channel、pid (u32)、mode、voltage_mv (u32)、max_voltage_mv (u32)、current_ma (u32)、signal_state、sram_bytes (u64)、source (SourceLoc)。", descEn: "Fields: pin_label, pio_channel, pid (u32), mode, voltage_mv (u32), max_voltage_mv (u32), current_ma (u32), signal_state, sram_bytes (u64), source (SourceLoc)." },
      { name: "LineDiagnostic", type: "struct", visibility: "pub", descZh: "字段：kind (FaultKind)、source (SourceLoc)、source_code (str)、detail (str)、used_bytes (u64)、limit_bytes (u64)、excess_bytes (u64)。", descEn: "Fields: kind (FaultKind), source (SourceLoc), source_code (str), detail (str), used_bytes (u64), limit_bytes (u64), excess_bytes (u64)." },
    ],
  },
];
