import type { ApiDocItem } from "@/data/apiTypes";

export const API_MONITOR_DOCS: ApiDocItem[] = [
  {
    id: "monitor-session",
    namespace: "tinyblood.monitor",
    name: "MonitorSession",
    kind: "struct",
    sourceFile: "monitor/session.blood",
    declaration: `pub struct MonitorSession {
    pub firmware: str,
    pub board: BoardTarget,
    pub port: str,
    pub baud: u32,
    pub revision: u64,
    pub logger: tinyblood.logger.FirmwareLogger,
    pub pin_rows: Vec<tinyblood.logger.HardwarePinRow>,
    pub staged: Option<StagedImage>,
    pub events: Vec<MonitorEvent>,
    pub running: bool,
}`,
    summaryZh:
      "TinyBlood 的核心事件溯源串口监视器会话对象。将目标开发板规格、逐行内存日志器、硬件引脚遥测表、待烧录镜像容量防护、热重载/热重启触发器以及全量审计事件流统一封装在一个可测试状态机中。",
    summaryEn:
      "Core event-sourced serial monitor state machine unifying target board specs, per-line memory logging, hardware pin telemetry, pre-flash capacity guards, hot reload/restart dispatch, and an append-only MonitorEvent audit log.",
    fields: [
      { name: "firmware", type: "str", visibility: "pub", descZh: "当前固件工程或镜像名称，会出现在每条日志与诊断定位中。", descEn: "Firmware identifier attached to every log line and fault diagnostic." },
      { name: "board", type: "BoardTarget", visibility: "pub", descZh: "绑定的目标开发板枚举，决定 SRAM/Flash/电压上限与默认波特率。", descEn: "Target board enum supplying SRAM/Flash/voltage limits and default baud." },
      { name: "port", type: "str", visibility: "pub", descZh: "串口设备路径（如 \"/dev/cu.usbmodem101\" 或 \"COM3\"）。", descEn: "Serial port path (e.g. \"/dev/cu.usbmodem101\" or \"COM3\")." },
      { name: "baud", type: "u32", visibility: "pub", descZh: "当前串口波特率，默认从 board.spec().default_baud 初始化（115200）。", descEn: "Active baud rate initialized from board.spec().default_baud (115200)." },
      { name: "revision", type: "u64", visibility: "pub", descZh: "固件修订版本号，初始为 1，每次上传成功后更新为收据返回的新版本号。", descEn: "Firmware revision counter starting at 1 and incrementing on successful uploads." },
      { name: "logger", type: "tinyblood.logger.FirmwareLogger", visibility: "pub", descZh: "内嵌逐行内存日志器，默认中文输出与 80% SRAM 告警阈值。", descEn: "Embedded per-line memory logger (Chinese default, 80% SRAM warning threshold)." },
      { name: "pin_rows", type: "Vec<tinyblood.logger.HardwarePinRow>", visibility: "pub", descZh: "已采集的硬件引脚最新状态列表；按 pin_label 去重更新。", descEn: "Latest hardware pin telemetry rows; updated in place by matching pin_label." },
      { name: "staged", type: "Option<StagedImage>", visibility: "pub", descZh: "通过 stage_image() 暂存的待烧录镜像信息，供烧录前容量守卫检查。", descEn: "Optional staged firmware image checked before every upload." },
      { name: "events", type: "Vec<MonitorEvent>", visibility: "pub", descZh: "事件溯源日志列表，按发生顺序记录会话启动、日志、遥测、故障与烧录结果。", descEn: "Append-only event-sourced history of every monitor action and fault." },
      { name: "running", type: "bool", visibility: "pub", descZh: "主循环运行标记；输入 q 后自动设为 false。", descEn: "Interactive loop active flag; set to false when Quit is processed." },
    ],
    methods: [
      {
        id: "session-new",
        name: "MonitorSession.new",
        signature: "pub fn MonitorSession.new(firmware: str, board: BoardTarget, port: str) -> MonitorSession",
        summaryZh: "创建新的串口监视器会话并立即记录一条 MonitorEvent.SessionStarted 事件。",
        summaryEn: "Creates a new MonitorSession and appends the initial MonitorEvent.SessionStarted event.",
        behaviorZh: "自动读取 board.spec().default_baud 作为波特率，初始化默认中文 FirmwareLogger，将 revision 置为 1、running 置为 true。",
        behaviorEn: "Reads default_baud from board.spec(), initializes FirmwareLogger.default(), sets revision = 1 and running = true.",
        params: [
          { name: "firmware", type: "str", passing: "read", descZh: "固件名称标识（例如 \"esp8266-wifi-scanner\"）。", descEn: "Firmware name identifier (e.g. \"esp8266-wifi-scanner\")." },
          { name: "board", type: "BoardTarget", passing: "read", descZh: "20 款内置目标开发板之一（如 .Esp32C3、.ArduinoUno）。", descEn: "One of the 20 built-in BoardTarget variants (e.g. .Esp32C3, .ArduinoUno)." },
          { name: "port", type: "str", passing: "read", descZh: "串口设备路径字符串。", descEn: "Serial port device path." },
        ],
        returns: {
          type: "MonitorSession",
          descZh: "初始化完成的会话实例，events.len() 为 1。",
          descEn: "Initialized MonitorSession with events.len() == 1.",
        },
        example: `let session = tinyblood.monitor.MonitorSession.new("sensor-fw", .Esp32C3, "/dev/cu.usbmodem101")`,
      },
      {
        id: "session-locale",
        name: "MonitorSession.locale",
        signature: "pub fn MonitorSession.locale(session: MonitorSession) -> tinyblood.i18n.Locale",
        summaryZh: "读取当前会话生效的界面与日志输出语言。",
        summaryEn: "Returns the active output locale of the session's logger.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "目标会话实例。", descEn: "Target monitor session." },
        ],
        returns: {
          type: "tinyblood.i18n.Locale",
          descZh: "当前语言枚举（.Zh 或 .En）。",
          descEn: "Active locale (.Zh or .En).",
        },
      },
      {
        id: "session-stage-image",
        name: "MonitorSession.stage_image",
        signature: `pub fn MonitorSession.stage_image(
    mut session: MonitorSession,
    sram_bytes: u64,
    flash_bytes: u64,
    file: str,
    line: u32,
    source_code: str,
)`,
        summaryZh: "登记即将烧录的固件体积与对应源码位置，供后续 check_staged_budget() 和 trigger_upload() 进行烧录前溢出拦截。",
        summaryEn: "Registers the staged firmware's SRAM/Flash footprint and source line for pre-flash capacity checks.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "sram_bytes", type: "u64", passing: "read", descZh: "待烧录固件预计占用的 SRAM 字节数。", descEn: "Estimated or measured SRAM bytes of the staged build." },
          { name: "flash_bytes", type: "u64", passing: "read", descZh: "待烧录固件镜像的 Flash 字节数（如 20971520 表示 20 MB）。", descEn: "Flash image size in bytes (e.g. 20971520 for 20 MB)." },
          { name: "file", type: "str", passing: "read", descZh: "引入该镜像或大数组分配的源文件名。", descEn: "Source filename associated with the staged allocation." },
          { name: "line", type: "u32", passing: "read", descZh: "源文件中的精确行号。", descEn: "Exact 1-based line number in file." },
          { name: "source_code", type: "str", passing: "read", descZh: "用于错误提示展示的该行源码原文。", descEn: "Source code line displayed in overflow diagnostics." },
        ],
        returns: {
          type: "()",
          descZh: "将 session.staged 更新为 .Some(StagedImage { ... })。",
          descEn: "Sets session.staged to .Some(StagedImage { ... }).",
        },
        example: `session.stage_image(41264, 312400, "motor.blood", 27, "pwm.write(GPIO2, 75)")`,
      },
      {
        id: "session-record-pin-telemetry",
        name: "MonitorSession.record_pin_telemetry",
        signature: `pub fn MonitorSession.record_pin_telemetry(
    mut session: MonitorSession,
    pin_label: str,
    pio_channel: str,
    pid: u32,
    mode: str,
    voltage_mv: u32,
    current_ma: u32,
    signal_state: str,
    sram_bytes: u64,
    file: str,
    line: u32,
    source_code: str,
) -> Option<str>`,
        summaryZh: "上报或更新单个物理引脚的实时电气与外设状态，自动与目标板逻辑耐压比对；若发生过压则记录故障事件并返回格式化源码行告警。",
        summaryEn: "Upserts a hardware pin's live electrical and peripheral state, checks against the board's logic voltage tolerance, and returns a localized diagnostic string on over-voltage.",
        behaviorZh:
          "按 pin_label 查找 session.pin_rows：若已存在则原地替换该行，否则追加新行。同时写入 MonitorEvent.PinTelemetryUpdated；当 voltage_mv > board.spec().logic_voltage_mv 时额外追加 MonitorEvent.FaultDetected。",
        behaviorEn:
          "Replaces an existing row with matching pin_label or pushes a new row. Appends PinTelemetryUpdated; if voltage_mv exceeds board logic voltage, appends FaultDetected and returns the formatted diagnostic.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "pin_label", type: "str", passing: "read", descZh: "引脚标识，同时作为去重主键（如 \"GPIO2\"、\"A0\"、\"D13\"）。", descEn: "Physical pin label used as upsert key (e.g. \"GPIO2\", \"A0\", \"D13\")." },
          { name: "pio_channel", type: "str", passing: "read", descZh: "关联的 PIO 状态机或片上外设通道名（如 \"PIO0/SM0\"、\"ADC1/CH4\"、\"I2C0_SDA\"）。", descEn: "PIO state machine or peripheral channel name (e.g. \"PIO0/SM0\", \"ADC1/CH4\")." },
          { name: "pid", type: "u32", passing: "read", descZh: "固件任务或驱动进程编号（Process / Task ID）。", descEn: "Firmware task or driver process identifier." },
          { name: "mode", type: "str", passing: "read", descZh: "引脚工作模式（如 \"PWM\"、\"ADC\"、\"INPUT\"、\"OUTPUT\"、\"UART\"）。", descEn: "Pin operating mode (e.g. \"PWM\", \"ADC\", \"UART\", \"OUTPUT\")." },
          { name: "voltage_mv", type: "u32", passing: "read", descZh: "实测引脚电压，单位毫伏 mV（例如 3280 = 3.28V，4950 = 4.95V）。", descEn: "Measured voltage in millivolts (e.g. 3280 for 3.28V, 4950 for 4.95V)." },
          { name: "current_ma", type: "u32", passing: "read", descZh: "引脚实测或估算电流，单位毫安 mA。", descEn: "Pin current draw in milliamperes (mA)." },
          { name: "signal_state", type: "str", passing: "read", descZh: "实时信号摘要（如 \"DUTY 75%\"、\"RAW 2048\"、\"HIGH\"）。", descEn: "Live signal reading summary (e.g. \"DUTY 75%\", \"RAW 2048\", \"HIGH\")." },
          { name: "sram_bytes", type: "u64", passing: "read", descZh: "该引脚对应驱动或缓冲区占用的 SRAM 字节数。", descEn: "SRAM bytes allocated by the driver or buffer owning this pin." },
          { name: "file", type: "str", passing: "read", descZh: "配置或读写该引脚的源文件名。", descEn: "Source filename controlling this pin." },
          { name: "line", type: "u32", passing: "read", descZh: "源文件中的精确行号。", descEn: "Exact line number in file." },
          { name: "source_code", type: "str", passing: "read", descZh: "用于过压诊断定位展示的源码语句。", descEn: "Source code statement displayed if an over-voltage diagnostic triggers." },
        ],
        returns: {
          type: "Option<str>",
          descZh: "电压安全时返回 .None；超过目标板耐压上限时返回 .Some(诊断文本)。",
          descEn: "Returns .None when voltage is safe, or .Some(formatted_diagnostic) on over-voltage.",
        },
        example: `let alert = session.record_pin_telemetry("GPIO5", "ADC1/CH5", 202, "ADC", 4950, 22, "SPIKE", 64, "power.blood", 88, "adc.read(GPIO5)")`,
      },
      {
        id: "session-check-staged-budget",
        name: "MonitorSession.check_staged_budget",
        signature: "pub fn MonitorSession.check_staged_budget(mut session: MonitorSession) -> Option<tinyblood.logger.LineDiagnostic>",
        summaryZh: "立即对照目标板硬件上限检查当前 session.staged 的 Flash 与 SRAM 体积。",
        summaryEn: "Validates session.staged against the target board's Flash and SRAM hardware limits.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "目标会话实例。", descEn: "Monitor session containing optional staged image." },
        ],
        returns: {
          type: "Option<tinyblood.logger.LineDiagnostic>",
          descZh: "未暂存镜像或容量合规时返回 .None；超限时返回 .Some(LineDiagnostic)。",
          descEn: "Returns .None if nothing is staged or limits pass, else .Some(LineDiagnostic).",
        },
      },
      {
        id: "session-ingest-line",
        name: "MonitorSession.ingest_line",
        signature: `pub fn MonitorSession.ingest_line(
    mut session: MonitorSession,
    level: tinyblood.logger.LogLevel,
    file: str,
    line: u32,
    sram_used_bytes: u64,
    flash_used_bytes: u64,
    message: str,
) -> str needs { std.sys.Clock }`,
        summaryZh: "摄取一条固件运行日志：自动通过系统时钟打时间戳、按当前板卡构造 MemorySnapshot、记录字节增量事件并返回格式化输出行。",
        summaryEn: "Records a firmware log line using std.sys.Clock for timestamping, computes per-line memory deltas against the target board, appends SerialLineLogged, and returns the formatted string.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "level", type: "tinyblood.logger.LogLevel", passing: "read", descZh: "日志等级（.Trace / .Debug / .Info / .Warn / .Error / .Fatal）。", descEn: "Log severity level." },
          { name: "file", type: "str", passing: "read", descZh: "输出日志的源文件名。", descEn: "Source filename emitting the log." },
          { name: "line", type: "u32", passing: "read", descZh: "源文件中的行号。", descEn: "Line number in file." },
          { name: "sram_used_bytes", type: "u64", passing: "read", descZh: "此刻已用 SRAM 字节数。", descEn: "Current SRAM consumption in bytes." },
          { name: "flash_used_bytes", type: "u64", passing: "read", descZh: "此刻已用 Flash 字节数。", descEn: "Current Flash footprint in bytes." },
          { name: "message", type: "str", passing: "read", descZh: "日志正文内容。", descEn: "Log message text." },
        ],
        returns: {
          type: "str",
          descZh: "带序列号、时间戳、源码定位、SRAM/Flash 占比与差值的本地化单行日志。",
          descEn: "Formatted localized log line with sequence number, timestamp, memory percentages, and byte deltas.",
        },
        needs: [
          { name: "std.sys.Clock", descZh: "读取当前单调/系统时钟纳秒值并换算为毫秒时间戳（now() / 1000000）。", descEn: "Reads current clock nanoseconds and converts to milliseconds (now() / 1000000)." },
        ],
        example: `let line = session.ingest_line(.Info, "motor.blood", 27, 41200, 312400, "PWM DUTY 75%")`,
      },
      {
        id: "session-trigger-upload",
        name: "MonitorSession.trigger_upload",
        signature: `pub fn MonitorSession.trigger_upload(
    mut session: MonitorSession,
    mode: UploadMode,
) -> str needs { Uploader, std.sys.Clock }`,
        summaryZh: "执行烧录前安全校验并通过注入的 Uploader 服务触发热重载 (.HotReload) 或热重启 (.HotRestart)。",
        summaryEn: "Runs pre-flash memory budget checks and invokes the provided Uploader service for HotReload or HotRestart.",
        behaviorZh:
          "1) 若 check_staged_budget() 检测到溢出，直接中止上传，写入 FaultDetected + UploadBlockedOverflow 事件并返回源码诊断；2) 校验通过后调用 Uploader.upload()；3) 上传成功时更新 session.revision，若 preserved_state 为 false（热重启）则自动清空旧日志；4) 上传失败时捕获 MonitorError 并写入 UploadFailed 事件，不崩溃。",
        behaviorEn:
          "1) Aborts immediately with FaultDetected + UploadBlockedOverflow if staged image exceeds board limits; 2) Calls Uploader.upload() when safe; 3) Updates session.revision and clears logs when preserved_state is false; 4) Catches MonitorError into UploadFailed without panicking.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "mode", type: "UploadMode", passing: "read", descZh: ".HotReload（保留日志上下文增量同步）或 .HotRestart（全量烧录并重置状态）。", descEn: ".HotReload (incremental, preserves state) or .HotRestart (full flash & reset)." },
        ],
        returns: {
          type: "str",
          descZh: "人类可读的状态文本：溢出拦截诊断、上传成功日志行或失败原因。",
          descEn: "Localized status output: overflow diagnostic, upload receipt log line, or failure message.",
        },
        needs: [
          { name: "Uploader", descZh: "由外层 provide 注入的真实或模拟烧录层（如 SimUploader）。", descEn: "Hardware or simulated Uploader layer provided by caller (e.g. SimUploader)." },
          { name: "std.sys.Clock", descZh: "用于给上传完成后的日志条目打时间戳。", descEn: "Used to timestamp the upload-complete log line." },
        ],
      },
      {
        id: "session-handle-input",
        name: "MonitorSession.handle_input",
        signature: `pub fn MonitorSession.handle_input(
    mut session: MonitorSession,
    raw: str,
) -> MonitorStep needs { Uploader, std.sys.Clock }`,
        summaryZh: "解析一条终端输入指令（r / R / t / m / l / c / h / q），派发对应会话动作并返回单步执行结果 MonitorStep。",
        summaryEn: "Parses a terminal command string via parse_key(), executes the corresponding action, appends events, and returns MonitorStep.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "raw", type: "str", passing: "read", descZh: "原始终端输入文本（内部自动 trim() 去除首尾空白和换行）。", descEn: "Raw terminal input line (automatically trimmed)." },
        ],
        returns: {
          type: "MonitorStep",
          descZh: "包含本次输出文本 output、是否应退出循环 should_exit 以及累计事件数 event_count。",
          descEn: "Step result with output text, should_exit flag (true on q/Q), and cumulative event_count.",
        },
        needs: [
          { name: "Uploader", descZh: "当输入为 r 或 R 时由内部 trigger_upload() 使用。", descEn: "Used by trigger_upload() when input resolves to HotReload or HotRestart." },
          { name: "std.sys.Clock", descZh: "用于上传完成后记录日志时间戳。", descEn: "Used for upload completion timestamps." },
        ],
      },
      {
        id: "session-banner-help-table",
        name: "MonitorSession.banner · help_text · hardware_table",
        signature: `pub fn MonitorSession.banner(session: MonitorSession) -> str
pub fn MonitorSession.help_text(session: MonitorSession) -> str
pub fn MonitorSession.hardware_table(session: MonitorSession) -> str`,
        summaryZh: "三个只读视图渲染方法：分别输出启动横幅（含板卡架构/电压/Flash/端口/波特率/版本与帮助）、8 条快捷键帮助列表，以及硬件工程师实时引脚表格。",
        summaryEn: "Read-only localized view renderers for the monitor startup banner, 8-key shortcut help list, and hardware pin telemetry table.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "提供板卡规格、语言与遥测行的会话实例。", descEn: "Read-only session providing board specs, locale, and pin rows." },
        ],
        returns: {
          type: "str",
          descZh: "按当前 session.locale() 渲染好的多行终端字符串。",
          descEn: "Multi-line localized string formatted for terminal display.",
        },
      },
    ],
  },
  {
    id: "monitor-board-target",
    namespace: "tinyblood.monitor",
    name: "BoardTarget & BoardSpec",
    kind: "enum",
    sourceFile: "monitor/board.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum BoardTarget {
    ArduinoUno, ArduinoMega, ArduinoNano, ArduinoLeonardo,
    ArduinoDue, ArduinoUnoR4, ArduinoMkrWifi1010,
    Esp32, Esp32C3, Esp32S3, Esp32C6, Esp8266,
    RaspberryPiPico, RaspberryPiPicoW,
    Stm32F103, Stm32F411,
    AdafruitFeather, AdafruitFeatherNrf52840,
    Teensy41, Attiny85,
}

