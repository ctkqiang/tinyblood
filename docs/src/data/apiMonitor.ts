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
      "TinyBlood 的核心事件溯源串口监视器状态机。它把目标开发板硬件规格、逐行内存日志器、硬件工程师引脚遥测表、烧录前容量守卫以及热重载/热重启调度整合为单一可测试会话对象。",
    summaryEn:
      "Core event-sourced serial monitor state machine unifying target board limits, per-line memory profiling, hardware engineer pin tables, pre-flash capacity guards, and hot reload/restart dispatch.",
    remarksZh:
      "标准生命周期顺序为：MonitorSession.new() -> stage_image() -> record_pin_telemetry() / ingest_line() -> trigger_upload() 或 handle_input()。所有状态变更都会按时间顺序追加为不可变 MonitorEvent 存入 events，方便回放、审计与零硬件回归测试。",
    remarksEn:
      "Standard lifecycle: MonitorSession.new() -> stage_image() -> record_pin_telemetry() / ingest_line() -> trigger_upload() or handle_input(). Every mutation appends an immutable MonitorEvent to events for deterministic replay and test assertions.",
    pitfallZh:
      "如果不先调用 stage_image() 就直接执行 trigger_upload()，烧录前容量守卫将处于未配置状态（staged == .None）并放行上传。涉及真实设备烧录前请务必登记 SRAM/Flash 体积。",
    pitfallEn:
      "Calling trigger_upload() without first calling stage_image() leaves session.staged as .None, bypassing pre-flash overflow checks. Always stage your build footprint before uploading to real hardware.",
    fields: [
      { name: "firmware", type: "str", visibility: "pub", descZh: "当前固件工程标识，会自动附加到每条日志的 [firmware file:line] 和错误诊断定位中。", descEn: "Firmware identifier attached to every log entry and fault diagnostic location." },
      { name: "board", type: "BoardTarget", visibility: "pub", descZh: "目标微控制器枚举，决定所有 SRAM/Flash 容量上限、IO 逻辑耐压与默认波特率。", descEn: "Target microcontroller enum providing SRAM, Flash, logic voltage, and baud limits." },
      { name: "port", type: "str", visibility: "pub", descZh: "设备串口路径（macOS 如 \"/dev/cu.usbmodem101\"，Linux 如 \"/dev/ttyUSB0\"，Windows 如 \"COM3\"）。", descEn: "Serial port path (e.g. \"/dev/cu.usbmodem101\", \"/dev/ttyUSB0\", \"COM3\")." },
      { name: "baud", type: "u32", visibility: "pub", unit: "bps", descZh: "串口通信波特率，初始化时从 board.spec().default_baud 自动填充（默认 115200）。", descEn: "Active baud rate initialized from board.spec().default_baud (115200)." },
      { name: "revision", type: "u64", visibility: "pub", unit: ">= 1", descZh: "固件修订号。初始为 1；每次 Uploader.upload() 成功后更新为收据返回的新版本号；拦截或失败时保持不变。", descEn: "Firmware revision counter starting at 1; advances only after a successful upload receipt." },
      { name: "logger", type: "tinyblood.logger.FirmwareLogger", visibility: "pub", descZh: "内嵌逐行内存日志器，默认中文输出（.Zh）与 80% SRAM 告警阈值，可直接调用 set_threshold() 调整。", descEn: "Embedded per-line logger (Locale.Zh default, 80% SRAM threshold); customizable via logger.set_threshold()." },
      { name: "pin_rows", type: "Vec<tinyblood.logger.HardwarePinRow>", visibility: "pub", descZh: "硬件实时遥测行集合。record_pin_telemetry() 按 pin_label 匹配并原地更新，避免重复行。", descEn: "Latest pin telemetry rows, upserted in place by pin_label." },
      { name: "staged", type: "Option<StagedImage>", visibility: "pub", descZh: "由 stage_image() 写入的待烧录镜像元数据，供 check_staged_budget() 与 trigger_upload() 校验。", descEn: "Optional staged firmware footprint verified before every upload." },
      { name: "events", type: "Vec<MonitorEvent>", visibility: "pub", descZh: "只追加的事件溯源审计流，构造时即包含第 1 条 SessionStarted 事件。", descEn: "Append-only event-sourcing log initialized with SessionStarted." },
      { name: "running", type: "bool", visibility: "pub", descZh: "交互主循环控制标志；初始为 true，handle_input(\"q\") 后置为 false。", descEn: "Interactive loop active flag; initialized to true and cleared when Quit is handled." },
    ],
    example: `pub fn run_motor_session() -> str {
    provide { std.sys.Clock.Fixed, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "motor-ctrl",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )
        session.stage_image(41264, 312400, "motor.blood", 27, "pwm.write(GPIO2, 75)")
        let _ = session.record_pin_telemetry(
            "GPIO2", "PIO0/SM0", 101, "PWM", 3280, 18, "DUTY 75%", 128,
            "motor.blood", 27, "pwm.write(GPIO2, 75)",
        )
        let log_line = session.ingest_line(.Info, "motor.blood", 27, 41264, 312400, "PWM DUTY 75%")
        let reload_step = session.handle_input("r")
        "\${session.hardware_table()}\\n\${log_line}\\n\${reload_step.output}"
    }
}`,
    seeAlso: [
      { id: "monitor-board-target", label: "BoardTarget" },
      { id: "monitor-uploader", label: "Uploader" },
      { id: "monitor-event", label: "MonitorEvent" },
      { id: "logger-firmware-logger", label: "FirmwareLogger" },
    ],
    methods: [
      {
        id: "session-new",
        name: "MonitorSession.new",
        shortDescZh: "创建会话并初始化默认波特率、日志器与 SessionStarted 事件",
        shortDescEn: "Creates a session initialized with board baud, default logger, and SessionStarted",
        signature: `pub fn MonitorSession.new(
    firmware: str,
    board: BoardTarget,
    port: str,
) -> MonitorSession`,
        summaryZh: "构造一个新的串口监视器会话，绑定目标开发板的硬件规格与默认波特率。",
        summaryEn: "Constructs a new MonitorSession bound to the target board's hardware specifications and default baud rate.",
        behaviorZh: "调用 board.spec() 读取 default_baud，创建默认中文 FirmwareLogger（高内存阈值 80%），将 revision 设为 1、running 设为 true、staged 设为 .None，并立即向 events 推入 MonitorEvent.SessionStarted。",
        behaviorEn: "Reads default_baud from board.spec(), initializes FirmwareLogger.default() (.Zh, 80% SRAM threshold), sets revision = 1, running = true, staged = .None, and pushes MonitorEvent.SessionStarted.",
        params: [
          { name: "firmware", type: "str", passing: "read", constraint: "non-empty label", descZh: "固件工程名或目标镜像名，会原样克隆到会话和日志中。", descEn: "Firmware or binary identifier cloned into the session and every log line." },
          { name: "board", type: "BoardTarget", passing: "read", constraint: "20 built-in boards", descZh: "目标开发板枚举，决定 SRAM/Flash/耐压校验基线。", descEn: "Target microcontroller enum defining SRAM, Flash, and logic voltage limits." },
          { name: "port", type: "str", passing: "read", constraint: "OS serial path", descZh: "设备串口路径字符串。", descEn: "Operating system serial port path." },
        ],
        returns: {
          type: "MonitorSession",
          descZh: "可直接使用的活跃会话实例，session.events.len() == 1，session.revision == 1。",
          descEn: "Active MonitorSession instance with session.events.len() == 1 and session.revision == 1.",
        },
        example: `pub fn create_wifi_session() -> tinyblood.monitor.MonitorSession {
    let session = tinyblood.monitor.MonitorSession.new(
        "wifi-scanner",
        .Esp8266,
        "/dev/cu.usbserial-1410",
    )
    assert session.baud == 115200
    assert session.revision == 1
    assert session.running
    session
}`,
        seeAlso: [
          { id: "monitor-board-target", label: "BoardTarget" },
          { id: "monitor-event", label: "MonitorEvent" },
        ],
      },
      {
        id: "session-locale",
        name: "MonitorSession.locale",
        shortDescZh: "获取当前会话生效的输出语言（.Zh 或 .En）",
        shortDescEn: "Returns the active output locale (.Zh or .En)",
        signature: `pub fn MonitorSession.locale(
    session: MonitorSession,
) -> tinyblood.i18n.Locale`,
        summaryZh: "便捷读取 session.logger.locale，避免外部代码直接穿透内部字段。常用于配合 tinyblood.i18n.text() 渲染与监视器同步的自定义提示符。",
        summaryEn: "Convenience accessor returning session.logger.locale so callers can localize custom prompts consistently with the active monitor language.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "只读会话借用。", descEn: "Read-only session reference." },
        ],
        returns: {
          type: "tinyblood.i18n.Locale",
          descZh: "当前生效语言：默认 .Zh，按快捷键 l 切换后变为 .En。",
          descEn: "Active locale (.Zh by default, flips to .En after toggling).",
        },
        example: `pub fn session_prompt() -> str {
    let session = tinyblood.monitor.MonitorSession.new("node", .Esp32C3, "/dev/cu.usbmodem101")
    tinyblood.i18n.text(session.locale(), .PromptLabel)
}`,
        exampleOutputZh: `命令 [r/R/t/m/l/c/h/q] > `,
        exampleOutputEn: `cmd [r/R/t/m/l/c/h/q] > `,
        seeAlso: [
          { id: "i18n-locale", label: "Locale" },
          { id: "i18n-text", label: "tinyblood.i18n.text" },
        ],
      },
      {
        id: "session-stage-image",
        name: "MonitorSession.stage_image",
        shortDescZh: "登记待烧录固件体积与源码行号，激活烧录前容量防护",
        shortDescEn: "Stages firmware SRAM/Flash footprint and source line for pre-flash overflow checks",
        signature: `pub fn MonitorSession.stage_image(
    mut session: MonitorSession,
    sram_bytes: u64,
    flash_bytes: u64,
    file: str,
    line: u32,
    source_code: str,
)`,
        summaryZh: "将即将编译或烧录的固件 SRAM/Flash 体积以及对应源码行写入 session.staged。每次调用都会覆盖之前暂存的镜像记录。",
        summaryEn: "Stores the next firmware build's SRAM and Flash footprint plus exact source context in session.staged, replacing any previous staged image.",
        behaviorZh: "仅更新 session.staged = .Some(StagedImage { ... })，不会立即触发烧录或报错；实际校验在调用 check_staged_budget() 或 trigger_upload() 时执行。",
        behaviorEn: "Updates session.staged in place without triggering an upload or error; actual validation runs during check_staged_budget() or trigger_upload().",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "sram_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "待烧录固件预计或实测占用的 SRAM 字节数。", descEn: "Staged firmware SRAM footprint in bytes." },
          { name: "flash_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "待烧录固件镜像的 Flash 字节数（如 20971520 = 20 MB）。", descEn: "Staged firmware Flash binary size in bytes (e.g. 20971520 for 20 MB)." },
          { name: "file", type: "str", passing: "read", constraint: "relative path", descZh: "引入该大体积资产或内存分配的源文件名。", descEn: "Source filename associated with the staged footprint." },
          { name: "line", type: "u32", passing: "read", constraint: "1-based line", descZh: "源文件中的精确行号。", descEn: "Exact 1-based line number in file." },
          { name: "source_code", type: "str", passing: "read", constraint: "single line", descZh: "溢出时在 ^^^^ 指向符上方显示的源码行文本。", descEn: "Source code snippet printed above the caret underline on overflow." },
        ],
        returns: {
          type: "()",
          descZh: "无返回值；原地更新 session.staged。",
          descEn: "Unit; mutates session.staged in place.",
        },
        example: `pub fn verify_oversized_stage() -> bool {
    let session = tinyblood.monitor.MonitorSession.new("vision", .Esp32, "/dev/cu.usbserial-0")
    session.stage_image(
        98304,
        20971520,
        "weights.blood",
        42,
        "const MODEL: [u8; 20971520] = load_blob()",
    )
    session.check_staged_budget().is_some()
}`,
        seeAlso: [
          { id: "monitor-staged-image", label: "StagedImage" },
          { id: "logger-check-memory-budget", label: "check_memory_budget" },
        ],
      },
      {
        id: "session-record-pin-telemetry",
        name: "MonitorSession.record_pin_telemetry",
        shortDescZh: "上报或更新物理引脚实时电气参数，超压时立即返回源码行诊断",
        shortDescEn: "Upserts live pin electrical telemetry and returns a source-line diagnostic on over-voltage",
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
        summaryZh: "记录硬件工程师关注的单个物理引脚实时状态（PIO/外设、PID、工作模式、毫伏电压、毫安电流、信号状态与驱动内存），并自动对照目标开发板逻辑耐压执行过压保护检测。",
        summaryEn: "Records a physical pin's live electrical and peripheral telemetry for the hardware table and immediately validates voltage_mv against the target board's logic tolerance.",
        behaviorZh: "1) 遍历 session.pin_rows：若已存在相同 pin_label 则原地替换，否则追加新行；2) 发射 MonitorEvent.PinTelemetryUpdated；3) 调用 check_pin_voltage()：若 voltage_mv > board.spec().logic_voltage_mv，额外发射 MonitorEvent.FaultDetected { kind: .OverVoltage, ... } 并返回格式化诊断文本。",
        behaviorEn: "1) Replaces an existing row with matching pin_label or pushes a new row; 2) Appends PinTelemetryUpdated; 3) If voltage_mv exceeds board.spec().logic_voltage_mv, appends FaultDetected(.OverVoltage) and returns the localized diagnostic.",
        pitfallZh: "voltage_mv 单位是毫伏（mV）而非伏特，例如 3.30V 应传 3300、4.95V 应传 4950；若误传 3 或 5 将被视为 0.003V / 0.005V 而不会触发过压告警。",
        pitfallEn: "voltage_mv is in millivolts (mV), not volts: pass 3300 for 3.30V and 4950 for 4.95V. Passing 5 would be interpreted as 0.005V and will not trigger over-voltage alerts.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "pin_label", type: "str", passing: "read", constraint: "upsert key", descZh: "物理引脚名称（如 \"GPIO2\"、\"A0\"、\"D13\"），重复调用同引脚名会覆盖旧状态。", descEn: "Physical pin identifier acting as upsert key (e.g. \"GPIO2\", \"A0\")." },
          { name: "pio_channel", type: "str", passing: "read", constraint: "peripheral tag", descZh: "关联的 PIO 状态机或片上外设通道（如 \"PIO0/SM0\"、\"ADC1/CH5\"、\"UART0_TX\"）。", descEn: "PIO state machine or hardware peripheral channel (e.g. \"PIO0/SM0\", \"ADC1/CH5\")." },
          { name: "pid", type: "u32", passing: "read", constraint: "task ID", descZh: "驱动该引脚的固件任务或控制器编号。", descEn: "Firmware task or controller process ID owning this pin." },
          { name: "mode", type: "str", passing: "read", constraint: "PWM / ADC / UART", descZh: "引脚当前电气模式标签。", descEn: "Pin operating mode label (e.g. \"PWM\", \"ADC\", \"UART\", \"OUTPUT\")." },
          { name: "voltage_mv", type: "u32", passing: "read", constraint: "millivolts (mV)", descZh: "引脚实测电压（毫伏），例如 3280 表示 3.28V。", descEn: "Measured pin voltage in millivolts (e.g. 3280 = 3.28V)." },
          { name: "current_ma", type: "u32", passing: "read", constraint: "milliamperes (mA)", descZh: "引脚实测或估算电流（毫安）。", descEn: "Measured or estimated pin current in milliamperes." },
          { name: "signal_state", type: "str", passing: "read", constraint: "short status", descZh: "实时信号读数或占空比摘要（如 \"DUTY 75%\"、\"RAW 2048\"、\"SPIKE\"）。", descEn: "Concise live signal summary (e.g. \"DUTY 75%\", \"RAW 2048\", \"SPIKE\")." },
          { name: "sram_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "该引脚对应外设驱动或 DMA 缓冲占用的 SRAM 字节数。", descEn: "SRAM bytes allocated by the pin's driver or buffer." },
          { name: "file", type: "str", passing: "read", constraint: "source path", descZh: "操作该引脚的源文件名。", descEn: "Source filename driving or reading this pin." },
          { name: "line", type: "u32", passing: "read", constraint: "1-based line", descZh: "操作该引脚的精确行号。", descEn: "Exact 1-based line number in file." },
          { name: "source_code", type: "str", passing: "read", constraint: "single line", descZh: "触发过压诊断时展示的源码行。", descEn: "Source code line shown if over-voltage is detected." },
        ],
        returns: {
          type: "Option<str>",
          descZh: "电压处于安全范围时返回 .None；超过 board.spec().logic_voltage_mv 时返回 .Some(多行本地化诊断文本)。",
          descEn: "Returns .None when within board logic limits, or .Some(localized_diagnostic) on over-voltage.",
        },
        example: `pub fn detect_over_voltage() -> Option<str> {
    let session = tinyblood.monitor.MonitorSession.new(
        "motor-ctrl",
        .Esp32,
        "/dev/cu.usbserial-0",
    )
    session.record_pin_telemetry(
        "GPIO5",
        "ADC1/CH5",
        202,
        "ADC",
        4950,
        22,
        "SPIKE",
        64,
        "power.blood",
        88,
        "adc.read_raw(GPIO5)",
    )
}`,
        exampleOutputZh: `!!! 硬件告警：引脚电压超过芯片耐压上限
出错源码定位: motor-ctrl -> power.blood:88
  88 | adc.read_raw(GPIO5)
     | ^^^^^^^^^^^^^^^^^^^
实际占用 / 设备上限: 4.95V / 3.30V | 超出容量: +1.65V
警告：引脚电压超过芯片逻辑耐压上限，可能永久损坏 MCU 引脚，请立即检查接线与电平转换`,
        exampleOutputEn: `!!! HARDWARE ALERT: Pin voltage exceeds board logic tolerance
Exact Fault Location: motor-ctrl -> power.blood:88
  88 | adc.read_raw(GPIO5)
     | ^^^^^^^^^^^^^^^^^^^
Required / Device Limit: 4.95V / 3.30V | Overflow Excess: +1.65V
WARNING: Pin voltage exceeds the MCU logic limit and may permanently damage hardware; inspect wiring and level shifters`,
        seeAlso: [
          { id: "logger-hardware-pin-row", label: "HardwarePinRow" },
          { id: "logger-check-pin-voltage", label: "check_pin_voltage" },
          { id: "logger-render-hardware-table", label: "render_hardware_table" },
        ],
      },
      {
        id: "session-check-staged-budget",
        name: "MonitorSession.check_staged_budget",
        shortDescZh: "对照当前板卡上限校验已暂存镜像的 Flash 与 SRAM 体积",
        shortDescEn: "Validates staged image Flash and SRAM sizes against the target board",
        signature: `pub fn MonitorSession.check_staged_budget(
    mut session: MonitorSession,
) -> Option<tinyblood.logger.LineDiagnostic>`,
        summaryZh: "在不触发上传的情况下主动检验 session.staged 是否超出目标板 Flash 或 SRAM 容量上限，适合在 CI 门禁或自定义构建步骤中提前拦截。",
        summaryEn: "Proactively validates session.staged against board Flash and SRAM limits without triggering an upload—ideal for CI gates or pre-build checks.",
        behaviorZh: "当 session.staged 为 .None 时直接返回 .None；否则委托给 tinyblood.logger.check_memory_budget()（优先检查 Flash 溢出，再检查 SRAM 溢出）。不会修改 session.events。",
        behaviorEn: "Returns .None if session.staged is .None; otherwise delegates to check_memory_budget() (Flash checked before SRAM). Does not mutate session.events.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "待检查的会话实例。", descEn: "Monitor session holding optional staged image." },
        ],
        returns: {
          type: "Option<tinyblood.logger.LineDiagnostic>",
          descZh: "合规或未暂存返回 .None；超限时返回包含 FaultKind、实际占用、硬件上限与超出字节数的 .Some(LineDiagnostic)。",
          descEn: "Returns .None when safe or unstaged, or .Some(LineDiagnostic) detailing exact overflow bytes.",
        },
        example: `pub fn check_uno_sram_budget() -> str {
    let session = tinyblood.monitor.MonitorSession.new("uno-app", .ArduinoUno, "/dev/cu.usbmodem1")
    session.stage_image(4096, 16384, "app.blood", 12, "static BUF: [u8; 4096]")
    match session.check_staged_budget() {
        .Some(diag) => tinyblood.logger.format_line_diagnostic(session.locale(), diag),
        .None => "budget ok",
    }
}`,
        seeAlso: [
          { id: "logger-check-memory-budget", label: "check_memory_budget" },
          { id: "logger-line-diagnostic", label: "LineDiagnostic" },
        ],
      },
      {
        id: "session-ingest-line",
        name: "MonitorSession.ingest_line",
        shortDescZh: "写入一条带时间戳与逐行内存增量的结构化固件日志",
        shortDescEn: "Records a timestamped log line with per-line SRAM/Flash percentage and byte delta",
        signature: `pub fn MonitorSession.ingest_line(
    mut session: MonitorSession,
    level: tinyblood.logger.LogLevel,
    file: str,
    line: u32,
    sram_used_bytes: u64,
    flash_used_bytes: u64,
    message: str,
) -> str needs { std.sys.Clock }`,
        summaryZh: "摄取来自设备或本地模拟固件的一条运行日志，自动读取系统时钟生成毫秒时间戳，计算相对上一条日志的 SRAM/Flash 字节变化，并返回按当前语言格式化的日志行。",
        summaryEn: "Ingests one firmware log line, timestamps it via std.sys.Clock, computes SRAM/Flash deltas against the previous entry, appends SerialLineLogged, and returns the localized formatted string.",
        behaviorZh: "通过 std.sys.Clock.now() / 1000000 取得毫秒时间戳；调用 session.board.make_memory() 生成 MemorySnapshot；写入 session.logger 并向 session.events 推入 MonitorEvent.SerialLineLogged。",
        behaviorEn: "Reads std.sys.Clock.now() / 1000000 for milliseconds, constructs MemorySnapshot via board.make_memory(), records into session.logger, and appends MonitorEvent.SerialLineLogged.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "level", type: "tinyblood.logger.LogLevel", passing: "read", constraint: ".Trace .. .Fatal", descZh: "日志严重级别。", descEn: "Log severity level." },
          { name: "file", type: "str", passing: "read", constraint: "source path", descZh: "输出该日志的源文件名。", descEn: "Source filename emitting this log." },
          { name: "line", type: "u32", passing: "read", constraint: "1-based line", descZh: "源文件中的行号，用于后续热点行（heaviest_line）定位。", descEn: "Line number in file, used for heaviest-line hotspot tracking." },
          { name: "sram_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "执行到该行时固件已占用的 SRAM 字节数。", descEn: "Firmware SRAM consumption in bytes at this line." },
          { name: "flash_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "当前固件镜像占用的 Flash 字节数。", descEn: "Firmware Flash footprint in bytes." },
          { name: "message", type: "str", passing: "read", descZh: "日志正文消息。", descEn: "Human-readable log message." },
        ],
        returns: {
          type: "str",
          descZh: "单行格式化日志，含序列号、时间戳、等级、源码定位、SRAM/Flash 占比与正负字节增量，超阈值时附带 [高内存告警] / [HIGH-MEM]。",
          descEn: "Single formatted log line with sequence, timestamp, level, source location, SRAM/Flash percentages, signed deltas, and optional [HIGH-MEM] tag.",
        },
        needs: [
          { name: "std.sys.Clock", descZh: "获取当前纳秒时钟并换算为毫秒时间戳。在真实环境中由 provide { std.sys.Host } 提供。", descEn: "Provides nanosecond clock converted to milliseconds; supplied by provide { std.sys.Host }." },
        ],
        example: `pub fn log_wifi_boot() -> str {
    provide { std.sys.Clock.Fixed } {
        let session = tinyblood.monitor.MonitorSession.new("wifi-scan", .Esp8266, "/dev/cu.usbserial-0")
        let l1 = session.ingest_line(.Info, "wifi.blood", 18, 28672, 327680, "radio init")
        let l2 = session.ingest_line(.Debug, "wifi.blood", 24, 29056, 327680, "scan ap #1")
        "\${l1}\\n\${l2}"
    }
}`,
        exampleOutputZh: `[#1 0ms][INFO][wifi-scan wifi.blood:18][内存 28672/81920B (35%) +28672B | 闪存 327680/4194304B (7%) +327680B] radio init
[#2 0ms][DEBUG][wifi-scan wifi.blood:24][内存 29056/81920B (35%) +384B | 闪存 327680/4194304B (7%) +0B] scan ap #1`,
        exampleOutputEn: `[#1 0ms][INFO][wifi-scan wifi.blood:18][RAM 28672/81920B (35%) +28672B | FLASH 327680/4194304B (7%) +327680B] radio init
[#2 0ms][DEBUG][wifi-scan wifi.blood:24][RAM 29056/81920B (35%) +384B | FLASH 327680/4194304B (7%) +0B] scan ap #1`,
        seeAlso: [
          { id: "logger-firmware-logger", label: "FirmwareLogger" },
          { id: "logger-log-level", label: "LogLevel" },
        ],
      },
      {
        id: "session-trigger-upload",
        name: "MonitorSession.trigger_upload",
        shortDescZh: "执行烧录前容量守卫并触发热重载或热重启",
        shortDescEn: "Runs pre-flash capacity checks and executes HotReload or HotRestart via Uploader",
        signature: `pub fn MonitorSession.trigger_upload(
    mut session: MonitorSession,
    mode: UploadMode,
) -> str needs { Uploader, std.sys.Clock }`,
        summaryZh: "按指定模式执行安全受控的固件烧录：先验证 staged 镜像容量，通过后调用注入的 Uploader 服务，并根据上传回执自动更新版本号与日志状态。",
        summaryEn: "Performs a guarded firmware upload: validates staged capacity first, calls Uploader.upload() when safe, and updates revision and log state from the returned receipt.",
        behaviorZh: "分支 1（溢出拦截）：发射 FaultDetected + UploadBlockedOverflow，revision 不变，不调用 Uploader。分支 2（成功）：发射 UploadTriggered + UploadSucceeded，更新 session.revision；若 receipt.preserved_state 为 false（热重启），自动调用 session.logger.clear() 并写入一条新版本完成日志。分支 3（失败）：捕获 MonitorError，发射 UploadFailed 并返回错误提示而不崩溃。",
        behaviorEn: "Branch 1 (overflow): emits FaultDetected + UploadBlockedOverflow, keeps revision unchanged, never calls Uploader. Branch 2 (ok): updates revision, clears logger if preserved_state is false, appends receipt log. Branch 3 (err): catches MonitorError into UploadFailed without panicking.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "mode", type: "UploadMode", passing: "read", constraint: ".HotReload | .HotRestart", descZh: ".HotReload 保留历史日志增量同步；.HotRestart 全量烧录并清空旧日志上下文。", descEn: ".HotReload syncs incrementally keeping logs; .HotRestart performs full upload and resets logs." },
        ],
        returns: {
          type: "str",
          descZh: "多行本地化执行结果：包含开始提示与成功回执日志，或溢出诊断，或端口失败说明。",
          descEn: "Multi-line localized result showing overflow diagnostic, upload receipt log line, or failure reason.",
        },
        needs: [
          { name: "Uploader", descZh: "通过 provide 注入的实际烧录层或 SimUploader / FailingUploader。", descEn: "Hardware flasher layer, SimUploader, or FailingUploader injected via provide." },
          { name: "std.sys.Clock", descZh: "用于给上传完成回执日志打时间戳。", descEn: "Timestamps the post-upload receipt log line." },
        ],
        example: `pub fn perform_hot_reload() -> str {
    provide { std.sys.Clock.Fixed, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("motor", .Esp32C3, "/dev/cu.usbmodem101")
        let out = session.trigger_upload(.HotReload)
        assert session.revision == 2
        out
    }
}`,
        exampleOutputZh: `正在执行热重载，同步固件更新到设备...
[#1 0ms][INFO][motor uploader.blood:1][内存 51232/409600B (12%) +51232B | 闪存 419558/4194304B (10%) +419558B] 热重载完成 (#2, 85ms)`,
        exampleOutputEn: `Performing hot reload to device...
[#1 0ms][INFO][motor uploader.blood:1][RAM 51232/409600B (12%) +51232B | FLASH 419558/4194304B (10%) +419558B] Hot reload completed (#2, 85ms)`,
        seeAlso: [
          { id: "monitor-uploader", label: "Uploader" },
          { id: "monitor-upload-mode", label: "UploadMode" },
          { id: "monitor-upload-receipt", label: "UploadReceipt" },
        ],
      },
      {
        id: "session-handle-input",
        name: "MonitorSession.handle_input",
        shortDescZh: "解析并派发单条交互式监视器指令（r/R/t/m/l/c/h/q）",
        shortDescEn: "Parses and dispatches one interactive monitor command (r/R/t/m/l/c/h/q)",
        signature: `pub fn MonitorSession.handle_input(
    mut session: MonitorSession,
    raw: str,
) -> MonitorStep needs { Uploader, std.sys.Clock }`,
        summaryZh: "交互式终端主循环的单一调度入口：自动调用 parse_key() 解析输入，执行对应命令并返回包含输出文本、退出标记与累计事件数的 MonitorStep。",
        summaryEn: "Single dispatch entry point for interactive monitor loops: parses raw input via parse_key(), executes the action, and returns MonitorStep.",
        behaviorZh: "按键行为：r -> HotReload；R -> HotRestart；t/T -> 渲染硬件表并记录 HardwareTableViewed；m/M -> 渲染内存报告并记录 MemorySummaryViewed；l/L -> 翻转语言并重新输出横幅；c/C -> 清空日志；h/H/? -> 输出帮助；q/Q -> 将 session.running 置为 false 并返回 should_exit = true。",
        behaviorEn: "Key dispatch: r -> HotReload; R -> HotRestart; t/T -> hardware table; m/M -> memory report; l/L -> toggle locale + banner; c/C -> clear logs; h/H/? -> help; q/Q -> sets running = false and should_exit = true.",
        params: [
          { name: "session", type: "MonitorSession", passing: "mut", descZh: "可变会话实例。", descEn: "Mutable monitor session." },
          { name: "raw", type: "str", passing: "read", constraint: "trimmed automatically", descZh: "从标准输入或串口读取的原始命令文本（可包含首尾空格或换行）。", descEn: "Raw command string read from stdin or serial (trimmed automatically)." },
        ],
        returns: {
          type: "MonitorStep",
          descZh: "包含本次要打印的 output、循环终止标志 should_exit 以及当前 session.events.len()。",
          descEn: "MonitorStep containing output text to print, should_exit boolean, and cumulative event_count.",
        },
        needs: [
          { name: "Uploader", descZh: "当命令解析为 r 或 R 时供内部 trigger_upload() 使用。", descEn: "Required when input resolves to HotReload (r) or HotRestart (R)." },
          { name: "std.sys.Clock", descZh: "用于上传完成后的回执日志时间戳。", descEn: "Used for post-upload receipt log timestamps." },
        ],
        example: `pub fn run_command_sequence() -> u64 {
    provide { std.sys.Clock.Fixed, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("node", .Esp32C3, "/dev/cu.usbmodem101")
        let _ = session.handle_input("r")
        let _ = session.handle_input("l")
        let quit_step = session.handle_input("q")
        assert quit_step.should_exit
        assert !session.running
        quit_step.event_count
    }
}`,
        seeAlso: [
          { id: "monitor-parse-key", label: "parse_key" },
          { id: "monitor-step", label: "MonitorStep" },
          { id: "monitor-key", label: "MonitorKey" },
        ],
      },
      {
        id: "session-banner",
        name: "MonitorSession.banner",
        shortDescZh: "渲染包含板卡参数、端口、波特率、版本号与快捷键的启动横幅",
        shortDescEn: "Renders the startup banner with board specs, port, baud, revision, and shortcuts",
        signature: `pub fn MonitorSession.banner(
    session: MonitorSession,
) -> str`,
        summaryZh: "生成多行本地化启动横幅，展示当前语言标签（[zh] / [en]）、开发板名称、架构、标称逻辑电压、Flash 总量、串口路径、波特率、当前修订号与完整快捷键清单。",
        summaryEn: "Formats the multi-line localized banner displaying language tag, board name, arch, logic voltage, Flash capacity, port, baud, revision, and full shortcut help.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "只读会话借用。", descEn: "Read-only session reference." },
        ],
        returns: {
          type: "str",
          descZh: "可直接写入标准输出的完整横幅字符串。",
          descEn: "Complete multi-line banner ready for Stdio.write_out().",
        },
        example: `pub fn render_startup_banner() -> str {
    let session = tinyblood.monitor.MonitorSession.new("node", .Esp32C3, "/dev/cu.usbmodem101")
    session.banner()
}`,
        exampleOutputZh: `============================================================
TinyBlood 串口监视器、硬件表视图与实时热更新工具链 [zh]
开发板: ESP32-C3 (riscv32, 3.30V, 4.00 MB Flash) | 串口: /dev/cu.usbmodem101 | 波特率: 115200 | 固件版本: #1
------------------------------------------------------------
  r  按 r 进行热重载（增量同步固件代码到设备）
  R  按 R (Shift+R) 进行热重启（全量重编并重新烧录设备）
============================================================`,
        exampleOutputEn: `============================================================
TinyBlood Serial Monitor, Hardware Table & Live Hot-Reload Toolchain [en]
Board: ESP32-C3 (riscv32, 3.30V, 4.00 MB Flash) | Port: /dev/cu.usbmodem101 | Baud: 115200 | Revision: #1
------------------------------------------------------------
  r  Press r for Hot Reload (incremental firmware sync to device)
  R  Press R (Shift+R) for Hot Restart (full rebuild & re-upload)
============================================================`,
      },
      {
        id: "session-help-text",
        name: "MonitorSession.help_text",
        shortDescZh: "渲染 8 条交互式监视器快捷键帮助说明",
        shortDescEn: "Renders the 8-line interactive shortcut help reference",
        signature: `pub fn MonitorSession.help_text(
    session: MonitorSession,
) -> str`,
        summaryZh: "按当前会话语言返回 r、R、t、m、l、c、h、q 全部 8 个快捷键的对齐帮助文本。",
        summaryEn: "Returns the aligned 8-line help list for r, R, t, m, l, c, h, and q in the active locale.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "只读会话借用。", descEn: "Read-only session reference." },
        ],
        returns: {
          type: "str",
          descZh: "8 行快捷键提示文本。",
          descEn: "8-line localized shortcut legend.",
        },
        example: `pub fn render_shortcut_help() -> str {
    let session = tinyblood.monitor.MonitorSession.new("node", .Esp32C3, "/dev/cu.usbmodem101")
    session.help_text()
}`,
      },
      {
        id: "session-hardware-table",
        name: "MonitorSession.hardware_table",
        shortDescZh: "渲染面向硬件工程师的 10 列引脚实时遥测表",
        shortDescEn: "Renders the 10-column hardware engineer pin telemetry table",
        signature: `pub fn MonitorSession.hardware_table(
    session: MonitorSession,
) -> str`,
        summaryZh: "将 session.pin_rows 中全部物理引脚的实时状态按当前语言与板卡耐压基准渲染为对齐 ASCII 表格。",
        summaryEn: "Renders all rows in session.pin_rows into a CJK-width-aligned 10-column ASCII table against the board's nominal logic voltage.",
        params: [
          { name: "session", type: "MonitorSession", passing: "read", descZh: "只读会话借用。", descEn: "Read-only session reference." },
        ],
        returns: {
          type: "str",
          descZh: "含表头与全部引脚行的表格字符串；若尚未调用 record_pin_telemetry()，返回仅含标题与表头的空表。",
          descEn: "Aligned multi-line table string (header-only if no pins have been recorded yet).",
        },
        example: `pub fn render_pwm_table() -> str {
    let session = tinyblood.monitor.MonitorSession.new("motor", .Esp32C3, "/dev/cu.usbmodem101")
    let _ = session.record_pin_telemetry(
        "GPIO2", "PIO0/SM0", 101, "PWM", 3280, 18, "DUTY 75%", 128,
        "motor.blood", 27, "pwm.write(GPIO2, 75)",
    )
    session.hardware_table()
}`,
        exampleOutputZh: `=== 硬件实时遥测表视图 [ESP32-C3 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置           | 状态
|----------|-------------|--------|----------|----------|----------|------------|----------|--------------------|----------
| GPIO2    | PIO0/SM0    | 101    | PWM      | 3.28V    | 18mA     | DUTY 75%   | 128B     | motor.blood:27     | 正常`,
        exampleOutputEn: `=== Hardware Live Telemetry Table View [ESP32-C3 @ 3.30V] ===
| PIN      | PIO/PERIPH  | PID    | MODE     | VOLTAGE  | CURRENT  | SIGNAL     | RAM      | SOURCE             | STATUS
|----------|-------------|--------|----------|----------|----------|------------|----------|--------------------|----------
| GPIO2    | PIO0/SM0    | 101    | PWM      | 3.28V    | 18mA     | DUTY 75%   | 128B     | motor.blood:27     | OK`,
        seeAlso: [{ id: "logger-render-hardware-table", label: "render_hardware_table" }],
      },
    ],
  },
  {
    id: "monitor-board-target",
    namespace: "tinyblood.monitor",
    name: "BoardTarget",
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
}`,
    summaryZh:
      "内置 20 款主流嵌入式开发板枚举，涵盖 Arduino、ESP、Raspberry Pi Pico、STM32、Adafruit Feather、Teensy 4.1 与 ATtiny85。每个变体都绑定了精确的硬件基线，避免手写容易出错的内存与电压常量。",
    summaryEn:
      "Built-in enum covering 20 microcontrollers across Arduino, ESP, Raspberry Pi Pico, STM32, Adafruit Feather, Teensy 4.1, and ATtiny85. Each variant carries authoritative SRAM, Flash, voltage, and current limits.",
    variants: [
      { name: "Arduino (7)", payload: ".ArduinoUno .. .ArduinoMkrWifi1010", descZh: "Uno (2KB/31.5KB 5V)、Mega 2560 (8KB/248KB 5V)、Nano (2KB/30KB 5V)、Leonardo (2.5KB/28KB 5V)、Due (96KB/512KB 3.3V)、Uno R4 (32KB/256KB 5V)、MKR WiFi 1010 (32KB/256KB 3.3V)。", descEn: "Uno, Mega 2560, Nano, Leonardo, Due, Uno R4, and MKR WiFi 1010." },
      { name: "ESP (5)", payload: ".Esp32 | .Esp32C3 | .Esp32S3 | .Esp32C6 | .Esp8266", descZh: "ESP32 (520KB/4MB)、ESP32-C3 (400KB/4MB riscv32)、ESP32-S3 (512KB/8MB)、ESP32-C6 (512KB/4MB riscv32)、ESP8266 (80KB/4MB)，全系 3.30V。", descEn: "ESP32, ESP32-C3, ESP32-S3, ESP32-C6, and ESP8266 (all 3.30V logic)." },
      { name: "Raspberry Pi (2)", payload: ".RaspberryPiPico | .RaspberryPiPicoW", descZh: "RP2040 thumbv6m，264KB SRAM / 2MB Flash / 3.30V / 12mA。", descEn: "RP2040 thumbv6m boards with 264 KB SRAM, 2 MB Flash, 3.30V logic." },
      { name: "STM32 (2)", payload: ".Stm32F103 | .Stm32F411", descZh: "Blue Pill (20KB/64KB thumbv7m) 与 Black Pill (128KB/512KB thumbv7em)，3.30V / 20mA。", descEn: "STM32F103 Blue Pill and STM32F411 Black Pill (3.30V / 20 mA)." },
      { name: "Adafruit / Teensy / AVR (4)", payload: ".AdafruitFeather | .AdafruitFeatherNrf52840 | .Teensy41 | .Attiny85", descZh: "Feather M4 (192KB/512KB)、Feather nRF52840 (256KB/1MB)、Teensy 4.1 (1MB/8MB 4mA)、ATtiny85 (512B/8KB 5.00V)。", descEn: "Adafruit Feather M4, Feather nRF52840, Teensy 4.1 (1 MB SRAM), and ATtiny85 (512 B SRAM)." },
    ],
    seeAlso: [
      { id: "monitor-board-spec", label: "BoardSpec" },
      { id: "logger-memory-snapshot", label: "MemorySnapshot" },
    ],
    methods: [
      {
        id: "board-spec",
        name: "BoardTarget.spec",
        shortDescZh: "查询指定开发板的精确硬件规格参数 (BoardSpec)",
        shortDescEn: "Returns the exact BoardSpec hardware profile for a BoardTarget",
        signature: `pub fn BoardTarget.spec(
    board: BoardTarget,
) -> BoardSpec`,
        summaryZh: "纯查询方法，返回目标板的显示名称、架构、SRAM/Flash 字节上限、逻辑耐压（mV）、单脚电流上限（mA）与默认波特率。",
        summaryEn: "Pure lookup returning display name, CPU arch, SRAM/Flash byte caps, logic voltage (mV), max pin current (mA), and default baud.",
        params: [
          { name: "board", type: "BoardTarget", passing: "read", descZh: "待查询的开发板枚举值。", descEn: "BoardTarget variant to inspect." },
        ],
        returns: {
          type: "BoardSpec",
          descZh: "与 monitor/board.blood 完全一致的硬件参数结构体。",
          descEn: "Authoritative BoardSpec struct matching monitor/board.blood.",
        },
        example: `pub fn check_teensy_spec() -> tinyblood.monitor.BoardSpec {
    let spec = tinyblood.monitor.BoardTarget.Teensy41.spec()
    assert spec.sram_bytes == 1048576
    assert spec.logic_voltage_mv == 3300
    assert spec.max_current_ma == 4
    spec
}`,
      },
      {
        id: "board-make-memory",
        name: "BoardTarget.make_memory",
        shortDescZh: "按目标板容量自动装配 MemorySnapshot",
        shortDescEn: "Constructs a MemorySnapshot pre-populated with the board's exact SRAM and Flash totals",
        signature: `pub fn BoardTarget.make_memory(
    board: BoardTarget,
    sram_used_bytes: u64,
    flash_used_bytes: u64,
) -> tinyblood.logger.MemorySnapshot`,
        summaryZh: "推荐的 MemorySnapshot 构造方式：自动填入板卡的总 SRAM 和总 Flash，避免手动抄写容量数字导致百分比失真。",
        summaryEn: "Recommended factory for MemorySnapshot: automatically populates sram_total_bytes and flash_total_bytes from board.spec().",
        params: [
          { name: "board", type: "BoardTarget", passing: "read", descZh: "提供总容量基准的目标开发板。", descEn: "Target board providing total capacity limits." },
          { name: "sram_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "已使用的 SRAM 字节数。", descEn: "Consumed SRAM in bytes." },
          { name: "flash_used_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "已使用的 Flash 字节数。", descEn: "Consumed Flash in bytes." },
        ],
        returns: {
          type: "tinyblood.logger.MemorySnapshot",
          descZh: "包含已用值与板卡精确上限的 MemorySnapshot。",
          descEn: "MemorySnapshot with used counts paired against exact board totals.",
        },
        example: `pub fn sample_uno_memory() -> tinyblood.logger.MemorySnapshot {
    let snap = tinyblood.monitor.BoardTarget.ArduinoUno.make_memory(1700, 4224)
    assert snap.sram_total_bytes == 2048
    assert snap.sram_percent() == 83
    assert snap.is_sram_high(80)
    snap
}`,
      },
    ],
  },
  {
    id: "monitor-board-spec",
    namespace: "tinyblood.monitor",
    name: "BoardSpec",
    kind: "struct",
    sourceFile: "monitor/board.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct BoardSpec {
    pub name: str,
    pub arch: str,
    pub sram_bytes: u64,
    pub flash_bytes: u64,
    pub logic_voltage_mv: u32,
    pub max_current_ma: u32,
    pub default_baud: u32,
}`,
    summaryZh: "描述单款微控制器物理资源与电气上限的值结构体，由 BoardTarget.spec() 返回。",
    summaryEn: "Value struct capturing a single microcontroller's memory, electrical, and serial baselines returned by BoardTarget.spec().",
    fields: [
      { name: "name", type: "str", visibility: "pub", descZh: "开发板标准名称（如 \"ESP8266\"、\"STM32F411 (Black Pill)\"）。", descEn: "Standard display name of the board." },
      { name: "arch", type: "str", visibility: "pub", descZh: "目标 CPU 架构（avr / riscv32 / xtensa32 / thumbv6m / thumbv7m / thumbv7em）。", descEn: "Target CPU architecture tag." },
      { name: "sram_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "可用 SRAM 上限（如 ATtiny85 = 512，ESP32 = 532480，Teensy 4.1 = 1048576）。", descEn: "Total available SRAM in bytes." },
      { name: "flash_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "可用 Flash 上限（如 Arduino Uno = 32256，ESP32-S3 = 8388608）。", descEn: "Total program Flash in bytes." },
      { name: "logic_voltage_mv", type: "u32", visibility: "pub", unit: "mV (3300 | 5000)", descZh: "引脚逻辑耐压上限，超过该值会触发 FaultKind.OverVoltage 诊断。", descEn: "GPIO logic voltage limit in mV; readings above this trigger OverVoltage." },
      { name: "max_current_ma", type: "u32", visibility: "pub", unit: "mA", descZh: "单个 GPIO 最大推荐驱动电流（如 Teensy 4.1 为 4 mA，Uno/ESP32 为 40 mA）。", descEn: "Maximum recommended per-pin current rating in mA." },
      { name: "default_baud", type: "u32", visibility: "pub", unit: "bps", descZh: "默认串口波特率（115200）。", descEn: "Default serial baud rate (115200)." },
    ],
    example: `pub fn format_board_headline() -> str {
    let spec = tinyblood.monitor.BoardTarget.Esp32C6.spec()
    "\${spec.name} [\${spec.arch}] \${tinyblood.logger.format_size_human(spec.flash_bytes)}"
}`,
    exampleOutputZh: `ESP32-C6 [riscv32] 4.00 MB`,
    exampleOutputEn: `ESP32-C6 [riscv32] 4.00 MB`,
    seeAlso: [{ id: "monitor-board-target", label: "BoardTarget" }],
  },
  {
    id: "monitor-uploader",
    namespace: "tinyblood.monitor",
    name: "Uploader",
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
}`,
    summaryZh:
      "固件烧录边界服务抽象（Blood service）。MonitorSession 不直接绑定特定芯片或命令行工具，而是通过 provide 注入任何实现 Uploader 的 layer（例如内置 SimUploader、自定义 esptool/avrdude 桥接层）。",
    summaryEn:
      "Hardware flashing boundary service. MonitorSession never hardcodes a vendor flasher; callers inject any Uploader layer (SimUploader, FailingUploader, or a real esptool/avrdude bridge) via provide.",
    example: `pub layer BenchUploader: tinyblood.monitor.Uploader {
    fn upload(
        _firmware: str,
        board: tinyblood.monitor.BoardTarget,
        port: str,
        mode: tinyblood.monitor.UploadMode,
        revision: u64,
    ) -> tinyblood.monitor.UploadReceipt fails { tinyblood.monitor.MonitorError } {
        if port.is_empty() {
            fail tinyblood.monitor.MonitorError.PortUnavailable { port: port.clone() }
        }
        let spec = board.spec()
        let preserved = match mode {
            .HotReload => true,
            .HotRestart => false,
        }
        tinyblood.monitor.UploadReceipt {
            mode,
            revision,
            duration_ms: 140,
            sram_used_bytes: spec.sram_bytes / 6,
            flash_used_bytes: spec.flash_bytes / 8,
            preserved_state: preserved,
        }
    }
}`,
    seeAlso: [
      { id: "monitor-sim-uploader", label: "SimUploader" },
      { id: "monitor-failing-uploader", label: "FailingUploader" },
      { id: "monitor-upload-receipt", label: "UploadReceipt" },
      { id: "monitor-error", label: "MonitorError" },
    ],
    methods: [
      {
        id: "uploader-upload",
        name: "Uploader.upload",
        shortDescZh: "按指定模式烧录固件到目标串口并返回上传回执",
        shortDescEn: "Uploads firmware to a target board/port and returns an UploadReceipt",
        signature: `fn upload(
    firmware: str,
    board: BoardTarget,
    port: str,
    mode: UploadMode,
    revision: u64,
) -> UploadReceipt fails { MonitorError }`,
        summaryZh: "由 Uploader 实现层提供的核心方法，在 MonitorSession.trigger_upload() 容量守卫放行后被调用。",
        summaryEn: "Core flashing operation invoked by MonitorSession.trigger_upload() after pre-flash budget checks pass.",
        params: [
          { name: "firmware", type: "str", passing: "read", descZh: "要烧录的固件标识或产物名。", descEn: "Firmware identifier or artifact label." },
          { name: "board", type: "BoardTarget", passing: "read", descZh: "目标开发板，供后端选择芯片烧录协议（如 esptool / avrdude / UF2）。", descEn: "Target board selecting the flashing protocol (esptool, avrdude, UF2, etc.)." },
          { name: "port", type: "str", passing: "read", descZh: "物理串口路径。", descEn: "Target serial port path." },
          { name: "mode", type: "UploadMode", passing: "read", constraint: ".HotReload | .HotRestart", descZh: "增量热重载或全量热重启模式。", descEn: "Incremental HotReload or full HotRestart mode." },
          { name: "revision", type: "u64", passing: "read", constraint: "session.revision + 1", descZh: "本次预期写入的新修订号。", descEn: "Expected next revision number requested by MonitorSession." },
        ],
        returns: {
          type: "UploadReceipt",
          descZh: "烧录完成回执。注意：当 preserved_state 为 false 时，MonitorSession 会自动清空旧日志缓冲区。",
          descEn: "UploadReceipt; when preserved_state is false, MonitorSession clears previous log entries.",
        },
        fails: [
          { name: "MonitorError.UploadRejected", descZh: "校验失败或设备 Bootloader 拒绝写入。", descEn: "Bootloader or toolchain rejected the firmware image." },
          { name: "MonitorError.PortUnavailable", descZh: "目标串口不存在、未连接或正被其他程序占用。", descEn: "Serial port missing, disconnected, or locked by another process." },
          { name: "MonitorError.ProtocolError", descZh: "串口握手同步或二进制帧校验错误。", descEn: "Wire sync or frame checksum error." },
        ],
        example: `pub fn call_uploader_directly() -> u64 {
    provide { tinyblood.monitor.SimUploader } {
        let res = try tinyblood.monitor.Uploader.upload(
            "sensor-fw",
            .Esp32C3,
            "/dev/cu.usbmodem101",
            .HotReload,
            2,
        )
        match res {
            .Ok(receipt) => receipt.revision,
            .Err(_) => 0,
        }
    }
}`,
      },
    ],
  },
  {
    id: "monitor-serial-port",
    namespace: "tinyblood.monitor",
    name: "SerialPort",
    kind: "service",
    sourceFile: "monitor/serial.blood",
    declaration: `pub service SerialPort {
    fn read_line() -> Option<str> fails { MonitorError };
    fn write_line(data: str) -> () fails { MonitorError };
}`,
    summaryZh:
      "双向行式串口 I/O 服务抽象（Blood service），用于解耦 POSIX termios / Win32 COM 底层驱动与上层固件监控逻辑，让串口通信协议可在单元测试中完全确定性模拟。",
    summaryEn:
      "Bidirectional line-oriented serial I/O service decoupling OS serial drivers (POSIX termios / Win32 COM) from higher-level monitor loops for deterministic testing.",
    example: `pub layer LoopbackSerial: tinyblood.monitor.SerialPort {
    fn read_line() -> Option<str> fails { tinyblood.monitor.MonitorError } {
        .Some("READY 115200")
    }

    fn write_line(data: str) -> () fails { tinyblood.monitor.MonitorError } {
        if data.is_empty() {
            fail tinyblood.monitor.MonitorError.ProtocolError { detail: "empty frame" }
        }
    }
}`,
    seeAlso: [{ id: "monitor-error", label: "MonitorError" }],
    methods: [
      {
        id: "serial-read-line",
        name: "SerialPort.read_line",
        shortDescZh: "从设备串口读取一行文本数据",
        shortDescEn: "Reads the next line of text from the serial stream",
        signature: `fn read_line() -> Option<str> fails { MonitorError }`,
        summaryZh: "阻塞或轮询读取下一条以换行结束的串口输出；对端关闭或到达流末尾时返回 .None。",
        summaryEn: "Reads the next line emitted by the device; returns .None on clean stream EOF.",
        params: [],
        returns: {
          type: "Option<str>",
          descZh: "收到一行输出返回 .Some(line)；流正常结束返回 .None。",
          descEn: "Returns .Some(line) when data arrives, or .None on EOF.",
        },
        fails: [
          { name: "MonitorError.PortUnavailable", descZh: "设备意外拔出或串口句柄失效。", descEn: "Device unplugged or port handle lost." },
          { name: "MonitorError.ProtocolError", descZh: "串口接收数据损坏或解码失败。", descEn: "Corrupted serial frame or decode failure." },
        ],
        example: `pub fn poll_serial_line() -> str needs { tinyblood.monitor.SerialPort } {
    match try tinyblood.monitor.SerialPort.read_line() {
        .Ok(.Some(line)) => line,
        .Ok(.None) => "eof",
        .Err(_) => "io error",
    }
}`,
      },
      {
        id: "serial-write-line",
        name: "SerialPort.write_line",
        shortDescZh: "向设备串口发送一行控制指令",
        shortDescEn: "Writes a command line to the device over serial",
        signature: `fn write_line(data: str) -> () fails { MonitorError }`,
        summaryZh: "将单行文本命令写入串口发送缓冲区，用于向运行中的固件下发调试指令或 AT 命令。",
        summaryEn: "Transmits a single command string to the connected device over serial.",
        params: [
          { name: "data", type: "str", passing: "read", descZh: "待发送的命令文本。", descEn: "Command text to send to the device." },
        ],
        returns: {
          type: "()",
          descZh: "写入成功返回 ()。",
          descEn: "Returns () when written successfully.",
        },
        fails: [
          { name: "MonitorError", descZh: "串口不可用或协议写入失败时抛出。", descEn: "Raised if the port disconnects or rejects the write." },
        ],
        example: `pub fn send_at_query() -> bool needs { tinyblood.monitor.SerialPort } {
    match try tinyblood.monitor.SerialPort.write_line("AT+GMR") {
        .Ok(_) => true,
        .Err(_) => false,
    }
}`,
      },
    ],
  },
  {
    id: "monitor-sim-uploader",
    namespace: "tinyblood.monitor",
    name: "SimUploader",
    kind: "layer",
    sourceFile: "monitor/serial.blood",
    declaration: "pub layer SimUploader: Uploader",
    summaryZh:
      "内置的确定性模拟烧录层，无需连接物理开发板即可完整运行交互演示与自动化测试。",
    summaryEn:
      "Built-in deterministic simulated Uploader layer enabling hardware-free demos and automated test suites.",
    remarksZh:
      "计算公式完全确定：base_sram = board.sram_bytes / 8，base_flash = board.flash_bytes / 10。HotReload 返回 duration_ms = 85、preserved_state = true、sram = base_sram + revision * 16、flash = base_flash + revision * 64；HotRestart 返回 duration_ms = 420、preserved_state = false、sram = base_sram、flash = base_flash + revision * 128。",
    remarksEn:
      "Deterministic formulas: base_sram = sram_bytes / 8, base_flash = flash_bytes / 10. HotReload returns 85ms, preserved_state = true, sram + rev*16, flash + rev*64; HotRestart returns 420ms, preserved_state = false, base_sram, flash + rev*128.",
    example: `pub fn test_simulated_reload() -> u64 {
    provide { std.sys.Clock.Fixed, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("demo", .Esp32C3, "/dev/cu.sim")
        let step = session.handle_input("r")
        assert !step.should_exit
        assert session.revision == 2
        session.revision
    }
}`,
    seeAlso: [
      { id: "monitor-uploader", label: "Uploader" },
      { id: "monitor-failing-uploader", label: "FailingUploader" },
    ],
  },
  {
    id: "monitor-failing-uploader",
    namespace: "tinyblood.monitor",
    name: "FailingUploader",
    kind: "layer",
    sourceFile: "monitor/serial.blood",
    declaration: "pub layer FailingUploader: Uploader",
    summaryZh:
      "内置的故障注入烧录层：每次调用都会稳定抛出 MonitorError.PortUnavailable { port }，专门用于在 test/ 中验证串口断开时的容错逻辑与 UploadFailed 事件。",
    summaryEn:
      "Built-in fault-injection Uploader layer that always fails with MonitorError.PortUnavailable { port } so unit tests can assert graceful error recovery and UploadFailed events.",
    example: `pub fn test_missing_port_recovery() -> str {
    provide { std.sys.Clock.Fixed, tinyblood.monitor.FailingUploader } {
        let session = tinyblood.monitor.MonitorSession.new("relay", .ArduinoUno, "/dev/cu.missing")
        let out = session.trigger_upload(.HotReload)
        assert out.contains("port unavailable: /dev/cu.missing")
        assert session.revision == 1
        out
    }
}`,
    seeAlso: [
      { id: "monitor-sim-uploader", label: "SimUploader" },
      { id: "monitor-error", label: "MonitorError" },
    ],
  },
  {
    id: "monitor-parse-key",
    namespace: "tinyblood.monitor",
    name: "parse_key",
    kind: "fn",
    sourceFile: "monitor/session.blood",
    declaration: "pub fn parse_key(raw: str) -> MonitorKey",
    summaryZh: "将终端读取的原始字符串（自动 trim() 去除空白和换行）映射为强类型 MonitorKey 枚举。",
    summaryEn: "Maps trimmed terminal input to a strongly typed MonitorKey enum variant.",
    pitfallZh: "为了防止误触全量重烧，小写 \"r\"（HotReload）与大写 \"R\"（HotRestart）严格区分大小写；其余快捷键（t/m/l/c/h/q）均不区分大小写。",
    pitfallEn: "Lowercase \"r\" (HotReload) and uppercase \"R\" (HotRestart) are strictly case-sensitive to prevent accidental full reflashes; all other keys (t/m/l/c/h/q) are case-insensitive.",
    params: [
      { name: "raw", type: "str", passing: "read", constraint: "trimmed automatically", descZh: "用户输入的原始按键字符串。", descEn: "Raw command text from terminal input." },
    ],
    returns: {
      type: "MonitorKey",
      descZh: "\"r\" -> .HotReload；\"R\" -> .HotRestart；t/T -> .ShowHardwareTable；m/M -> .ShowMemory；l/L -> .ToggleLocale；c/C -> .ClearScreen；h/H/? -> .ShowHelp；q/Q -> .Quit；其余返回 .Unknown { raw }。",
      descEn: "\"r\" -> .HotReload, \"R\" -> .HotRestart, t/T -> .ShowHardwareTable, m/M -> .ShowMemory, l/L -> .ToggleLocale, c/C -> .ClearScreen, h/H/? -> .ShowHelp, q/Q -> .Quit, otherwise .Unknown { raw }.",
    },
    example: `pub fn verify_key_parsing() {
    assert tinyblood.monitor.parse_key("r\\n") == tinyblood.monitor.MonitorKey.HotReload
    assert tinyblood.monitor.parse_key(" R ") == tinyblood.monitor.MonitorKey.HotRestart
    assert tinyblood.monitor.parse_key("?") == tinyblood.monitor.MonitorKey.ShowHelp
}`,
    seeAlso: [
      { id: "monitor-key", label: "MonitorKey" },
      { id: "monitor-session", label: "MonitorSession.handle_input" },
    ],
  },
  {
    id: "monitor-key",
    namespace: "tinyblood.monitor",
    name: "MonitorKey",
    kind: "enum",
    sourceFile: "monitor/session.blood",
    derives: ["Eq", "Show"],
    declaration: `pub enum MonitorKey {
    HotReload,
    HotRestart,
    ShowHardwareTable,
    ShowMemory,
    ToggleLocale,
    ClearScreen,
    ShowHelp,
    Quit,
    Unknown { raw: str },
}`,
    summaryZh: "表示解析后的交互式串口监视器命令枚举，由 parse_key() 生成并由 MonitorSession.handle_input() 消费。",
    summaryEn: "Parsed interactive monitor command enum produced by parse_key() and dispatched by MonitorSession.handle_input().",
    variants: [
      { name: ".HotReload", descZh: "输入 \"r\"：触发增量热重载。", descEn: "Key \"r\": triggers incremental hot reload." },
      { name: ".HotRestart", descZh: "输入 \"R\"：触发全量热重启。", descEn: "Key \"R\": triggers full hot restart." },
      { name: ".ShowHardwareTable", descZh: "输入 \"t\" / \"T\"：显示硬件工程师实时表格。", descEn: "Key \"t\" / \"T\": displays hardware pin table." },
      { name: ".ShowMemory", descZh: "输入 \"m\" / \"M\"：输出固件内存汇总报告。", descEn: "Key \"m\" / \"M\": displays firmware memory summary." },
      { name: ".ToggleLocale", descZh: "输入 \"l\" / \"L\"：在中英文之间切换。", descEn: "Key \"l\" / \"L\": toggles between Chinese and English." },
      { name: ".ClearScreen", descZh: "输入 \"c\" / \"C\"：清空日志缓冲区。", descEn: "Key \"c\" / \"C\": clears log entries." },
      { name: ".ShowHelp", descZh: "输入 \"h\" / \"H\" / \"?\"：打印快捷键帮助。", descEn: "Key \"h\" / \"H\" / \"?\": prints shortcut help." },
      { name: ".Quit", descZh: "输入 \"q\" / \"Q\"：停止监视器循环。", descEn: "Key \"q\" / \"Q\": stops the monitor loop." },
      { name: ".Unknown", payload: "{ raw: str }", descZh: "未识别输入，保留去空白后的原始文本。", descEn: "Unrecognized input carrying the trimmed raw string." },
    ],
    seeAlso: [{ id: "monitor-parse-key", label: "parse_key" }],
  },
  {
    id: "monitor-event",
    namespace: "tinyblood.monitor",
    name: "MonitorEvent",
    kind: "enum",
    sourceFile: "monitor/session.blood",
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
    summaryZh: "TinyBlood 事件溯源架构的 14 种不可变领域事件，按发生顺序追加到 MonitorSession.events，用于审计日志、回放调试与精确测试断言。",
    summaryEn: "All 14 immutable domain events appended in chronological order to MonitorSession.events for audit trails, replay, and deterministic assertions.",
    variants: [
      { name: ".SessionStarted", payload: "{ firmware, board, port, baud }", descZh: "由 MonitorSession.new() 自动发射。", descEn: "Emitted automatically by MonitorSession.new()." },
      { name: ".SerialLineLogged", payload: "{ seq, line, sram_used_bytes, flash_used_bytes }", descZh: "由 ingest_line() 每次摄取日志时发射。", descEn: "Emitted by ingest_line() on each logged line." },
      { name: ".PinTelemetryUpdated", payload: "{ pin_label, voltage_mv, pid }", descZh: "由 record_pin_telemetry() 更新引脚时发射。", descEn: "Emitted by record_pin_telemetry() on every pin update." },
      { name: ".FaultDetected", payload: "{ kind, file, line }", descZh: "引脚过压或烧录前 Flash/SRAM 溢出时发射。", descEn: "Emitted on pin over-voltage or pre-flash Flash/SRAM overflow." },
      { name: ".UploadBlockedOverflow", payload: "{ mode, revision, used_bytes, limit_bytes }", descZh: "trigger_upload() 拦截超限镜像时发射。", descEn: "Emitted when trigger_upload() blocks an oversized image." },
      { name: ".UploadTriggered", payload: "{ mode, revision }", descZh: "容量校验通过、准备调用 Uploader.upload() 前发射。", descEn: "Emitted right before invoking Uploader.upload()." },
      { name: ".UploadSucceeded", payload: "{ receipt: UploadReceipt }", descZh: "Uploader.upload() 成功返回回执时发射。", descEn: "Emitted after a successful UploadReceipt." },
      { name: ".UploadFailed", payload: "{ mode, revision, reason }", descZh: "Uploader.upload() 返回 MonitorError 时发射。", descEn: "Emitted when Uploader.upload() fails with MonitorError." },
      { name: ".HardwareTableViewed", descZh: "handle_input(\"t\") 查看硬件表时发射。", descEn: "Emitted on handle_input(\"t\")." },
      { name: ".LocaleSwitched", payload: "{ locale }", descZh: "handle_input(\"l\") 切换双语时发射。", descEn: "Emitted on handle_input(\"l\")." },
      { name: ".MemorySummaryViewed", descZh: "handle_input(\"m\") 查看内存汇总时发射。", descEn: "Emitted on handle_input(\"m\")." },
      { name: ".ScreenCleared", descZh: "handle_input(\"c\") 清空日志时发射。", descEn: "Emitted on handle_input(\"c\")." },
      { name: ".HelpViewed", descZh: "handle_input(\"h\") 查看帮助时发射。", descEn: "Emitted on handle_input(\"h\")." },
      { name: ".SessionStopped", descZh: "handle_input(\"q\") 停止会话时发射。", descEn: "Emitted on handle_input(\"q\")." },
    ],
    example: `pub fn count_fault_events(session: tinyblood.monitor.MonitorSession) -> u64 {
    let count: u64 = 0
    for ev in session.events {
        if ev is .FaultDetected { kind: _, file: _, line: _ } {
            count = count + 1
        }
    }
    count
}`,
    seeAlso: [{ id: "monitor-session", label: "MonitorSession" }],
  },
  {
    id: "monitor-step",
    namespace: "tinyblood.monitor",
    name: "MonitorStep",
    kind: "struct",
    sourceFile: "monitor/session.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct MonitorStep {
    pub output: str,
    pub should_exit: bool,
    pub event_count: u64,
}`,
    summaryZh: "MonitorSession.handle_input() 的单步执行返回值，封装终端待打印文本、退出控制标记与累计事件计数。",
    summaryEn: "Single-step return value of MonitorSession.handle_input() carrying terminal output, loop exit flag, and cumulative event count.",
    fields: [
      { name: "output", type: "str", visibility: "pub", descZh: "本次按键产生的本地化输出文本。", descEn: "Localized text output produced by this command." },
      { name: "should_exit", type: "bool", visibility: "pub", descZh: "仅在执行 Quit (q/Q) 时为 true，调用方据此跳出输入循环。", descEn: "true only after Quit (q/Q); callers break out of the loop when true." },
      { name: "event_count", type: "u64", visibility: "pub", descZh: "执行完本步后 session.events.len() 的快照值。", descEn: "Total session.events.len() after completing this step." },
    ],
    seeAlso: [{ id: "monitor-session", label: "MonitorSession.handle_input" }],
  },
  {
    id: "monitor-staged-image",
    namespace: "tinyblood.monitor",
    name: "StagedImage",
    kind: "struct",
    sourceFile: "monitor/session.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct StagedImage {
    pub sram_bytes: u64,
    pub flash_bytes: u64,
    pub file: str,
    pub line: u32,
    pub source_code: str,
}`,
    summaryZh: "保存待烧录固件镜像体积及对应源码位置的数据结构，通过 MonitorSession.stage_image() 写入 session.staged。",
    summaryEn: "Holds a staged firmware image's SRAM/Flash footprint and source line context, populated via MonitorSession.stage_image().",
    fields: [
      { name: "sram_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "固件预计占用的 SRAM 字节数。", descEn: "Staged firmware SRAM bytes." },
      { name: "flash_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "固件镜像的 Flash 字节数。", descEn: "Staged firmware Flash bytes." },
      { name: "file", type: "str", visibility: "pub", descZh: "关联源文件名。", descEn: "Originating source filename." },
      { name: "line", type: "u32", visibility: "pub", unit: "1-based", descZh: "关联源码行号。", descEn: "Originating 1-based line number." },
      { name: "source_code", type: "str", visibility: "pub", descZh: "用于溢出诊断展示的源码原文。", descEn: "Source code snippet shown in overflow diagnostics." },
    ],
    seeAlso: [{ id: "monitor-session", label: "MonitorSession.stage_image" }],
  },
  {
    id: "monitor-upload-mode",
    namespace: "tinyblood.monitor",
    name: "UploadMode",
    kind: "enum",
    sourceFile: "monitor/serial.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum UploadMode {
    HotReload,
    HotRestart,
}`,
    summaryZh: "区分增量热重载与全量热重启两种烧录模式，控制上传策略以及是否在上传后清空旧日志缓冲区。",
    summaryEn: "Selects between incremental hot reload and full hot restart, governing flash behavior and log buffer retention.",
    variants: [
      { name: ".HotReload", descZh: "热重载（快捷键 r）：增量同步更新，期望 preserved_state = true，保留当前串口日志上下文。", descEn: "Hot reload (key r): incremental sync with preserved_state = true, retaining log history." },
      { name: ".HotRestart", descZh: "热重启（快捷键 Shift+R）：全量重编并重新烧录复位，期望 preserved_state = false，清空旧日志重新开始。", descEn: "Hot restart (key R): full rebuild and flash reset with preserved_state = false, clearing old logs." },
    ],
    seeAlso: [
      { id: "monitor-upload-receipt", label: "UploadReceipt" },
      { id: "monitor-session", label: "MonitorSession.trigger_upload" },
    ],
  },
  {
    id: "monitor-upload-receipt",
    namespace: "tinyblood.monitor",
    name: "UploadReceipt",
    kind: "struct",
    sourceFile: "monitor/serial.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct UploadReceipt {
    pub mode: UploadMode,
    pub revision: u64,
    pub duration_ms: u64,
    pub sram_used_bytes: u64,
    pub flash_used_bytes: u64,
    pub preserved_state: bool,
}`,
    summaryZh: "Uploader.upload() 烧录完成后返回的只读回执，记录实际耗时、烧录后内存占用以及是否保留会话日志状态。",
    summaryEn: "Copyable receipt returned by Uploader.upload() summarizing upload duration, post-flash memory footprint, and whether prior log state was preserved.",
    fields: [
      { name: "mode", type: "UploadMode", visibility: "pub", descZh: "实际执行的上传模式。", descEn: "Executed upload mode." },
      { name: "revision", type: "u64", visibility: "pub", descZh: "新烧录固件的版本号，MonitorSession 会将其同步到 session.revision。", descEn: "New firmware revision synced to session.revision." },
      { name: "duration_ms", type: "u64", visibility: "pub", unit: "ms", descZh: "本次烧录总耗时（毫秒）。", descEn: "Total upload duration in milliseconds." },
      { name: "sram_used_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "新固件启动基线 SRAM 占用。", descEn: "Post-upload baseline SRAM usage in bytes." },
      { name: "flash_used_bytes", type: "u64", visibility: "pub", unit: "bytes", descZh: "写入设备的 Flash 镜像体积。", descEn: "Flashed binary size in bytes." },
      { name: "preserved_state", type: "bool", visibility: "pub", descZh: "为 true 时保留历史日志；为 false 时触发 session.logger.clear()。", descEn: "Retains logger history when true; calls session.logger.clear() when false." },
    ],
    seeAlso: [{ id: "monitor-uploader", label: "Uploader" }],
  },
  {
    id: "monitor-error",
    namespace: "tinyblood.monitor",
    name: "MonitorError",
    kind: "enum",
    sourceFile: "monitor/serial.blood",
    derives: ["Eq", "Show"],
    declaration: `pub enum MonitorError {
    UploadRejected { reason: str },
    PortUnavailable { port: str },
    ProtocolError { detail: str },
}`,
    summaryZh: "串口通信与固件烧录服务（Uploader、SerialPort）的统一错误类型。MonitorSession.trigger_upload() 内部通过 try 捕获它并转为 UploadFailed 事件。",
    summaryEn: "Unified error enum for Uploader and SerialPort services. Caught via try inside MonitorSession.trigger_upload() and recorded as MonitorEvent.UploadFailed.",
    variants: [
      { name: ".UploadRejected", payload: "{ reason: str }", descZh: "目标设备或烧录器拒绝本次镜像（如签名校验、分区表或波特率不匹配）。", descEn: "Bootloader or flasher rejected the image (e.g. partition or sync mismatch)." },
      { name: ".PortUnavailable", payload: "{ port: str }", descZh: "指定串口路径不存在、设备已断开或权限不足。", descEn: "Serial port path missing, unplugged, or busy." },
      { name: ".ProtocolError", payload: "{ detail: str }", descZh: "串口通信帧格式损坏或握手超时。", descEn: "Framing corruption, checksum mismatch, or handshake timeout." },
    ],
    example: `pub fn handle_upload_errors() -> str {
    provide { tinyblood.monitor.FailingUploader } {
        let result = try tinyblood.monitor.Uploader.upload(
            "fw",
            .Esp32,
            "/dev/cu.missing",
            .HotReload,
            2,
        )
        match result {
            .Ok(receipt) => "ok #\${receipt.revision}",
            .Err(.PortUnavailable { port }) => "missing port: \${port}",
            .Err(.UploadRejected { reason }) => "rejected: \${reason}",
            .Err(.ProtocolError { detail }) => "proto: \${detail}",
        }
    }
}`,
    exampleOutputZh: `missing port: /dev/cu.missing`,
    exampleOutputEn: `missing port: /dev/cu.missing`,
    seeAlso: [
      { id: "monitor-uploader", label: "Uploader" },
      { id: "monitor-serial-port", label: "SerialPort" },
    ],
  },
];
