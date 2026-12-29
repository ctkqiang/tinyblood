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
      "逐行固件内存分析与结构化日志器。可独立使用，也可作为 MonitorSession.logger 内嵌使用：自动追踪每行代码的 SRAM/Flash 字节增量、触发高内存阈值告警并识别最耗内存的代码热点行。",
    summaryEn:
      "Stateful per-line memory profiler and structured logger usable standalone or via MonitorSession.logger. Automatically computes SRAM/Flash deltas between consecutive lines, flags threshold breaches, and identifies peak and heaviest allocating lines.",
    remarksZh:
      "clear() 会清空 entries 并将 last_memory 重置为 .None（下一条日志重新以绝对占用作为初始增量），但保留 locale、high_sram_threshold_percent 以及递增的 next_seq，确保整个会话内的序列号全局唯一。",
    remarksEn:
      "clear() empties entries and resets last_memory to .None (making the next entry's delta equal to its absolute footprint), while keeping locale, high_sram_threshold_percent, and monotonic next_seq intact.",
    fields: [
      { name: "locale", type: "tinyblood.i18n.Locale", visibility: "pub", descZh: "当前格式化输出语言（默认 .Zh）。", descEn: "Active formatting locale (defaults to .Zh)." },
      { name: "high_sram_threshold_percent", type: "u64", visibility: "pub", unit: "0..=100 (%)", descZh: "触发高内存告警标记的 SRAM 百分比阈值，默认 80。", descEn: "SRAM utilization percentage threshold triggering high-memory alerts (default 80)." },
      { name: "entries", type: "Vec<LogEntry>", visibility: "pub", descZh: "当前缓冲区内的全部结构化日志条目。", descEn: "Ordered list of recorded LogEntry items." },
      { name: "next_seq", type: "u64", visibility: "priv", unit: ">= 1", descZh: "单调自增序列号，从 1 开始，clear() 不归零。", descEn: "Monotonic sequence number starting at 1 (preserved across clear())." },
      { name: "last_memory", type: "Option<MemorySnapshot>", visibility: "priv", descZh: "上一条日志的内存快照，用于计算下一条的 MemoryDelta。", descEn: "Previous entry's MemorySnapshot used to compute the next MemoryDelta." },
    ],
    example: `pub fn audit_startup() -> str {
    let logger = tinyblood.logger.FirmwareLogger.default()
    logger.set_threshold(75)
    let m1 = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(256, 4096)
    let m2 = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(1700, 4224)
    let _ = logger.record(10, .Info, tinyblood.logger.SourceLoc.new("blink", "app.blood", 10), m1, "init")
    let e2 = logger.record(25, .Warn, tinyblood.logger.SourceLoc.new("blink", "app.blood", 42), m2, "frame spike")
    "\${logger.format_entry(e2)}\\n\${logger.format_report()}"
}`,
    exampleOutputZh: `[#2 25ms][WARN][blink app.blood:42][内存 1700/2048B (83%) +1444B | 闪存 4224/32256B (13%) +128B] [高内存告警] frame spike
=== 固件内存占用分析报告 ===
日志总行数: 2
峰值内存: 1700/2048B (83%)
峰值闪存: 4224/32256B (13%)
最高内存消耗代码行: blink app.blood:42 (+1444B, 1700B)`,
    exampleOutputEn: `[#2 25ms][WARN][blink app.blood:42][RAM 1700/2048B (83%) +1444B | FLASH 4224/32256B (13%) +128B] [HIGH-MEM] frame spike
=== Firmware Memory Consumption Report ===
Total Log Lines: 2
Peak RAM: 1700/2048B (83%)
Peak FLASH: 4224/32256B (13%)
Heaviest Line: blink app.blood:42 (+1444B, 1700B)`,
    seeAlso: [
      { id: "logger-memory-snapshot", label: "MemorySnapshot" },
      { id: "logger-memory-report", label: "MemoryReport" },
      { id: "logger-log-entry", label: "LogEntry" },
    ],
    methods: [
      {
        id: "logger-new",
        name: "FirmwareLogger.new",
        shortDescZh: "按指定语言构造空日志器（默认 80% 告警阈值）",
        shortDescEn: "Constructs an empty logger with an explicit locale and 80% SRAM threshold",
        signature: `pub fn FirmwareLogger.new(
    locale: tinyblood.i18n.Locale,
) -> FirmwareLogger`,
        summaryZh: "创建指定初始语言的 FirmwareLogger 实例。",
        summaryEn: "Creates a new FirmwareLogger initialized to the specified locale.",
        params: [
          { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", constraint: ".Zh | .En", descZh: "初始输出语言。", descEn: "Initial formatting locale." },
        ],
        returns: {
          type: "FirmwareLogger",
          descZh: "entries 为空、next_seq = 1、high_sram_threshold_percent = 80 的日志器。",
          descEn: "Empty FirmwareLogger with next_seq = 1 and high_sram_threshold_percent = 80.",
        },
        example: `pub fn build_english_logger() -> tinyblood.logger.FirmwareLogger {
    let logger = tinyblood.logger.FirmwareLogger.new(.En)
    assert logger.high_sram_threshold_percent == 80
    logger
}`,
      },
      {
        id: "logger-default",
        name: "FirmwareLogger.default",
        shortDescZh: "使用默认中文 (.Zh) 构造空日志器",
        shortDescEn: "Constructs an empty logger using the default Chinese locale (.Zh)",
        signature: "pub fn FirmwareLogger.default() -> FirmwareLogger",
        summaryZh: "等价于 FirmwareLogger.new(tinyblood.i18n.default_locale())。",
        summaryEn: "Shorthand for FirmwareLogger.new(tinyblood.i18n.default_locale()).",
        params: [],
        returns: {
          type: "FirmwareLogger",
          descZh: "默认中文日志器实例。",
          descEn: "FirmwareLogger configured with Locale.Zh.",
        },
        example: `pub fn build_default_logger() -> tinyblood.logger.FirmwareLogger {
    let logger = tinyblood.logger.FirmwareLogger.default()
    assert logger.locale == tinyblood.i18n.Locale.Zh
    logger
}`,
      },
      {
        id: "logger-set-threshold",
        name: "FirmwareLogger.set_threshold",
        shortDescZh: "修改高内存告警 SRAM 百分比阈值",
        shortDescEn: "Updates the high-SRAM warning threshold percentage",
        signature: `pub fn FirmwareLogger.set_threshold(
    mut logger: FirmwareLogger,
    threshold_percent: u64,
)`,
        summaryZh: "原地修改 high_sram_threshold_percent，同时影响后续 format_entry() 的告警标记和 memory_report() 的 high_mem_events 统计。",
        summaryEn: "Updates high_sram_threshold_percent in place, affecting both format_entry() warning tags and memory_report().high_mem_events.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "mut", descZh: "可变日志器实例。", descEn: "Mutable logger instance." },
          { name: "threshold_percent", type: "u64", passing: "read", constraint: "0..=100 (%)", descZh: "新的百分比阈值（例如在 ATtiny85 等极小内存芯片上可设为 60）。", descEn: "New percentage threshold (e.g. 60 for tight-RAM chips like ATtiny85)." },
        ],
        returns: { type: "()", descZh: "原地修改，无返回值。", descEn: "Mutates threshold in place." },
        example: `pub fn tighten_attiny_threshold() -> u64 {
    let logger = tinyblood.logger.FirmwareLogger.default()
    logger.set_threshold(65)
    assert logger.high_sram_threshold_percent == 65
    logger.high_sram_threshold_percent
}`,
      },
      {
        id: "logger-set-locale",
        name: "FirmwareLogger.set_locale",
        shortDescZh: "实时切换日志与报告输出语言",
        shortDescEn: "Switches the formatting locale for subsequent entries and reports",
        signature: `pub fn FirmwareLogger.set_locale(
    mut logger: FirmwareLogger,
    locale: tinyblood.i18n.Locale,
)`,
        summaryZh: "实时切换输出语言，无需重建日志器，已记录的历史 entries 也可按新语言重新格式化。",
        summaryEn: "Changes active locale without dropping history; previously recorded entries can be reformatted in the new language immediately.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "mut", descZh: "可变日志器实例。", descEn: "Mutable logger instance." },
          { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", constraint: ".Zh | .En", descZh: "目标输出语言。", descEn: "Target locale." },
        ],
        returns: { type: "()", descZh: "原地更新 logger.locale。", descEn: "Updates logger.locale in place." },
        example: `pub fn format_bilingual_entry() -> str {
    let logger = tinyblood.logger.FirmwareLogger.default()
    let src = tinyblood.logger.SourceLoc.new("demo", "app.blood", 12)
    let snap = tinyblood.monitor.BoardTarget.Esp8266.make_memory(16384, 262144)
    let entry = logger.record(100, .Info, src, snap, "ready")
    let zh_line = logger.format_entry(entry)
    logger.set_locale(.En)
    let en_line = logger.format_entry(entry)
    "\${zh_line}\\n\${en_line}"
}`,
      },
      {
        id: "logger-record",
        name: "FirmwareLogger.record",
        shortDescZh: "记录日志条目并自动计算与上一条的内存字节增量",
        shortDescEn: "Appends a structured LogEntry with automatically computed MemoryDelta",
        signature: `pub fn FirmwareLogger.record(
    mut logger: FirmwareLogger,
    timestamp_ms: u64,
    level: LogLevel,
    source: SourceLoc,
    memory: MemorySnapshot,
    message: str,
) -> LogEntry`,
        summaryZh: "写入一条带时间戳、等级、源码坐标与内存快照的日志记录，并计算与前一条日志的 SRAM/Flash 差值。",
        summaryEn: "Records a timestamped log entry with source coordinates and memory snapshot, computing signed SRAM/Flash deltas against the prior entry.",
        behaviorZh: "若 last_memory 为 .None（首条或 clear() 后首条），delta 等于当前已用字节数；否则调用 memory.diff_from(prev)。随后 next_seq + 1、更新 last_memory 并追加至 logger.entries。",
        behaviorEn: "If last_memory is .None, delta equals current used bytes; otherwise uses memory.diff_from(prev). Increments next_seq, updates last_memory, and pushes into logger.entries.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "mut", descZh: "可变日志器实例。", descEn: "Mutable logger instance." },
          { name: "timestamp_ms", type: "u64", passing: "read", constraint: "ms", descZh: "毫秒时间戳（单元测试中可传固定值 10、20、30 以保证完全确定性）。", descEn: "Millisecond timestamp (pass deterministic integers like 10, 20, 30 in tests)." },
          { name: "level", type: "LogLevel", passing: "read", constraint: ".Trace .. .Fatal", descZh: "日志严重等级。", descEn: "Log severity level." },
          { name: "source", type: "SourceLoc", passing: "read", descZh: "固件名、源文件名与行号。", descEn: "Originating firmware, file, and line." },
          { name: "memory", type: "MemorySnapshot", passing: "read", descZh: "当前内存快照。", descEn: "Current SRAM/Flash snapshot." },
          { name: "message", type: "str", passing: "read", descZh: "日志正文。", descEn: "Log message text." },
        ],
        returns: {
          type: "LogEntry",
          descZh: "包含唯一 seq 与计算完毕 delta 的日志结构体，可直接传给 format_entry()。",
          descEn: "Completed LogEntry with assigned seq and computed delta.",
        },
        example: `pub fn record_pico_handshake() -> tinyblood.logger.LogEntry {
    let logger = tinyblood.logger.FirmwareLogger.default()
    let src = tinyblood.logger.SourceLoc.new("pico-net", "http.blood", 44)
    let snap = tinyblood.monitor.BoardTarget.RaspberryPiPicoW.make_memory(48128, 393216)
    logger.record(250, .Info, src, snap, "tls handshake ok")
}`,
      },
      {
        id: "logger-format-entry",
        name: "FirmwareLogger.format_entry",
        shortDescZh: "将单条 LogEntry 格式化为本地化终端日志行",
        shortDescEn: "Formats a LogEntry into a single localized terminal log line",
        signature: `pub fn FirmwareLogger.format_entry(
    logger: FirmwareLogger,
    entry: LogEntry,
) -> str`,
        summaryZh: "按当前 logger.locale 与 high_sram_threshold_percent 将结构化日志渲染为高密度工程日志行。",
        summaryEn: "Renders a LogEntry into a compact single-line telemetry log using active locale and high-SRAM threshold.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "read", descZh: "提供语言与阈值的只读日志器。", descEn: "Read-only logger supplying locale and threshold." },
          { name: "entry", type: "LogEntry", passing: "read", descZh: "要格式化的日志条目。", descEn: "LogEntry to render." },
        ],
        returns: {
          type: "str",
          descZh: "固定格式：[#seq tsms][LEVEL][fw file:line][内存 used/totalB (pct%) ±deltaB | 闪存 used/totalB (pct%) ±deltaB] [高内存告警?] message。",
          descEn: "Format: [#seq tsms][LEVEL][fw file:line][RAM used/totalB (pct%) ±deltaB | FLASH used/totalB (pct%) ±deltaB] [HIGH-MEM?] message.",
        },
        example: `pub fn render_single_log() -> str {
    let logger = tinyblood.logger.FirmwareLogger.default()
    let src = tinyblood.logger.SourceLoc.new("pico-net", "http.blood", 44)
    let snap = tinyblood.monitor.BoardTarget.RaspberryPiPicoW.make_memory(48128, 393216)
    let entry = logger.record(250, .Info, src, snap, "tls handshake ok")
    logger.format_entry(entry)
}`,
        exampleOutputZh: `[#1 250ms][INFO][pico-net http.blood:44][内存 48128/270336B (17%) +48128B | 闪存 393216/2097152B (18%) +393216B] tls handshake ok`,
        exampleOutputEn: `[#1 250ms][INFO][pico-net http.blood:44][RAM 48128/270336B (17%) +48128B | FLASH 393216/2097152B (18%) +393216B] tls handshake ok`,
      },
      {
        id: "logger-memory-report",
        name: "FirmwareLogger.memory_report",
        shortDescZh: "聚合计算峰值 SRAM/Flash、高内存次数与最耗内存代码行",
        shortDescEn: "Aggregates peak SRAM/Flash, high-memory event count, and heaviest allocating line",
        signature: `pub fn FirmwareLogger.memory_report(
    logger: FirmwareLogger,
) -> MemoryReport`,
        summaryZh: "单次线性扫描 logger.entries，提取结构化内存分析报告，方便在测试断言或 CI 门禁中检查内存回归。",
        summaryEn: "Single-pass scan over logger.entries producing a structured MemoryReport for assertions, dashboards, or CI memory gates.",
        behaviorZh: "heaviest_line 选择正向 sram_delta_bytes 最大的那一行（负增量释放内存按 0 计分，不覆盖正增长热点）。若 entries 为空，heaviest_line 为 .None。",
        behaviorEn: "Selects heaviest_line by largest positive sram_delta_bytes (negative frees score 0). Returns heaviest_line = .None when entries is empty.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "read", descZh: "只读日志器借用。", descEn: "Read-only logger reference." },
        ],
        returns: {
          type: "MemoryReport",
          descZh: "包含 total_lines、peak_sram_bytes、peak_flash_bytes、high_mem_events 与 heaviest_line 的报告结构。",
          descEn: "Structured MemoryReport containing peaks, alert counts, and Option<LineMemoryHotspot>.",
        },
        example: `pub fn find_heaviest_line() -> str {
    let logger = tinyblood.logger.FirmwareLogger.default()
    let m1 = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(256, 4096)
    let m2 = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(1536, 4096)
    let _ = logger.record(10, .Info, tinyblood.logger.SourceLoc.new("fw", "a.blood", 8), m1, "init")
    let _ = logger.record(20, .Warn, tinyblood.logger.SourceLoc.new("fw", "a.blood", 42), m2, "spike")
    let report = logger.memory_report()
    match report.heaviest_line {
        .Some(hot) => "\${hot.file}:\${hot.line} (+\${hot.sram_delta_bytes}B)",
        .None => "none",
    }
}`,
        exampleOutputZh: `a.blood:42 (+1280B)`,
        exampleOutputEn: `a.blood:42 (+1280B)`,
      },
      {
        id: "logger-format-report",
        name: "FirmwareLogger.format_report",
        shortDescZh: "将 MemoryReport 渲染为多行本地化汇总文本",
        shortDescEn: "Formats MemoryReport as a multi-line localized terminal summary",
        signature: `pub fn FirmwareLogger.format_report(
    logger: FirmwareLogger,
) -> str`,
        summaryZh: "调用 memory_report() 并渲染为适合终端直接打印的 5 行内存汇总报表；MonitorSession 在处理快捷键 m 时调用此方法。",
        summaryEn: "Calls memory_report() and formats a 5-line localized terminal report; invoked by MonitorSession on key m.",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "read", descZh: "只读日志器借用。", descEn: "Read-only logger reference." },
        ],
        returns: {
          type: "str",
          descZh: "5 行汇总文本；空日志时最高消耗行显示为 \"-\"。",
          descEn: "5-line summary string; shows \"-\" for heaviest line when no entries exist.",
        },
        example: `pub fn render_empty_report() -> str {
    let logger = tinyblood.logger.FirmwareLogger.default()
    logger.format_report()
}`,
      },
      {
        id: "logger-clear",
        name: "FirmwareLogger.clear",
        shortDescZh: "清空历史日志并重置帧间内存差值基线",
        shortDescEn: "Clears recorded entries and resets the delta baseline snapshot",
        signature: `pub fn FirmwareLogger.clear(
    mut logger: FirmwareLogger,
)`,
        summaryZh: "清空 logger.entries 并将内部 last_memory 归零为 .None；在热重启或用户按 c 清屏时自动触发。",
        summaryEn: "Empties logger.entries and resets last_memory to .None; called automatically on hot restart or clear-screen (c).",
        params: [
          { name: "logger", type: "FirmwareLogger", passing: "mut", descZh: "可变日志器实例。", descEn: "Mutable logger instance." },
        ],
        returns: { type: "()", descZh: "原地清空缓冲区，不重置 next_seq、locale 或 threshold。", descEn: "Clears entries while preserving next_seq, locale, and threshold." },
        example: `pub fn reset_logger_buffer() -> bool {
    let logger = tinyblood.logger.FirmwareLogger.default()
    let m = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(256, 4096)
    let _ = logger.record(10, .Info, tinyblood.logger.SourceLoc.new("fw", "a.blood", 1), m, "boot")
    logger.clear()
    logger.entries.is_empty()
}`,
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
    summaryZh: "表示某一时间点固件 SRAM 与 Flash 占用及硬件总容量的纯整数快照。全部方法采用无浮点、防除零与防下溢的饱和运算。",
    summaryEn: "Copyable integer-only snapshot of SRAM and Flash usage against hardware totals, with zero-division-safe percentages and saturating free-byte math.",
    fields: [
      { name: "sram_used_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "当前已用 SRAM 字节数。", descEn: "Used SRAM in bytes." },
      { name: "sram_total_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "开发板 SRAM 总容量。", descEn: "Total board SRAM in bytes." },
      { name: "flash_used_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "当前已用 Flash 字节数。", descEn: "Used Flash in bytes." },
      { name: "flash_total_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "开发板 Flash 总容量。", descEn: "Total board Flash in bytes." },
    ],
    seeAlso: [
      { id: "monitor-board-target", label: "BoardTarget.make_memory" },
      { id: "logger-memory-delta", label: "MemoryDelta" },
    ],
    methods: [
      {
        id: "mem-new",
        name: "MemorySnapshot.new",
        shortDescZh: "显式传入 4 个字节数构造内存快照",
        shortDescEn: "Constructs a MemorySnapshot from explicit used and total byte counts",
        signature: `pub fn MemorySnapshot.new(
    sram_used_bytes: u64,
    sram_total_bytes: u64,
    flash_used_bytes: u64,
    flash_total_bytes: u64,
) -> MemorySnapshot`,
        summaryZh: "适用于自定义非内置开发板；对于 20 款内置板卡，建议优先使用 BoardTarget.make_memory()。",
        summaryEn: "Use for custom non-built-in hardware targets; prefer BoardTarget.make_memory() for any of the 20 built-in boards.",
        params: [
          { name: "sram_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "已用 SRAM。", descEn: "Used SRAM bytes." },
          { name: "sram_total_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "总 SRAM。", descEn: "Total SRAM bytes." },
          { name: "flash_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "已用 Flash。", descEn: "Used Flash bytes." },
          { name: "flash_total_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "总 Flash。", descEn: "Total Flash bytes." },
        ],
        returns: { type: "MemorySnapshot", descZh: "新建快照值。", descEn: "New MemorySnapshot value." },
        example: `pub fn build_custom_snapshot() -> u64 {
    let snap = tinyblood.logger.MemorySnapshot.new(1024, 4096, 16384, 65536)
    assert snap.sram_percent() == 25
    snap.sram_percent()
}`,
      },
      {
        id: "mem-sram-percent",
        name: "MemorySnapshot.sram_percent",
        shortDescZh: "计算 SRAM 占用整数百分比（防除零）",
        shortDescEn: "Computes integer SRAM usage percentage (zero-division safe)",
        signature: "pub fn MemorySnapshot.sram_percent(m: MemorySnapshot) -> u64",
        summaryZh: "返回向下取整的 SRAM 百分比；若 sram_total_bytes == 0 返回 0。注意：溢出时可能返回大于 100 的数值。",
        summaryEn: "Returns truncated integer SRAM percentage (0 when sram_total_bytes == 0; may exceed 100 on overflow).",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "待计算的快照。", descEn: "Snapshot to inspect." }],
        returns: { type: "u64", descZh: "(sram_used_bytes * 100) / sram_total_bytes。", descEn: "(sram_used_bytes * 100) / sram_total_bytes." },
        example: `pub fn check_esp8266_sram_pct() -> u64 {
    let snap = tinyblood.monitor.BoardTarget.Esp8266.make_memory(40960, 524288)
    assert snap.sram_percent() == 50
    snap.sram_percent()
}`,
      },
      {
        id: "mem-flash-percent",
        name: "MemorySnapshot.flash_percent",
        shortDescZh: "计算 Flash 占用整数百分比（防除零）",
        shortDescEn: "Computes integer Flash usage percentage (zero-division safe)",
        signature: "pub fn MemorySnapshot.flash_percent(m: MemorySnapshot) -> u64",
        summaryZh: "返回向下取整的 Flash 占用百分比；若 flash_total_bytes == 0 安全返回 0。",
        summaryEn: "Returns truncated integer Flash percentage (0 when flash_total_bytes == 0).",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "待计算的快照。", descEn: "Snapshot to inspect." }],
        returns: { type: "u64", descZh: "(flash_used_bytes * 100) / flash_total_bytes。", descEn: "(flash_used_bytes * 100) / flash_total_bytes." },
        example: `pub fn check_esp32_flash_pct() -> u64 {
    let snap = tinyblood.monitor.BoardTarget.Esp32.make_memory(65536, 1048576)
    assert snap.flash_percent() == 25
    snap.flash_percent()
}`,
      },
      {
        id: "mem-sram-free",
        name: "MemorySnapshot.sram_free_bytes",
        shortDescZh: "计算剩余可用 SRAM 字节数（溢出时饱和归零）",
        shortDescEn: "Computes remaining free SRAM bytes (clamped to 0 on overflow)",
        signature: "pub fn MemorySnapshot.sram_free_bytes(m: MemorySnapshot) -> u64",
        summaryZh: "返回剩余可用 SRAM；当 sram_used_bytes >= sram_total_bytes 时安全返回 0，不会发生无符号整数下溢。",
        summaryEn: "Returns remaining free SRAM bytes, saturating at 0 when sram_used_bytes >= sram_total_bytes.",
        params: [{ name: "m", type: "MemorySnapshot", passing: "read", descZh: "待计算的快照。", descEn: "Snapshot to inspect." }],
        returns: { type: "u64", descZh: "剩余 SRAM 字节数（>= 0）。", descEn: "Remaining free SRAM bytes (>= 0)." },
        example: `pub fn check_attiny_free_sram() -> u64 {
    let snap = tinyblood.monitor.BoardTarget.Attiny85.make_memory(384, 4096)
    assert snap.sram_free_bytes() == 128
    snap.sram_free_bytes()
}`,
      },
      {
        id: "mem-is-sram-high",
        name: "MemorySnapshot.is_sram_high",
        shortDescZh: "判断 SRAM 占比是否达到或超过告警阈值",
        shortDescEn: "Returns true if sram_percent() >= threshold_percent",
        signature: `pub fn MemorySnapshot.is_sram_high(
    m: MemorySnapshot,
    threshold_percent: u64,
) -> bool`,
        summaryZh: "判定当前内存快照是否触发高内存告警。",
        summaryEn: "Evaluates whether SRAM utilization has reached or exceeded threshold_percent.",
        params: [
          { name: "m", type: "MemorySnapshot", passing: "read", descZh: "待检测快照。", descEn: "Snapshot to check." },
          { name: "threshold_percent", type: "u64", passing: "read", constraint: "0..=100 (%)", descZh: "阈值百分比。", descEn: "Threshold percentage." },
        ],
        returns: { type: "bool", descZh: "达到或超过阈值返回 true。", descEn: "true when sram_percent() >= threshold_percent." },
        example: `pub fn check_uno_pressure() -> bool {
    let snap = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(1640, 8192)
    assert snap.is_sram_high(80)
    snap.is_sram_high(80)
}`,
      },
      {
        id: "mem-diff-from",
        name: "MemorySnapshot.diff_from",
        shortDescZh: "计算当前快照相对基准快照的有符号内存变化量",
        shortDescEn: "Computes signed SRAM and Flash byte deltas from a baseline snapshot",
        signature: `pub fn MemorySnapshot.diff_from(
    current: MemorySnapshot,
    previous: MemorySnapshot,
) -> MemoryDelta`,
        summaryZh: "用 current 减去 previous 得到有符号 i64 差值：正数代表新分配内存，负数代表释放内存。",
        summaryEn: "Subtracts previous from current into signed i64 deltas: positive indicates allocation growth, negative indicates freed memory.",
        params: [
          { name: "current", type: "MemorySnapshot", passing: "read", descZh: "当前时刻快照。", descEn: "Current snapshot." },
          { name: "previous", type: "MemorySnapshot", passing: "read", descZh: "上一时刻基准快照。", descEn: "Baseline previous snapshot." },
        ],
        returns: { type: "MemoryDelta", descZh: "含 sram_delta_bytes 和 flash_delta_bytes 的差值结构。", descEn: "MemoryDelta containing signed SRAM and Flash byte changes." },
        example: `pub fn compute_freed_bytes() -> i64 {
    let prev = tinyblood.monitor.BoardTarget.Esp8266.make_memory(30208, 327680)
    let curr = tinyblood.monitor.BoardTarget.Esp8266.make_memory(28672, 327680)
    let delta = curr.diff_from(prev)
    assert delta.sram_delta_bytes == -1536
    delta.sram_delta_bytes
}`,
      },
    ],
  },
  {
    id: "logger-memory-delta",
    namespace: "tinyblood.logger",
    name: "MemoryDelta",
    kind: "struct",
    sourceFile: "logger/memory.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct MemoryDelta {
    pub sram_delta_bytes: i64,
    pub flash_delta_bytes: i64,
}`,
    summaryZh: "记录两条连续日志之间的有符号 SRAM/Flash 字节变化量。",
    summaryEn: "Signed byte difference in SRAM and Flash between two consecutive snapshots.",
    fields: [
      { name: "sram_delta_bytes", type: "i64", visibility: "pub", unit: "signed bytes", descZh: "正数表示本行新分配 SRAM，负数表示释放 SRAM。", descEn: "Positive on SRAM allocation, negative when SRAM is freed." },
      { name: "flash_delta_bytes", type: "i64", visibility: "pub", unit: "signed bytes", descZh: "Flash 字节变化量。", descEn: "Signed Flash size change in bytes." },
    ],
    methods: [
      {
        id: "delta-zero",
        name: "MemoryDelta.zero",
        shortDescZh: "构造 SRAM 与 Flash 变化量均为 0 的零增量",
        shortDescEn: "Creates a zero MemoryDelta (0 SRAM, 0 Flash)",
        signature: "pub fn MemoryDelta.zero() -> MemoryDelta",
        summaryZh: "返回 sram_delta_bytes = 0、flash_delta_bytes = 0 的零增量值。",
        summaryEn: "Returns a MemoryDelta with both sram_delta_bytes and flash_delta_bytes set to 0.",
        params: [],
        returns: { type: "MemoryDelta", descZh: "零差值实例。", descEn: "Zeroed MemoryDelta." },
        example: `pub fn zero_delta_label() -> str {
    let d = tinyblood.logger.MemoryDelta.zero()
    tinyblood.logger.format_signed_bytes(d.sram_delta_bytes)
}`,
        exampleOutputZh: `"+0B"`,
        exampleOutputEn: `"+0B"`,
      },
    ],
  },
  {
    id: "logger-log-level",
    namespace: "tinyblood.logger",
    name: "LogLevel",
    kind: "enum",
    sourceFile: "logger/logger.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum LogLevel {
    Trace,
    Debug,
    Info,
    Warn,
    Error,
    Fatal,
}`,
    summaryZh: "6 级固件日志严重程度枚举，提供 tag() 方法输出大写等级标签。",
    summaryEn: "Six-level firmware log severity enum with tag() returning uppercase log tags.",
    variants: [
      { name: ".Trace", descZh: "最细粒度寄存器/时序跟踪（标签 \"TRACE\"）。", descEn: "Finest-grained register/timing trace (\"TRACE\")." },
      { name: ".Debug", descZh: "开发期调试采样（标签 \"DEBUG\"）。", descEn: "Development debug output (\"DEBUG\")." },
      { name: ".Info", descZh: "正常生命周期状态事件（标签 \"INFO\"）。", descEn: "Normal lifecycle milestones (\"INFO\")." },
      { name: ".Warn", descZh: "可恢复异常或高内存预警（标签 \"WARN\"）。", descEn: "Recoverable anomaly or high-memory warning (\"WARN\")." },
      { name: ".Error", descZh: "操作失败或外设总线错误（标签 \"ERROR\"）。", descEn: "Failed operation or peripheral error (\"ERROR\")." },
      { name: ".Fatal", descZh: "致命硬件溢出或不可恢复故障（标签 \"FATAL\"）。", descEn: "Fatal hardware overflow or unrecoverable fault (\"FATAL\")." },
    ],
    methods: [
      {
        id: "loglevel-tag",
        name: "LogLevel.tag",
        shortDescZh: "返回大写 ASCII 等级字符串（如 \"INFO\"、\"WARN\"）",
        shortDescEn: "Returns the uppercase ASCII severity tag (e.g. \"INFO\", \"WARN\")",
        signature: "pub fn LogLevel.tag(level: LogLevel) -> str",
        summaryZh: "将枚举转换为日志行方括号内显示的大写标签。",
        summaryEn: "Converts the enum variant into the uppercase bracketed tag printed in log lines.",
        params: [{ name: "level", type: "LogLevel", passing: "read", descZh: "日志等级。", descEn: "Log level variant." }],
        returns: { type: "str", descZh: "\"TRACE\" | \"DEBUG\" | \"INFO\" | \"WARN\" | \"ERROR\" | \"FATAL\"。", descEn: "\"TRACE\" | \"DEBUG\" | \"INFO\" | \"WARN\" | \"ERROR\" | \"FATAL\"." },
        example: `pub fn warn_tag_label() -> str {
    let tag = tinyblood.logger.LogLevel.Warn.tag()
    assert tag == "WARN"
    tag
}`,
      },
    ],
  },
  {
    id: "logger-source-loc",
    namespace: "tinyblood.logger",
    name: "SourceLoc",
    kind: "struct",
    sourceFile: "logger/logger.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct SourceLoc {
    pub firmware: str,
    pub file: str,
    pub line: u32,
}`,
    summaryZh: "精确定位日志、引脚操作或溢出故障发生位置的源码三元组（固件名、文件名、行号）。",
    summaryEn: "Source coordinate triple (firmware, file, line) pinning every log line, pin row, and fault diagnostic to exact source code.",
    fields: [
      { name: "firmware", type: "str", visibility: "pub", descZh: "固件工程名。", descEn: "Firmware identifier." },
      { name: "file", type: "str", visibility: "pub", descZh: "源文件名（如 \"motor.blood\"）。", descEn: "Source filename (e.g. \"motor.blood\")." },
      { name: "line", type: "u32", visibility: "pub", unit: "1-based", descZh: "源码精确行号。", descEn: "Exact 1-based line number." },
    ],
    methods: [
      {
        id: "sourceloc-new",
        name: "SourceLoc.new",
        shortDescZh: "从只读字符串借用克隆构造拥有所有权的 SourceLoc",
        shortDescEn: "Clones read-borrowed strings into an owned SourceLoc",
        signature: `pub fn SourceLoc.new(
    firmware: str,
    file: str,
    line: u32,
) -> SourceLoc`,
        summaryZh: "安全克隆 firmware 与 file 并构造 SourceLoc，免去调用方手动 .clone()。",
        summaryEn: "Clones read-borrowed firmware and file strings into an owned SourceLoc so callers avoid manual .clone() calls.",
        params: [
          { name: "firmware", type: "str", passing: "read", descZh: "固件名称。", descEn: "Firmware name." },
          { name: "file", type: "str", passing: "read", descZh: "源文件名。", descEn: "Source filename." },
          { name: "line", type: "u32", passing: "read", constraint: "1-based", descZh: "行号。", descEn: "Line number." },
        ],
        returns: { type: "SourceLoc", descZh: "拥有所有权的源码坐标结构体。", descEn: "Owned SourceLoc struct." },
        example: `pub fn make_camera_loc() -> tinyblood.logger.SourceLoc {
    tinyblood.logger.SourceLoc.new("esp-cam", "frame.blood", 64)
}`,
      },
    ],
  },
  {
    id: "logger-log-entry",
    namespace: "tinyblood.logger",
    name: "LogEntry",
    kind: "struct",
    sourceFile: "logger/logger.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct LogEntry {
    pub seq: u64,
    pub timestamp_ms: u64,
    pub level: LogLevel,
    pub source: SourceLoc,
    pub memory: MemorySnapshot,
    pub delta: MemoryDelta,
    pub message: str,
}`,
    summaryZh: "由 FirmwareLogger.record() 生成的单条完整结构化日志记录，同时包含绝对内存快照与相对上一行的有符号内存增量。",
    summaryEn: "Complete structured log entry produced by FirmwareLogger.record() combining absolute memory snapshot with signed per-line delta.",
    fields: [
      { name: "seq", type: "u64", visibility: "pub", unit: ">= 1", descZh: "全局单调递增日志序号。", descEn: "Monotonic entry sequence number." },
      { name: "timestamp_ms", type: "u64", visibility: "pub", unit: "ms", descZh: "毫秒时间戳。", descEn: "Millisecond timestamp." },
      { name: "level", type: "LogLevel", visibility: "pub", descZh: "日志等级。", descEn: "Log severity level." },
      { name: "source", type: "SourceLoc", visibility: "pub", descZh: "源码位置。", descEn: "Originating source location." },
      { name: "memory", type: "MemorySnapshot", visibility: "pub", descZh: "该行绝对 SRAM/Flash 占用。", descEn: "Absolute SRAM/Flash snapshot at this line." },
      { name: "delta", type: "MemoryDelta", visibility: "pub", descZh: "相对上一条日志的字节差值。", descEn: "Signed byte delta relative to the previous entry." },
      { name: "message", type: "str", visibility: "pub", descZh: "日志正文。", descEn: "Log message body." },
    ],
    seeAlso: [{ id: "logger-firmware-logger", label: "FirmwareLogger" }],
  },
  {
    id: "logger-memory-report",
    namespace: "tinyblood.logger",
    name: "MemoryReport & LineMemoryHotspot",
    kind: "struct",
    sourceFile: "logger/logger.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct LineMemoryHotspot {
    pub firmware: str,
    pub file: str,
    pub line: u32,
    pub sram_used_bytes: u64,
    pub sram_delta_bytes: i64,
    pub flash_used_bytes: u64,
}

pub struct MemoryReport {
    pub total_lines: u64,
    pub peak_sram_bytes: u64,
    pub sram_total_bytes: u64,
    pub peak_flash_bytes: u64,
    pub flash_total_bytes: u64,
    pub high_mem_events: u64,
    pub heaviest_line: Option<LineMemoryHotspot>,
}`,
    summaryZh: "FirmwareLogger.memory_report() 返回的内存剖析聚合结果，精准定位峰值内存与单行增幅最大的代码热点。",
    summaryEn: "Aggregated profiling summary returned by FirmwareLogger.memory_report(), pinpointing peak memory and the heaviest single-line allocator.",
    fields: [
      { name: "total_lines", type: "u64", visibility: "pub", descZh: "当前缓冲区内的日志总行数。", descEn: "Total log entries analyzed." },
      { name: "peak_sram_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "观测到的最大 SRAM 字节数。", descEn: "Highest observed SRAM usage in bytes." },
      { name: "sram_total_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "目标板 SRAM 总上限。", descEn: "Board SRAM limit in bytes." },
      { name: "peak_flash_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "观测到的最大 Flash 字节数。", descEn: "Highest observed Flash usage in bytes." },
      { name: "flash_total_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "目标板 Flash 总上限。", descEn: "Board Flash limit in bytes." },
      { name: "high_mem_events", type: "u64", visibility: "pub", descZh: "达到或超过 high_sram_threshold_percent 的日志条数。", descEn: "Count of entries reaching or exceeding high_sram_threshold_percent." },
      { name: "heaviest_line", type: "Option<LineMemoryHotspot>", visibility: "pub", descZh: "单行正向 SRAM 增量最大的热点代码行；空日志时为 .None。", descEn: "Line with the largest positive SRAM delta, or .None if empty." },
    ],
    seeAlso: [{ id: "logger-firmware-logger", label: "FirmwareLogger.memory_report" }],
  },
  {
    id: "logger-fault-kind",
    namespace: "tinyblood.logger",
    name: "FaultKind",
    kind: "enum",
    sourceFile: "logger/diagnostic.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum FaultKind {
    FlashOverflow,
    SramOverflow,
    OverVoltage,
    InvalidPin,
    BusFault,
}`,
    summaryZh: "硬件与内存诊断故障分类枚举，决定 format_line_diagnostic() 使用的标题文案、警告说明与度量单位（V vs B/KB/MB）。",
    summaryEn: "Hardware and capacity fault taxonomy controlling diagnostic headers, safety notices, and metric units (V vs B/KB/MB) in format_line_diagnostic().",
    variants: [
      { name: ".FlashOverflow", descZh: "固件镜像超过目标板 Flash 上限（例如 20 MB 写入 4 MB ESP32）。", descEn: "Firmware image exceeds board Flash capacity (e.g. 20 MB on 4 MB ESP32)." },
      { name: ".SramOverflow", descZh: "运行内存占用超过目标板 SRAM 上限（例如 4 KB 写入 2 KB Uno）。", descEn: "Runtime SRAM footprint exceeds board SRAM capacity." },
      { name: ".OverVoltage", descZh: "引脚实测电压超过芯片逻辑耐压上限（例如 4.95V 接入 3.30V ESP 引脚）。", descEn: "Pin voltage exceeds board logic tolerance (e.g. 4.95V on 3.30V ESP pin)." },
      { name: ".InvalidPin", descZh: "引用了当前开发板不存在的引脚编号。", descEn: "Invalid or unsupported pin identifier for the target board." },
      { name: ".BusFault", descZh: "I2C / SPI / CAN / UART 等片上总线通信故障。", descEn: "Peripheral bus communication error (I2C, SPI, CAN, UART)." },
    ],
    seeAlso: [{ id: "logger-line-diagnostic", label: "LineDiagnostic" }],
  },
  {
    id: "logger-hardware-pin-row",
    namespace: "tinyblood.logger",
    name: "HardwarePinRow",
    kind: "struct",
    sourceFile: "logger/diagnostic.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct HardwarePinRow {
    pub pin_label: str,
    pub pio_channel: str,
    pub pid: u32,
    pub mode: str,
    pub voltage_mv: u32,
    pub max_voltage_mv: u32,
    pub current_ma: u32,
    pub signal_state: str,
    pub sram_bytes: u64,
    pub source: SourceLoc,
}`,
    summaryZh: "描述硬件工程师实时表视图中单个物理引脚的完整电气、外设与源码追溯记录。",
    summaryEn: "Complete electrical, peripheral, and source-trace record for one physical pin row in the hardware live table.",
    fields: [
      { name: "pin_label", type: "str", visibility: "pub", descZh: "物理引脚名（如 \"GPIO2\"）。", descEn: "Physical pin identifier." },
      { name: "pio_channel", type: "str", visibility: "pub", descZh: "PIO 状态机或外设通道名。", descEn: "PIO state machine or peripheral channel." },
      { name: "pid", type: "u32", visibility: "pub", descZh: "所属固件任务/驱动编号。", descEn: "Owning firmware task/driver ID." },
      { name: "mode", type: "str", visibility: "pub", descZh: "工作模式（PWM/ADC/UART/SPI/I2C）。", descEn: "Operating mode label." },
      { name: "voltage_mv", type: "u32", visibility: "pub", unit: "mV", descZh: "实测电压（毫伏）。", descEn: "Measured voltage in millivolts." },
      { name: "max_voltage_mv", type: "u32", visibility: "pub", unit: "mV", descZh: "允许的最大逻辑电压；voltage_mv > max_voltage_mv 时表格状态列标为过压危险。", descEn: "Maximum safe logic voltage in mV; rows above this are flagged OVER-V!." },
      { name: "current_ma", type: "u32", visibility: "pub", unit: "mA", descZh: "引脚电流（毫安）。", descEn: "Pin current in milliamperes." },
      { name: "signal_state", type: "str", visibility: "pub", descZh: "信号摘要（如 \"DUTY 75%\"）。", descEn: "Live signal state label." },
      { name: "sram_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "该引脚驱动占用 SRAM。", descEn: "SRAM allocated by this pin's driver." },
      { name: "source", type: "SourceLoc", visibility: "pub", descZh: "配置或读写该引脚的源码坐标。", descEn: "Source location controlling this pin." },
    ],
    seeAlso: [{ id: "logger-render-hardware-table", label: "render_hardware_table" }],
  },
  {
    id: "logger-line-diagnostic",
    namespace: "tinyblood.logger",
    name: "LineDiagnostic",
    kind: "struct",
    sourceFile: "logger/diagnostic.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct LineDiagnostic {
    pub kind: FaultKind,
    pub source: SourceLoc,
    pub source_code: str,
    pub detail: str,
    pub used_bytes: u64,
    pub limit_bytes: u64,
    pub excess_bytes: u64,
}`,
    summaryZh: "结构化硬件/内存源码诊断对象，由 check_memory_budget() 与 check_pin_voltage() 生成，供 format_line_diagnostic() 渲染。",
    summaryEn: "Structured source-line fault diagnostic returned by check_memory_budget() and check_pin_voltage(), formatted by format_line_diagnostic().",
    remarksZh: "单位约定：当 kind 为 .FlashOverflow 或 .SramOverflow 时，used_bytes / limit_bytes / excess_bytes 单位为字节；当 kind 为 .OverVoltage 时，这三个字段存储毫伏（mV）整数，format_line_diagnostic() 会自动按伏特（V）格式化。",
    remarksEn: "Unit rule: for .FlashOverflow and .SramOverflow the metric fields hold bytes; for .OverVoltage they hold millivolts (mV) and format_line_diagnostic() renders them in volts (V).",
    fields: [
      { name: "kind", type: "FaultKind", visibility: "pub", descZh: "故障类型。", descEn: "Fault classification." },
      { name: "source", type: "SourceLoc", visibility: "pub", descZh: "精确出错源码坐标。", descEn: "Exact offending source location." },
      { name: "source_code", type: "str", visibility: "pub", descZh: "出错源码行文本，渲染时自动在其下方生成等长 ^^^^ 指向符（最长 60 个）。", descEn: "Source line printed above auto-sized ^^^^ carets (capped at 60)." },
      { name: "detail", type: "str", visibility: "pub", descZh: "单行机器可读摘要。", descEn: "Concise single-line technical summary." },
      { name: "used_bytes", type: "u64", visibility: "pub", unit: "bytes or mV", descZh: "实际占用量（或实测毫伏）。", descEn: "Actual usage in bytes (or measured mV for OverVoltage)." },
      { name: "limit_bytes", type: "u64", visibility: "pub", unit: "bytes or mV", descZh: "设备硬件上限（或最大耐压毫伏）。", descEn: "Hardware cap in bytes (or logic max mV for OverVoltage)." },
      { name: "excess_bytes", type: "u64", visibility: "pub", unit: "bytes or mV", descZh: "超出量（used - limit）。", descEn: "Overflow excess (used - limit)." },
    ],
    seeAlso: [
      { id: "logger-check-memory-budget", label: "check_memory_budget" },
      { id: "logger-check-pin-voltage", label: "check_pin_voltage" },
      { id: "logger-format-line-diagnostic", label: "format_line_diagnostic" },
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
    summaryZh: "烧录前容量安全校验纯函数：优先检测 Flash 溢出，再检测 SRAM 溢出，超限时返回精确的 LineDiagnostic。",
    summaryEn: "Pure pre-flash capacity guard: validates Flash first and SRAM second, returning an exact LineDiagnostic on overflow.",
    remarksZh: "校验优先级：若 Flash 与 SRAM 同时超限，优先返回 FaultKind.FlashOverflow（因为镜像根本无法写入芯片 Flash）。边界等于上限（used == limit）视为合法，返回 .None。",
    remarksEn: "Precedence: if both Flash and SRAM exceed limits, FaultKind.FlashOverflow is reported first. Exact equality (used == limit) is accepted and returns .None.",
    params: [
      { name: "board_name", type: "str", passing: "read", descZh: "目标开发板名称。", descEn: "Target board display name." },
      { name: "board_sram_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "板卡 SRAM 上限。", descEn: "Hardware SRAM cap in bytes." },
      { name: "board_flash_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "板卡 Flash 上限。", descEn: "Hardware Flash cap in bytes." },
      { name: "sram_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "待检固件 SRAM 占用。", descEn: "Firmware SRAM footprint in bytes." },
      { name: "flash_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "待检固件 Flash 大小。", descEn: "Firmware Flash size in bytes." },
      { name: "source", type: "SourceLoc", passing: "read", descZh: "触发分配的源码位置。", descEn: "Responsible source location." },
      { name: "source_code", type: "str", passing: "read", descZh: "用于诊断显示的源码原文。", descEn: "Source code line shown in diagnostic." },
    ],
    returns: {
      type: "Option<LineDiagnostic>",
      descZh: "合规返回 .None；Flash 超限返回 .Some(.FlashOverflow)；SRAM 超限返回 .Some(.SramOverflow)。",
      descEn: "Returns .None when within budget, else .Some(LineDiagnostic) with .FlashOverflow or .SramOverflow.",
    },
    example: `pub fn verify_20mb_overflow() -> u64 {
    let spec = tinyblood.monitor.BoardTarget.Esp32.spec()
    let src = tinyblood.logger.SourceLoc.new("vision", "model.blood", 12)
    let diag = tinyblood.logger.check_memory_budget(
        spec.name, spec.sram_bytes, spec.flash_bytes,
        65536, 20971520, src, "load_model_20mb()",
    )
    match diag {
        .Some(d) => d.excess_bytes,
        .None => 0,
    }
}`,
    exampleOutputZh: `16777216`,
    exampleOutputEn: `16777216`,
    seeAlso: [{ id: "logger-format-line-diagnostic", label: "format_line_diagnostic" }],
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
    summaryZh: "校验单个引脚的毫伏电压是否超过目标板最大逻辑耐压，保护 3.3V 芯片免受 5V 信号烧毁。",
    summaryEn: "Checks whether a pin's millivolt level exceeds the board's maximum logic voltage tolerance to protect 3.3V MCUs from 5V damage.",
    params: [
      { name: "pin_label", type: "str", passing: "read", descZh: "引脚名（如 \"GPIO5\"）。", descEn: "Pin identifier." },
      { name: "voltage_mv", type: "u32", passing: "read", constraint: "mV", descZh: "实测电压（毫伏）。", descEn: "Measured voltage in millivolts." },
      { name: "max_voltage_mv", type: "u32", passing: "read", constraint: "mV (3300 | 5000)", descZh: "板卡允许最高逻辑电压（毫伏）。", descEn: "Maximum safe board logic voltage in millivolts." },
      { name: "source", type: "SourceLoc", passing: "read", descZh: "关联源码坐标。", descEn: "Source location." },
      { name: "source_code", type: "str", passing: "read", descZh: "关联源码语句。", descEn: "Source code line." },
    ],
    returns: {
      type: "Option<LineDiagnostic>",
      descZh: "voltage_mv <= max_voltage_mv 返回 .None；超压返回 .Some(FaultKind.OverVoltage)。",
      descEn: "Returns .None if safe, or .Some(LineDiagnostic) with kind .OverVoltage.",
    },
    example: `pub fn check_adc_voltage() -> bool {
    let src = tinyblood.logger.SourceLoc.new("adc-node", "adc.blood", 40)
    let alert = tinyblood.logger.check_pin_voltage("GPIO5", 4950, 3300, src, "adc.read(GPIO5)")
    alert.is_some()
}`,
    seeAlso: [{ id: "monitor-session", label: "MonitorSession.record_pin_telemetry" }],
  },
  {
    id: "logger-format-line-diagnostic",
    namespace: "tinyblood.logger",
    name: "format_line_diagnostic",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: `pub fn format_line_diagnostic(
    locale: tinyblood.i18n.Locale,
    diag: LineDiagnostic,
) -> str`,
    summaryZh: "将 LineDiagnostic 渲染为编译器风格的 6 行源码定位诊断块，带自动对齐的 ^^^^ 下划线、精确数值与对应故障类型的硬件警示。",
    summaryEn: "Formats a LineDiagnostic into a 6-line compiler-style diagnostic with auto-sized ^^^^ carets, localized metrics, and fault-specific hardware safety warnings.",
    params: [
      { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", constraint: ".Zh | .En", descZh: "输出语言。", descEn: "Output locale." },
      { name: "diag", type: "LineDiagnostic", passing: "read", descZh: "待渲染的诊断结构体。", descEn: "Diagnostic to render." },
    ],
    returns: {
      type: "str",
      descZh: "6 行可视化诊断文本：标题行、firmware -> file:line、源码行、^^^^ 指向行、实际占用/上限/超出量行、危险警告行。",
      descEn: "6-line formatted diagnostic block with header, file:line pointer, source snippet, carets, usage metrics, and fault-specific safety warning.",
    },
    example: `pub fn render_overflow_diagnostic() -> str {
    let spec = tinyblood.monitor.BoardTarget.Esp32.spec()
    let src = tinyblood.logger.SourceLoc.new("vision", "model.blood", 12)
    match tinyblood.logger.check_memory_budget(
        spec.name, spec.sram_bytes, spec.flash_bytes,
        65536, 20971520, src, "load_model_20mb()",
    ) {
        .Some(d) => tinyblood.logger.format_line_diagnostic(.Zh, d),
        .None => "ok",
    }
}`,
    exampleOutputZh: `!!! 致命错误：闪存容量溢出（设备无法承载该固件）
出错源码定位: vision -> model.blood:12
  12 | load_model_20mb()
     | ^^^^^^^^^^^^^^^^^
实际占用 / 设备上限: 20.00 MB / 4.00 MB | 超出容量: +16.00 MB
警告：强行烧录将导致设备内存耗尽、无法正常运行甚至硬件异常，已阻止写入`,
    exampleOutputEn: `!!! FATAL: Flash Memory Overflow (firmware exceeds device capacity)
Exact Fault Location: vision -> model.blood:12
  12 | load_model_20mb()
     | ^^^^^^^^^^^^^^^^^
Required / Device Limit: 20.00 MB / 4.00 MB | Overflow Excess: +16.00 MB
WARNING: Flashing this image will exhaust device memory and fail on hardware; upload aborted`,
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
    summaryZh: "渲染 10 列硬件工程师实时遥测表，内置 CJK 全角显示宽度对齐（码点 >= 128 记 2 列宽），保证中英文表头与数据列在等宽终端中严格对齐。",
    summaryEn: "Renders the 10-column hardware engineer live telemetry table with CJK display-width column padding (code points >= 128 count as width 2) so Chinese and English columns stay strictly aligned.",
    params: [
      { name: "locale", type: "tinyblood.i18n.Locale", passing: "read", constraint: ".Zh | .En", descZh: "表头和状态列语言。", descEn: "Locale for headers and status text." },
      { name: "board_name", type: "str", passing: "read", descZh: "表顶显示的开发板名称。", descEn: "Board name in table banner." },
      { name: "logic_voltage_mv", type: "u32", passing: "read", constraint: "mV", descZh: "板卡标称逻辑电压（毫伏）。", descEn: "Nominal board logic voltage in mV." },
      { name: "rows", type: "Vec<HardwarePinRow>", passing: "read", descZh: "待渲染的引脚遥测行列表。", descEn: "Pin telemetry rows to display." },
    ],
    returns: {
      type: "str",
      descZh: "完整的多行 ASCII 表格字符串；任何 voltage_mv > max_voltage_mv 的行自动标注过压告警。",
      descEn: "Aligned multi-line ASCII table automatically flagging over-voltage rows.",
    },
    example: `pub fn render_custom_pin_table() -> str {
    let rows: Vec<tinyblood.logger.HardwarePinRow> = []
    rows.push(tinyblood.logger.HardwarePinRow {
        pin_label: "GPIO2",
        pio_channel: "PIO0/SM0",
        pid: 101,
        mode: "PWM",
        voltage_mv: 3280,
        max_voltage_mv: 3300,
        current_ma: 18,
        signal_state: "DUTY 75%",
        sram_bytes: 128,
        source: tinyblood.logger.SourceLoc.new("motor", "motor.blood", 27),
    })
    tinyblood.logger.render_hardware_table(.En, "ESP32-C3", 3300, rows)
}`,
  },
  {
    id: "logger-format-voltage-v",
    namespace: "tinyblood.logger",
    name: "format_voltage_v",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: "pub fn format_voltage_v(mv: u32) -> str",
    summaryZh: "纯整数毫伏转伏特格式化函数，固定保留两位小数（截断到 10 mV 精度），避免嵌入式目标引入浮点依赖。",
    summaryEn: "Integer-only millivolts-to-volts formatter with fixed two-decimal precision (10 mV resolution) and zero floating-point dependency.",
    params: [
      { name: "mv", type: "u32", passing: "read", constraint: "millivolts (mV)", descZh: "电压毫伏值。", descEn: "Voltage in millivolts." },
    ],
    returns: {
      type: "str",
      descZh: "形如 \"3.30V\"、\"5.00V\"、\"0.05V\" 的字符串。",
      descEn: "Formatted voltage string such as \"3.30V\", \"5.00V\", or \"0.05V\".",
    },
    example: `pub fn verify_voltage_formatting() {
    assert tinyblood.logger.format_voltage_v(3300) == "3.30V"
    assert tinyblood.logger.format_voltage_v(5050) == "5.05V"
}`,
  },
  {
    id: "logger-format-size-human",
    namespace: "tinyblood.logger",
    name: "format_size_human",
    kind: "fn",
    sourceFile: "logger/diagnostic.blood",
    declaration: "pub fn format_size_human(bytes: u64) -> str",
    summaryZh: "按二进制 1024 进制将字节数格式化为人类可读的 B / KB / MB 字符串（纯整数运算，KB 与 MB 固定保留两位小数）。",
    summaryEn: "Formats byte counts into binary (1024-based) B, KB, or MB strings with integer-only two-decimal precision.",
    params: [
      { name: "bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "待格式化的字节数。", descEn: "Byte count to format." },
    ],
    returns: {
      type: "str",
      descZh: ">= 1048576 返回 \"X.XX MB\"；>= 1024 返回 \"X.XX KB\"；其余返回 \"N B\"。",
      descEn: "\"X.XX MB\" for >= 1 MiB, \"X.XX KB\" for >= 1 KiB, otherwise \"N B\".",
    },
    example: `pub fn verify_size_formatting() {
    assert tinyblood.logger.format_size_human(512) == "512 B"
    assert tinyblood.logger.format_size_human(4194304) == "4.00 MB"
}`,
  },
  {
    id: "logger-format-signed-bytes",
    namespace: "tinyblood.logger",
    name: "format_signed_bytes",
    kind: "fn",
    sourceFile: "logger/memory.blood",
    declaration: "pub fn format_signed_bytes(delta: i64) -> str",
    summaryZh: "将有符号字节增量格式化为显式带符号字符串（非负值统一带 + 号前缀），用于逐行内存日志的差值列。",
    summaryEn: "Formats a signed byte delta with an explicit + prefix for non-negative values, used in per-line memory logs.",
    params: [
      { name: "delta", type: "i64", passing: "read", constraint: "signed bytes", descZh: "有符号字节变化量。", descEn: "Signed byte difference." },
    ],
    returns: {
      type: "str",
      descZh: "delta >= 0 返回 \"+{delta}B\"；delta < 0 返回 \"{delta}B\"。",
      descEn: "\"+{delta}B\" for delta >= 0, or \"{delta}B\" for negative deltas.",
    },
    example: `pub fn verify_signed_formatting() {
    assert tinyblood.logger.format_signed_bytes(384) == "+384B"
    assert tinyblood.logger.format_signed_bytes(-1536) == "-1536B"
}`,
  },
];