pub struct BoardSpec {
    pub name: str,
    pub arch: str,
    pub sram_bytes: u64,
    pub flash_bytes: u64,
    pub logic_voltage_mv: u32,
    pub max_current_ma: u32,
    pub default_baud: u32,
}`,
    summaryZh:
      "内置全部 20 款主流微控制器的硬件规格枚举与参数描述结构，为内存占比计算、烧录前溢出拦截和引脚过压告警提供权威硬件基线。",
    summaryEn:
      "Built-in enum covering 20 microcontrollers paired with BoardSpec hardware limits used for memory profiling, pre-flash overflow guards, and over-voltage checks.",
    fields: [
      { name: "name", type: "str", visibility: "pub", descZh: "开发板标准显示名（如 \"ESP32-C3\"、\"STM32F103 (Blue Pill)\"）。", descEn: "Human-readable board name (e.g. \"ESP32-C3\")." },
      { name: "arch", type: "str", visibility: "pub", descZh: "目标 CPU 架构标识（avr / riscv32 / xtensa32 / thumbv6m / thumbv7m / thumbv7em）。", descEn: "Target CPU architecture string (avr, riscv32, xtensa32, thumbv6m, thumbv7m, thumbv7em)." },
      { name: "sram_bytes", type: "u64", visibility: "pub", descZh: "片上 SRAM 总字节数（例如 ATtiny85 为 512，Teensy 4.1 为 1048576）。", descEn: "Total onboard SRAM in bytes." },
      { name: "flash_bytes", type: "u64", visibility: "pub", descZh: "片上或外挂程序 Flash 总字节数。", descEn: "Total program Flash capacity in bytes." },
      { name: "logic_voltage_mv", type: "u32", visibility: "pub", descZh: "芯片 IO 逻辑耐压上限，单位毫伏（3300 = 3.30V 或 5000 = 5.00V）。", descEn: "GPIO logic voltage limit in millivolts (3300 or 5000)." },
      { name: "max_current_ma", type: "u32", visibility: "pub", descZh: "单个 GPIO 引脚推荐最大输出/吸收电流（毫安 mA）。", descEn: "Maximum per-pin current rating in mA." },
      { name: "default_baud", type: "u32", visibility: "pub", descZh: "默认串口通信波特率（115200）。", descEn: "Default serial monitor baud rate (115200)." },
    ],
    methods: [
      {
        id: "board-spec",
        name: "BoardTarget.spec",
        signature: "pub fn BoardTarget.spec(board: BoardTarget) -> BoardSpec",
        summaryZh: "返回指定开发板的完整硬件参数基线（BoardSpec）。",
        summaryEn: "Returns the complete BoardSpec hardware profile for the given BoardTarget.",
        params: [
          { name: "board", type: "BoardTarget", passing: "read", descZh: "目标开发板枚举值。", descEn: "Target board variant." },
        ],
        returns: {
          type: "BoardSpec",
          descZh: "包含名称、架构、SRAM/Flash 字节上限、逻辑耐压、单脚电流与默认波特率的结构体。",
          descEn: "BoardSpec populated with exact SRAM, Flash, logic voltage, current, and baud limits.",
        },
        example: `let spec = tinyblood.monitor.BoardTarget.Esp8266.spec()`,
      },
      {
        id: "board-make-memory",
        name: "BoardTarget.make_memory",
        signature: `pub fn BoardTarget.make_memory(
    board: BoardTarget,
    sram_used_bytes: u64,
    flash_used_bytes: u64,
) -> tinyblood.logger.MemorySnapshot`,
        summaryZh: "便捷工厂方法：自动读取该开发板的 SRAM/Flash 总上限，并与传入的已用字节数组装成 MemorySnapshot。",
        summaryEn: "Convenience factory combining used SRAM/Flash bytes with the board's exact hardware totals into a MemorySnapshot.",
        params: [
          { name: "board", type: "BoardTarget", passing: "read", descZh: "目标开发板枚举。", descEn: "Target board enum." },
          { name: "sram_used_bytes", type: "u64", passing: "read", descZh: "当前已占用的 SRAM 字节数。", descEn: "Used SRAM bytes." },
          { name: "flash_used_bytes", type: "u64", passing: "read", descZh: "当前已占用的 Flash 字节数。", descEn: "Used Flash bytes." },
        ],
        returns: {
          type: "tinyblood.logger.MemorySnapshot",
          descZh: "已填充 sram_total_bytes 和 flash_total_bytes 的内存快照。",
          descEn: "MemorySnapshot pre-filled with the board's sram_total_bytes and flash_total_bytes.",
        },
        example: `let snap = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(512, 4096)`,
      },
    ],
  },
  {
    id: "monitor-uploader-service",
    namespace: "tinyblood.monitor",
    name: "Uploader & SerialPort",
    kind: "service",
    sourceFile: "monitor/serial.blood",
    declaration: `pub service Uploader {
    fn upload(
        firmware: str,
        board: BoardTarget,
        port: str,
        mode: UploadMode,
        revision: u64,
    ) -> UploadReceipt fails { MonitorError };
}

