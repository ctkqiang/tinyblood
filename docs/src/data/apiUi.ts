import type { ApiDocItem } from "@/data/apiTypes";

export const API_UI_DOCS: ApiDocItem[] = [
  {
    id: "ui-theme-mode",
    namespace: "tinyblood.ui",
    name: "ThemeMode",
    kind: "enum",
    sourceFile: "ui/theme.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub enum ThemeMode {
    Auto,
    Light,
    Dark,
}`,
    summaryZh:
      "控制嵌入式屏幕浅色/深色主题的解析策略。支持强制浅色、强制深色，或由环境光传感器（lux + 回差）与 RTC 时段自动切换。",
    summaryEn:
      "Controls how light/dark theme resolution behaves on physical displays: forced Light, forced Dark, or automatic switching via ambient light sensor (lux + hysteresis) and RTC time-of-day fallback.",
    variants: [
      {
        name: ".Auto",
        descZh: "优先按 AmbientLightSensor 的 lux 值与回差带宽自动切换，无传感器时回退到夜间小时区间。",
        descEn: "Switches automatically using AmbientLightSensor lux readings with hysteresis, falling back to RTC dark hours when no sensor is present.",
      },
      {
        name: ".Light",
        descZh: "始终使用 ColorScheme.light() 浅色 Material 语义色板。",
        descEn: "Always uses the ColorScheme.light() Material semantic palette.",
      },
      {
        name: ".Dark",
        descZh: "始终使用 ColorScheme.dark() 深色 Material 语义色板，适合 OLED 省电与夜间显示。",
        descEn: "Always uses the ColorScheme.dark() Material semantic palette for OLED power savings and night readability.",
      },
    ],
    seeAlso: [
      { id: "ui-theme-state", label: "ThemeState" },
      { id: "ui-color-scheme", label: "ColorScheme" },
    ],
  },
  {
    id: "ui-color-scheme",
    namespace: "tinyblood.ui",
    name: "ColorScheme",
    kind: "struct",
    sourceFile: "ui/theme.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct ColorScheme {
    pub surface: u32,
    pub on_surface: u32,
    pub surface_container: u32,
    pub primary: u32,
    pub on_primary: u32,
    pub outline: u32,
    pub error: u32,
    pub warning: u32,
    pub success: u32,
}`,
    summaryZh:
      "紧凑的 Material 语义色板结构体，包含 9 个 RGB565 色彩槽位（硬件存储仅 18 字节）。当组件颜色字段为 .None 时自动继承当前色板。",
    summaryEn:
      "Compact Material semantic color palette with 9 RGB565 color roles (18 bytes on hardware). Component color fields set to .None automatically inherit from the active ColorScheme.",
    fields: [
      { name: "surface", type: "u32", visibility: "pub", unit: "RGB565", descZh: "屏幕主背景色。", descEn: "Primary screen surface background color." },
      { name: "on_surface", type: "u32", visibility: "pub", unit: "RGB565", descZh: "主背景上的文本与图标前景色。", descEn: "Primary foreground text and icon color over surface." },
      { name: "surface_container", type: "u32", visibility: "pub", unit: "RGB565", descZh: "Card、ListTile、BottomNavigationBar 等容器底色。", descEn: "Container fill color for Card, ListTile, and BottomNavigationBar." },
      { name: "primary", type: "u32", visibility: "pub", unit: "RGB565", descZh: "品牌主强调色（AppBar、选中态、按钮、Switch 开启态）。", descEn: "Primary accent color for AppBar, active indicators, buttons, and checked switches." },
      { name: "on_primary", type: "u32", visibility: "pub", unit: "RGB565", descZh: "主强调色上的高对比前景色。", descEn: "High-contrast foreground over primary fills." },
      { name: "outline", type: "u32", visibility: "pub", unit: "RGB565", descZh: "边框、分割线与禁用控件色。", descEn: "Borders, dividers, and disabled control tone." },
      { name: "error", type: "u32", visibility: "pub", unit: "RGB565", descZh: "错误告警色。", descEn: "Error diagnostic and alert color." },
      { name: "warning", type: "u32", visibility: "pub", unit: "RGB565", descZh: "警告状态色。", descEn: "Warning status color." },
      { name: "success", type: "u32", visibility: "pub", unit: "RGB565", descZh: "健康/正常状态色。", descEn: "Success and healthy telemetry color." },
    ],
    methods: [
      {
        id: "ui-color-scheme-light",
        name: "light",
        shortDescZh: "返回内置浅色 Material RGB565 色板",
        shortDescEn: "Returns the built-in light Material RGB565 palette",
        signature: "pub fn ColorScheme.light() -> ColorScheme",
        summaryZh: "构造高对比度日光浅色色板。",
        summaryEn: "Constructs the high-contrast daylight palette.",
        params: [],
        returns: { type: "ColorScheme", descZh: "浅色色板。", descEn: "Light semantic color scheme." },
        example: `let scheme = tinyblood.ui.ColorScheme.light()`,
      },
      {
        id: "ui-color-scheme-dark",
        name: "dark",
        shortDescZh: "返回内置深色 Material RGB565 色板",
        shortDescEn: "Returns the built-in dark Material RGB565 palette",
        signature: "pub fn ColorScheme.dark() -> ColorScheme",
        summaryZh: "构造低功耗暗色色板。",
        summaryEn: "Constructs the low-power dark semantic palette.",
        params: [],
        returns: { type: "ColorScheme", descZh: "深色色板。", descEn: "Dark semantic color scheme." },
        example: `let scheme = tinyblood.ui.ColorScheme.dark()`,
      },
    ],
  },
  {
    id: "ui-theme-state",
    namespace: "tinyblood.ui",
    name: "ThemeState",
    kind: "struct",
    sourceFile: "ui/theme.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct ThemeState {
    pub mode: ThemeMode,
    pub resolved: Brightness,
    pub lux_threshold: u32,
    pub hysteresis_lux: u32,
    pub dark_start_hour: u32,
    pub dark_end_hour: u32,
    pub palette: ColorScheme,
}`,
    summaryZh:
      "自动浅色/深色主题状态机，内置环境光回差（hysteresis）防闪烁保护以及无光敏传感器时的 RTC 时段回退机制。",
    summaryEn:
      "Automatic Light/Dark theme state machine with ambient lux hysteresis anti-flicker protection and RTC time-of-day fallback when no light sensor is connected.",
    methods: [
      {
        id: "ui-theme-state-resolve",
        name: "resolve",
        shortDescZh: "按环境光照或当前小时解析最新主题与色板",
        shortDescEn: "Resolves active brightness and palette from lux or hour",
        signature: "pub fn ThemeState.resolve(state: ThemeState, lux: Option<u32>, hour_24: Option<u32>) -> ThemeState",
        summaryZh: "当 mode 为 .Auto 时，根据 lux（带 ±hysteresis_lux 回差）或 24 小时制时间更新 resolved 与 palette。",
        summaryEn: "When mode is .Auto, updates resolved and palette from lux readings (with ±hysteresis_lux deadband) or 24-hour clock fallback.",
        params: [
          { name: "state", type: "ThemeState", passing: "read", descZh: "当前主题状态。", descEn: "Current theme state." },
          { name: "lux", type: "Option<u32>", passing: "read", constraint: "lux", descZh: "环境光照度读数；无传感器时传 .None。", descEn: "Ambient light reading in lux, or .None if unavailable." },
          { name: "hour_24", type: "Option<u32>", passing: "read", constraint: "0..=23", descZh: "可选 24 小时制时钟回退。", descEn: "Optional 24-hour clock fallback." },
        ],
        returns: { type: "ThemeState", descZh: "解析后的新 ThemeState。", descEn: "Updated ThemeState with resolved brightness and palette." },
        example: `let theme = tinyblood.ui.ThemeState.auto_default().resolve(.Some(160), .Some(14))`,
      },
    ],
  },
  {
    id: "ui-dimmer-state",
    namespace: "tinyblood.ui",
    name: "DimmerState",
    kind: "struct",
    sourceFile: "ui/theme.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct DimmerState {
    pub auto_dim: bool,
    pub idle_dim_ms: u64,
    pub idle_sleep_ms: u64,
    pub active_brightness: u32,
    pub dim_brightness: u32,
    pub current_brightness: u32,
    pub fade_ms: u32,
    pub last_activity_ms: u64,
    pub stage: DimStage,
}`,
    summaryZh:
      "屏幕背光自动调暗与息屏状态机。空闲超过 idle_dim_ms 后使用整数缓动平滑降至 dim_brightness，超过 idle_sleep_ms 后息屏至 0%，任意输入事件即时唤醒。",
    summaryEn:
      "Automatic screen dimmer and sleep state machine. Smoothly fades backlight to dim_brightness after idle_dim_ms using integer easing, turns off at idle_sleep_ms, and wakes instantly on any input event.",
    methods: [
      {
        id: "ui-dimmer-tick",
        name: "tick",
        shortDescZh: "推进空闲计时并计算当前 PWM 背光百分比",
        shortDescEn: "Advances idle timer and computes current PWM brightness",
        signature: "pub fn DimmerState.tick(state: DimmerState, now_ms: u64) -> DimmerState",
        summaryZh: "根据 now_ms 与 last_activity_ms 差值推进 Active -> Dimmed -> SleepOff 状态。",
        summaryEn: "Advances Active -> Dimmed -> SleepOff using elapsed idle milliseconds.",
        params: [
          { name: "state", type: "DimmerState", passing: "read", descZh: "当前调光状态。", descEn: "Current dimmer state." },
          { name: "now_ms", type: "u64", passing: "read", constraint: "ms", descZh: "单调递增毫秒时钟。", descEn: "Monotonic millisecond timestamp." },
        ],
        returns: { type: "DimmerState", descZh: "更新后的调光状态与背光亮度。", descEn: "Updated dimmer state and PWM brightness." },
        example: `let dimmed = tinyblood.ui.DimmerState.default_at(1000, true).tick(18000)`,
      },
      {
        id: "ui-dimmer-on-activity",
        name: "on_activity",
        shortDescZh: "记录交互并立即唤醒背光",
        shortDescEn: "Records user activity and wakes display immediately",
        signature: "pub fn DimmerState.on_activity(state: DimmerState, now_ms: u64) -> DimmerState",
        summaryZh: "重置 last_activity_ms，将状态恢复为 Active 并将亮度拉回 active_brightness。",
        summaryEn: "Resets last_activity_ms, returns to Active, and restores active_brightness.",
        params: [
          { name: "state", type: "DimmerState", passing: "read", descZh: "当前调光状态。", descEn: "Current dimmer state." },
          { name: "now_ms", type: "u64", passing: "read", constraint: "ms", descZh: "交互发生时间戳。", descEn: "Interaction timestamp in milliseconds." },
        ],
        returns: { type: "DimmerState", descZh: "已唤醒的调光状态。", descEn: "Awake DimmerState." },
        example: `let awake = dimmed.on_activity(18500)`,
      },
    ],
  },
  {
    id: "ui-tween",
    namespace: "tinyblood.ui",
    name: "Tween",
    kind: "struct",
    sourceFile: "ui/animation.blood",
    derives: ["Copy", "Eq", "Show"],
    declaration: `pub struct Tween {
    pub from: i64,
    pub to: i64,
    pub start_ms: u64,
    pub duration_ms: u32,
    pub curve: AnimationCurve,
}`,
    summaryZh:
      "零浮点整数定点补间动画引擎，支持 AnimationCurve.None、Linear 与二次 EaseOut，无需 FPU 即可在 Cortex-M0、AVR、RISC-V 与 ESP32 上稳定运行。",
    summaryEn:
      "Zero-float integer fixed-point tween engine supporting AnimationCurve.None, Linear, and quadratic EaseOut without requiring an FPU.",
    methods: [
      {
        id: "ui-tween-sample",
        name: "sample",
        shortDescZh: "按当前毫秒时间戳采样整数插值结果",
        shortDescEn: "Samples the interpolated integer value at now_ms",
        signature: "pub fn Tween.sample(tween: Tween, now_ms: u64) -> i64",
        summaryZh: "返回当前帧的插值整数，自动裁剪到 [from, to] 区间。",
        summaryEn: "Returns the interpolated integer value for the current frame, clamped cleanly at boundaries.",
        params: [
          { name: "tween", type: "Tween", passing: "read", descZh: "补间定义。", descEn: "Tween definition." },
          { name: "now_ms", type: "u64", passing: "read", constraint: "ms", descZh: "当前毫秒时间。", descEn: "Current millisecond timestamp." },
        ],
        returns: { type: "i64", descZh: "插值后的整数值。", descEn: "Interpolated integer output." },
        example: `let val = tinyblood.ui.Tween.new(0, 100, 1000, 200, .EaseOut).sample(1100)`,
      },
    ],
  },
  {
    id: "ui-scaffold",
    namespace: "tinyblood.ui",
    name: "Scaffold",
    kind: "struct",
    sourceFile: "ui/components.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct Scaffold {
    pub app_bar: Option<AppBar>,
    pub body: Vec<UiNode>,
    pub bottom_nav: Option<BottomNavigationBar>,
    pub fab: Option<FloatingActionButton>,
    pub dialog: Option<Dialog>,
    pub snack_bar: Option<SnackBar>,
    pub safe_area: bool,
}`,
    summaryZh:
      "Material 风格顶层页面骨架。用 Option<T> 声明可选的 AppBar、BottomNavigationBar、FloatingActionButton、Dialog 与 SnackBar，用 bool 开关 safe_area，无需复杂继承体系即可快速声明嵌入式界面。",
    summaryEn:
      "Top-level Material-style page scaffold. Uses Option<T> for optional AppBar, BottomNavigationBar, FloatingActionButton, Dialog, and SnackBar slots plus bool toggles for clean declarative embedded layouts.",
    remarksZh:
      "参数设计铁律：独立开关用 bool（visible/enabled/center_title/auto_dim），带数据的可选槽位用 Option<T>（app_bar/bg_color），互斥模式用 enum（ThemeMode/DimStage/AnimationCurve）。",
    remarksEn:
      "Parameter convention: bool for independent toggles (visible/enabled/center_title/auto_dim), Option<T> for optional data-bearing slots (app_bar/bg_color), and enum for mutually exclusive modes (ThemeMode/DimStage/AnimationCurve).",
    fields: [
      { name: "app_bar", type: "Option<AppBar>", visibility: "pub", descZh: "顶部标题栏（支持高度、居中标题、返回图标、电量与 SRAM 徽标）。", descEn: "Optional top AppBar with height, center_title, back icon, battery, and SRAM badge." },
      { name: "body", type: "Vec<UiNode>", visibility: "pub", descZh: "主体组件列表（Card、Row、Column、ListTile、Switch、Slider、LinearProgressIndicator、ElevatedButton、Chip 等）。", descEn: "Body UiNode list (Card, Row, Column, ListTile, Switch, Slider, LinearProgressIndicator, ElevatedButton, Chip, etc.)." },
      { name: "bottom_nav", type: "Option<BottomNavigationBar>", visibility: "pub", descZh: "底部导航栏，支持多标签切换、指示条颜色与动画时长。", descEn: "Optional BottomNavigationBar with tab items, selection indicator, and animation duration." },
      { name: "fab", type: "Option<FloatingActionButton>", visibility: "pub", descZh: "右下角悬浮主操作按钮。", descEn: "Optional bottom-right FloatingActionButton." },
      { name: "dialog", type: "Option<Dialog>", visibility: "pub", descZh: "居中确认弹窗浮层。", descEn: "Optional centered modal Dialog overlay." },
      { name: "snack_bar", type: "Option<SnackBar>", visibility: "pub", descZh: "底部轻量提示条。", descEn: "Optional bottom SnackBar toast." },
      { name: "safe_area", type: "bool", visibility: "pub", descZh: "是否启用安全边距（6px），防止圆角屏边缘裁切。", descEn: "Enables 6px safe-area padding for rounded or bezel-inset panels." },
    ],
    example: `let screen = tinyblood.ui.Scaffold {
    app_bar: .Some(tinyblood.ui.AppBar.new("TinyBlood S3 HUD")),
    body: [
        tinyblood.ui.UiNode.SwitchNode(tinyblood.ui.Switch {
            label: "WiFi Telemetry",
            checked: true,
            enabled: true,
            active_color: .None,
            action_id: 1,
            animate_ms: 120,
        }),
    ],
    bottom_nav: .None,
    fab: .None,
    dialog: .None,
    snack_bar: .None,
    safe_area: true,
}`,
  },
  {
    id: "ui-display-spec",
    namespace: "tinyblood.ui",
    name: "DisplaySpec",
    kind: "struct",
    sourceFile: "ui/layout.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct DisplaySpec {
    pub name: str,
    pub width: u32,
    pub height: u32,
    pub strip_lines: u32,
    pub color_format: DisplayColorFormat,
    pub max_draw_commands: u32,
}`,
    summaryZh:
      "物理屏幕规格与条带缓冲配置，内置 LILYGO T-Display-S3（320×170）、M5Stack Cardputer（240×135）、M5Stack Core2（320×240）与 SSD1306 OLED（128×64）预设。",
    summaryEn:
      "Physical display and strip-buffer specification with built-in presets for LILYGO T-Display-S3 (320x170), M5Stack Cardputer (240x135), M5Stack Core2 (320x240), and SSD1306 OLED (128x64).",
    methods: [
      {
        id: "ui-display-spec-preset",
        name: "from_preset",
        shortDescZh: "按 DisplayPreset 枚举返回硬件屏幕规格",
        shortDescEn: "Returns a DisplaySpec from a DisplayPreset variant",
        signature: "pub fn DisplaySpec.from_preset(preset: DisplayPreset) -> DisplaySpec",
        summaryZh: "返回对应开发板屏幕的分辨率、16 行条带缓冲与最大绘制命令上限。",
        summaryEn: "Returns screen resolution, 16-line strip buffer sizing, and draw-command cap for the preset.",
        params: [
          { name: "preset", type: "DisplayPreset", passing: "read", descZh: "屏幕预设枚举。", descEn: "Target display preset." },
        ],
        returns: { type: "DisplaySpec", descZh: "屏幕规格结构体。", descEn: "Display specification." },
        example: `let spec = tinyblood.ui.DisplaySpec.from_preset(.LilygoTDisplayS3)`,
      },
    ],
  },
  {
    id: "ui-check-memory-budget",
    namespace: "tinyblood.ui",
    name: "check_ui_memory_budget",
    kind: "fn",
    sourceFile: "ui/layout.blood",
    declaration: `pub fn check_ui_memory_budget(
    board: tinyblood.monitor.BoardTarget,
    spec: DisplaySpec,
    firmware_sram_bytes: u64,
    firmware_flash_bytes: u64,
    node_count: u32,
    file: str,
    line: u32,
    expr: str,
) -> Option<tinyblood.logger.LineDiagnostic>`,
    summaryZh:
      "将 UI 条带帧缓冲、绘制命令列表与组件节点估算内存并入固件总 SRAM，接入 tinyblood.logger.check_memory_budget() 在烧录前拦截溢出。",
    summaryEn:
      "Adds UI strip-buffer, DrawList, and node SRAM overhead to firmware SRAM and validates against the target BoardTarget via tinyblood.logger.check_memory_budget().",
    params: [
      { name: "board", type: "BoardTarget", passing: "read", descZh: "目标开发板枚举。", descEn: "Target microcontroller board." },
      { name: "spec", type: "DisplaySpec", passing: "read", descZh: "屏幕条带规格。", descEn: "Display strip specification." },
      { name: "firmware_sram_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "固件基础 SRAM 占用。", descEn: "Base firmware SRAM usage in bytes." },
      { name: "firmware_flash_bytes", type: "u64", passing: "read", constraint: "bytes", descZh: "固件 Flash 占用。", descEn: "Firmware Flash usage in bytes." },
      { name: "node_count", type: "u32", passing: "read", descZh: "通过 count_scaffold_nodes() 统计的节点数。", descEn: "Node count from count_scaffold_nodes()." },
      { name: "file", type: "str", passing: "read", descZh: "源码文件路径。", descEn: "Source file path for diagnostics." },
      { name: "line", type: "u32", passing: "read", descZh: "源码行号。", descEn: "Source line number." },
      { name: "expr", type: "str", passing: "read", descZh: "触发检查的表达式文本。", descEn: "Expression snippet for diagnostic carets." },
    ],
    returns: {
      type: "Option<LineDiagnostic>",
      descZh: "安全返回 .None；超过板卡 SRAM/Flash 上限时返回 .Some(LineDiagnostic)。",
      descEn: "Returns .None when within budget, or .Some(LineDiagnostic) on overflow.",
    },
    example: `let alert = tinyblood.ui.check_ui_memory_budget(
    .Esp32S3,
    tinyblood.ui.DisplaySpec.lilygo_t_display_s3(),
    52428,
    368640,
    8,
    "hud.blood",
    42,
    "layout_scaffold(scaffold, state, spec)",
)`,
  },
  {
    id: "ui-display-driver",
    namespace: "tinyblood.ui",
    name: "DisplayDriver",
    kind: "service",
    sourceFile: "ui/display.blood",
    declaration: `pub service DisplayDriver {
    fn spec() -> DisplaySpec;
    fn set_backlight(brightness_pct: u32) -> ();
    fn flush_frame(list: DrawList) -> u32;
}`,
    summaryZh:
      "屏幕硬件驱动 Blood service 边界。真实固件通过极薄 C/FFI 层桥接 esp_lcd、LovyanGFX 或 ST7789/SSD1306；主机测试直接注入 SimDisplayDriver / SimLilygoDisplayDriver / SimOledDisplayDriver。",
    summaryEn:
      "Hardware display driver Blood service boundary. Production firmware bridges esp_lcd, LovyanGFX, or ST7789/SSD1306 over a thin C/FFI seam; host tests inject SimDisplayDriver, SimLilygoDisplayDriver, or SimOledDisplayDriver.",
    seeAlso: [
      { id: "ui-runtime", label: "UiRuntime" },
      { id: "ui-display-spec", label: "DisplaySpec" },
    ],
  },
  {
    id: "ui-runtime",
    namespace: "tinyblood.ui",
    name: "UiRuntime",
    kind: "struct",
    sourceFile: "ui/runtime.blood",
    derives: ["Eq", "Show"],
    declaration: `pub struct UiRuntime {
    pub state: UiState,
    pub last_backlight: u32,
}`,
    summaryZh:
      "确定性嵌入式 UI 帧循环调度器。每帧按顺序轮询输入、唤醒背光、解析自动浅色/深色主题、推进调光、执行脏帧跳过并将有界 DrawList 刷入 DisplayDriver。",
    summaryEn:
      "Deterministic embedded UI frame scheduler. Each step polls input, wakes the dimmer, resolves auto light/dark theme, updates PWM backlight, skips unchanged frames, and flushes bounded DrawList commands to DisplayDriver.",
    methods: [
      {
        id: "ui-runtime-step",
        name: "step",
        shortDescZh: "执行单帧 UI 状态更新、主题解析、调光与条带刷新",
        shortDescEn: "Executes one deterministic UI tick, theme/dim update, and strip flush",
        signature: "pub fn UiRuntime.step(mut runtime: UiRuntime, scaffold: Scaffold, now_ms: u64, hour_24: Option<u32>) -> UiFrameResult needs { DisplayDriver, InputDriver, AmbientLightSensor }",
        summaryZh: "若本帧绘制哈希、主题与背光未变化则自动跳过 SPI 刷新并递增 skipped_frames。",
        summaryEn: "Automatically skips SPI display flushes and increments skipped_frames when render hash, theme, and backlight are unchanged.",
        params: [
          { name: "runtime", type: "UiRuntime", passing: "mut", descZh: "可变 UI 运行时实例。", descEn: "Mutable UI runtime instance." },
          { name: "scaffold", type: "Scaffold", passing: "read", descZh: "本帧声明的 Material 页面骨架。", descEn: "Declarative Material Scaffold for this frame." },
          { name: "now_ms", type: "u64", passing: "read", constraint: "ms", descZh: "当前单调毫秒时间戳。", descEn: "Current monotonic millisecond clock." },
          { name: "hour_24", type: "Option<u32>", passing: "read", constraint: "0..=23", descZh: "无环境光传感器时的 RTC 小时回退。", descEn: "Optional RTC hour fallback when lux sensor returns .None." },
        ],
        returns: {
          type: "UiFrameResult",
          descZh: "包含本帧是否渲染/跳过、命令数、当前背光、解析主题、调光阶段、估算 SRAM 与交互动作列表。",
          descEn: "Frame telemetry including rendered/skipped flags, command count, PWM brightness, resolved theme, dim stage, estimated SRAM, and emitted UiActions.",
        },
        needs: [
          { name: "DisplayDriver", descZh: "屏幕规格、PWM 背光控制与条带刷新。", descEn: "Screen spec, PWM backlight, and strip frame flush." },
          { name: "InputDriver", descZh: "触摸、旋钮或按键事件轮询。", descEn: "Touch, encoder, or button event polling." },
          { name: "AmbientLightSensor", descZh: "环境光照度采样，驱动自动浅/深色切换。", descEn: "Ambient lux sampling for automatic light/dark switching." },
        ],
        example: `provide {
    tinyblood.ui.SimLilygoDisplayDriver,
    tinyblood.ui.SimInputDriver,
    tinyblood.ui.SimDarkAmbientSensor,
} {
    let rt = tinyblood.ui.UiRuntime.new(.Auto, true, 1000)
    let frame = rt.step(scaffold, 1000, .Some(21))
}`,
      },
    ],
  },
];