pub service SerialPort {
    fn read_line() -> Option<str> fails { MonitorError };
    fn write_line(data: str) -> () fails { MonitorError };
}`,
    summaryZh:
      "TinyBlood 的核心硬件边界服务接口（Blood service）。上层固件与 MonitorSession 仅依赖这两个抽象，可通过 provide { ... } 自由替换真实串口/烧录工具链层或单元测试模拟层。",
    summaryEn:
      "Core hardware boundary services. Firmware and MonitorSession depend only on these abstractions, enabling seamless swapping between real flashing/serial backends and deterministic test layers via provide.",
    methods: [
      {
        id: "service-uploader-upload",
        name: "Uploader.upload",
        signature: `fn upload(
    firmware: str,
    board: BoardTarget,
    port: str,
    mode: UploadMode,
    revision: u64,
) -> UploadReceipt fails { MonitorError }`,
        summaryZh: "将指定固件以热重载或热重启模式烧录到目标串口设备，并返回包含耗时与资源占用的上传回执。",
        summaryEn: "Flashes the target firmware in HotReload or HotRestart mode and returns an UploadReceipt.",
        params: [
          { name: "firmware", type: "str", passing: "read", descZh: "固件名称或镜像路径。", descEn: "Firmware identifier or image path." },
          { name: "board", type: "BoardTarget", passing: "read", descZh: "目标开发板类型，用于决定烧录协议与参数。", descEn: "Target board profile guiding flasher selection." },
          { name: "port", type: "str", passing: "read", descZh: "串口设备路径。", descEn: "Target serial port path." },
          { name: "mode", type: "UploadMode", passing: "read", descZh: ".HotReload（增量）或 .HotRestart（全量重置）。", descEn: ".HotReload (incremental) or .HotRestart (full upload & reset)." },
          { name: "revision", type: "u64", passing: "read", descZh: "本次请求烧录的目标修订号（session.revision + 1）。", descEn: "Next firmware revision number requested by MonitorSession." },
        ],
        returns: {
          type: "UploadReceipt",
          descZh: "烧录回执：mode、revision、duration_ms、sram_used_bytes、flash_used_bytes、preserved_state。",
          descEn: "UploadReceipt containing mode, revision, duration_ms, memory usage, and preserved_state.",
        },
        fails: [
          { name: "MonitorError.UploadRejected", descZh: "工具链或引导程序拒绝写入镜像。", descEn: "Bootloader or toolchain rejected the upload." },
          { name: "MonitorError.PortUnavailable", descZh: "串口不存在、未插入或被其他进程占用。", descEn: "Serial port missing, unplugged, or busy." },
          { name: "MonitorError.ProtocolError", descZh: "握手或校验帧协议异常。", descEn: "Wire protocol or framing mismatch." },
        ],
      },
      {
        id: "service-serial-read-write",
        name: "SerialPort.read_line · write_line",
        signature: `fn read_line() -> Option<str> fails { MonitorError }
fn write_line(data: str) -> () fails { MonitorError }`,
        summaryZh: "按行读取设备串口输出或向设备写入一行指令。",
        summaryEn: "Reads a line from the device serial stream or writes a command line to the device.",
        params: [
          { name: "data", type: "str", passing: "read", descZh: "仅 write_line 使用：需要发送到设备的命令文本。", descEn: "write_line only: text line to transmit over serial." },
        ],
        returns: {
          type: "Option<str> / ()",
          descZh: "read_line 在收到数据时返回 .Some(line)，流结束时返回 .None；write_line 成功时返回 ()。",
          descEn: "read_line returns .Some(line) or .None at EOF; write_line returns () on success.",
        },
        fails: [
          { name: "MonitorError", descZh: "串口断开或读写超时失败时抛出。", descEn: "Raised on port disconnect or serial I/O failure." },
        ],
      },
    ],
  },
  {
    id: "monitor-builtin-layers",
    namespace: "tinyblood.monitor",
    name: "SimUploader & FailingUploader",
    kind: "layer",
    sourceFile: "monitor/serial.blood",
    declaration: `pub layer SimUploader: Uploader
pub layer FailingUploader: Uploader`,
    summaryZh:
      "内置的两个确定性 Uploader 实现层，用于无硬件本地开发、在线演示以及自动化单元测试中的正常/异常路径覆盖。",
    summaryEn:
      "Two built-in deterministic Uploader layers for hardware-free local development and automated success/failure path testing.",
    fields: [
      {
        name: "SimUploader",
        type: "layer: Uploader",
        visibility: "pub",
        descZh: "始终成功返回 UploadReceipt。HotReload 耗时 85ms 且 preserved_state = true；HotRestart 耗时 420ms 且 preserved_state = false，内存基线按板卡容量比例确定性计算。",
        descEn: "Always succeeds deterministically: HotReload (85ms, preserved_state = true) and HotRestart (420ms, preserved_state = false) scaled from board specs.",
      },
      {
        name: "FailingUploader",
        type: "layer: Uploader",
        visibility: "pub",
        descZh: "始终返回 fail MonitorError.PortUnavailable { port }，专门用于验证串口拔出或上传异常时的容错与事件记录。",
        descEn: "Always fails with MonitorError.PortUnavailable { port } to test upload error handling and UploadFailed event emission.",
      },
    ],
    example: `provide { std.sys.Host, tinyblood.monitor.SimUploader } { ... }`,
  },
  {
    id: "monitor-parse-key",
    namespace: "tinyblood.monitor",
    name: "parse_key",
    kind: "fn",
    sourceFile: "monitor/session.blood",
    declaration: "pub fn parse_key(raw: str) -> MonitorKey",
    summaryZh:
      "将用户输入的原始字符串（自动 trim）映射为强类型 MonitorKey 枚举。注意 r（热重载）与 R（热重启）区分大小写，其余快捷键不区分大小写。",
    summaryEn:
      "Parses trimmed terminal input into a strongly typed MonitorKey. Note that r (HotReload) and R (HotRestart) are case-sensitive, while all other keys accept either case.",
    params: [
      { name: "raw", type: "str", passing: "read", descZh: "终端读取的原始按键文本。", descEn: "Raw user input string." },
    ],
    returns: {
      type: "MonitorKey",
      descZh: "\"r\" -> .HotReload；\"R\" -> .HotRestart；t/T -> .ShowHardwareTable；m/M -> .ShowMemory；l/L -> .ToggleLocale；c/C -> .ClearScreen；h/H/? -> .ShowHelp；q/Q -> .Quit；其余返回 .Unknown { raw }。",
      descEn: "\"r\" -> .HotReload, \"R\" -> .HotRestart, t/T -> .ShowHardwareTable, m/M -> .ShowMemory, l/L -> .ToggleLocale, c/C -> .ClearScreen, h/H/? -> .ShowHelp, q/Q -> .Quit, else .Unknown { raw }.",
    },
    example: `let key = tinyblood.monitor.parse_key("R")`,
  },
  {
    id: "monitor-events-and-types",
    namespace: "tinyblood.monitor",
    name: "MonitorEvent · MonitorKey · MonitorStep · StagedImage · UploadMode · UploadReceipt · MonitorError",
    kind: "enum",
    sourceFile: "monitor/session.blood · monitor/serial.blood",
    derives: ["Eq", "Show"],
    declaration: `pub enum MonitorEvent {
    SessionStarted { firmware: str, board: BoardTarget, port: str, baud: u32 },
    SerialLineLogged { seq: u64, line: u32, sram_used_bytes: u64, flash_used_bytes: u64 },
    PinTelemetryUpdated { pin_label: str, voltage_mv: u32, pid: u32 },
    FaultDetected { kind: tinyblood.logger.FaultKind, file: str, line: u32 },
    UploadBlockedOverflow { mode: UploadMode, revision: u64, used_bytes: u64, limit_bytes: u64 },
    UploadTriggered { mode: UploadMode, revision: u64 },
    UploadSucceeded { receipt: UploadReceipt },
    UploadFailed { mode: UploadMode, revision: u64, reason: str },
    HardwareTableViewed,
    LocaleSwitched { locale: tinyblood.i18n.Locale },
    MemorySummaryViewed,
    ScreenCleared,
    HelpViewed,
    SessionStopped,
}`,
    summaryZh:
      "监视器子系统的完整事件模型、上传回执、错误类型与交互步骤结果，支持完整状态回放与细粒度测试断言。",
    summaryEn:
      "Complete event-sourcing taxonomy, upload receipts, error enum, and interactive step models enabling deterministic replay and test assertions.",
    variants: [
      { name: "SessionStarted", payload: "{ firmware, board, port, baud }", descZh: "MonitorSession.new() 创建会话时自动发射。", descEn: "Emitted automatically by MonitorSession.new()." },
      { name: "SerialLineLogged", payload: "{ seq, line, sram_used_bytes, flash_used_bytes }", descZh: "ingest_line() 每次记录日志时发射。", descEn: "Emitted on every ingest_line() call." },
      { name: "PinTelemetryUpdated", payload: "{ pin_label, voltage_mv, pid }", descZh: "record_pin_telemetry() 更新引脚表时发射。", descEn: "Emitted whenever pin telemetry is recorded." },
      { name: "FaultDetected", payload: "{ kind, file, line }", descZh: "检测到引脚过压或烧录前 Flash/SRAM 溢出时发射。", descEn: "Emitted on over-voltage or staged Flash/SRAM overflow." },
      { name: "UploadBlockedOverflow", payload: "{ mode, revision, used_bytes, limit_bytes }", descZh: "trigger_upload() 因容量超限自动拦截烧录时发射。", descEn: "Emitted when trigger_upload() blocks an oversized firmware." },
      { name: "UploadTriggered / UploadSucceeded / UploadFailed", payload: "mode / receipt / reason", descZh: "完整追踪每次热重载或热重启的触发与最终结果。", descEn: "Tracks every hot reload or hot restart attempt and outcome." },
      { name: "HardwareTableViewed .. SessionStopped", payload: "— / { locale }", descZh: "记录用户查看硬件表、切换语言、查看内存报告、清屏、帮助与退出。", descEn: "Records hardware table view, locale switch, memory summary, clear, help, and quit." },
    ],
    fields: [
      { name: "MonitorStep", type: "struct", visibility: "pub", descZh: "字段：output (str)、should_exit (bool)、event_count (u64)。", descEn: "Fields: output (str), should_exit (bool), event_count (u64)." },
      { name: "StagedImage", type: "struct", visibility: "pub", descZh: "字段：sram_bytes (u64)、flash_bytes (u64)、file (str)、line (u32)、source_code (str)。", descEn: "Fields: sram_bytes (u64), flash_bytes (u64), file (str), line (u32), source_code (str)." },
      { name: "UploadReceipt", type: "struct (@derive(Copy))", visibility: "pub", descZh: "字段：mode (UploadMode)、revision (u64)、duration_ms (u64)、sram_used_bytes (u64)、flash_used_bytes (u64)、preserved_state (bool)。", descEn: "Fields: mode, revision, duration_ms, sram_used_bytes, flash_used_bytes, preserved_state." },
      { name: "MonitorError", type: "enum", visibility: "pub", descZh: "变体：.UploadRejected { reason }、.PortUnavailable { port }、.ProtocolError { detail }。", descEn: "Variants: .UploadRejected { reason }, .PortUnavailable { port }, .ProtocolError { detail }." },
    ],
  },
];
