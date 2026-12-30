import type { Locale } from "@/data/content";

export type DisplayPresetKey =
  | "LilygoTDisplayS3"
  | "M5StackCardputer"
  | "M5StackCore2"
  | "Ssd1306Oled";

export type UiThemeMode = "Auto" | "Light" | "Dark";
export type UiResolvedBrightness = "Light" | "Dark";
export type UiDimStage = "Active" | "Dimmed" | "SleepOff";
export type UiSemanticTone = "Neutral" | "Primary" | "Success" | "Warning" | "Error";

export interface DisplayPresetInfo {
  key: DisplayPresetKey;
  name: string;
  board: string;
  width: number;
  height: number;
  stripLines: number;
  mono: boolean;
  maxCommands: number;
  boardSramBytes: number;
}

export const DISPLAY_PRESETS: DisplayPresetInfo[] = [
  {
    key: "LilygoTDisplayS3",
    name: "LILYGO T-Display-S3",
    board: "ESP32-S3 · ST7789",
    width: 320,
    height: 170,
    stripLines: 16,
    mono: false,
    maxCommands: 96,
    boardSramBytes: 524288,
  },
  {
    key: "M5StackCardputer",
    name: "M5Stack Cardputer",
    board: "ESP32-S3 · ST7789V2",
    width: 240,
    height: 135,
    stripLines: 16,
    mono: false,
    maxCommands: 80,
    boardSramBytes: 524288,
  },
  {
    key: "M5StackCore2",
    name: "M5Stack Core2",
    board: "ESP32 · ILI9342C",
    width: 320,
    height: 240,
    stripLines: 16,
    mono: false,
    maxCommands: 128,
    boardSramBytes: 532480,
  },
  {
    key: "Ssd1306Oled",
    name: "SSD1306 I2C OLED",
    board: "ESP32-C3 / Uno · 1-bit",
    width: 128,
    height: 64,
    stripLines: 64,
    mono: true,
    maxCommands: 48,
    boardSramBytes: 409600,
  },
];

export interface ParsedAppBar {
  title: string;
  height: number;
  centerTitle: boolean;
  showBack: boolean;
  showBattery: boolean;
  showSramBadge: boolean;
  bgColor: string | null;
}

export interface ParsedSwitch {
  kind: "Switch";
  label: string;
  checked: boolean;
  enabled: boolean;
  activeColor: string | null;
  animateMs: number;
  actionId: number;
}

export interface ParsedSlider {
  kind: "Slider";
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  width: number;
  enabled: boolean;
  actionId: number;
}

export interface ParsedProgress {
  kind: "Progress";
  valuePct: number;
  width: number;
  height: number;
  color: string | null;
  animateMs: number;
  showLabel: boolean;
}

export interface ParsedButton {
  kind: "Button";
  label: string;
  width: number;
  height: number;
  bgColor: string | null;
  enabled: boolean;
  focused: boolean;
  animateMs: number;
  actionId: number;
}

export interface ParsedListTile {
  kind: "ListTile";
  title: string;
  subtitle: string | null;
  trailingText: string | null;
  dense: boolean;
  selected: boolean;
  enabled: boolean;
  actionId: number;
}

export interface ParsedChip {
  kind: "Chip";
  label: string;
  tone: UiSemanticTone;
  outlined: boolean;
  visible: boolean;
}

export interface ParsedText {
  kind: "Text";
  content: string;
  scale: number;
  bold: boolean;
}

export type ParsedWidget =
  | ParsedSwitch
  | ParsedSlider
  | ParsedProgress
  | ParsedButton
  | ParsedListTile
  | ParsedChip
  | ParsedText;

export interface ParsedCard {
  title: string | null;
  width: number;
  height: number;
  radius: number;
  outlined: boolean;
  bgColor: string | null;
  visible: boolean;
  children: ParsedWidget[];
}

export interface ParsedNavItem {
  label: string;
  icon: string;
  actionId: number;
}

export interface ParsedBottomNav {
  items: ParsedNavItem[];
  selectedIndex: number;
  height: number;
  showLabels: boolean;
  indicatorColor: string | null;
  animateMs: number;
}

export interface ParsedFab {
  icon: string;
  size: number;
  bgColor: string | null;
  visible: boolean;
  actionId: number;
}

export interface ParsedSnackBar {
  message: string;
  tone: UiSemanticTone;
  visible: boolean;
}

export interface ParsedDialog {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string | null;
  visible: boolean;
}

export interface ParsedUiDocument {
  preset: DisplayPresetKey;
  themeMode: UiThemeMode;
  autoDim: boolean;
  idleDimMs: number;
  idleSleepMs: number;
  luxThreshold: number;
  fadeMs: number;
  safeArea: boolean;
  appBar: ParsedAppBar | null;
  cards: ParsedCard[];
  standaloneWidgets: ParsedWidget[];
  bottomNav: ParsedBottomNav | null;
  fab: ParsedFab | null;
  snackBar: ParsedSnackBar | null;
  dialog: ParsedDialog | null;
  nodeCount: number;
  drawCommands: string[];
  stripBytes: number;
  estimatedUiSramBytes: number;
}

export interface UiPlaygroundPreset {
  id: string;
  presetKey: DisplayPresetKey;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  code: string;
}

export const UI_PLAYGROUND_PRESETS: UiPlaygroundPreset[] = [
  {
    id: "lilygo-hud",
    presetKey: "LilygoTDisplayS3",
    titleZh: "LILYGO T-Display-S3 实时控台",
    titleEn: "LILYGO T-Display-S3 Live HUD",
    descZh: "Scaffold + AppBar + Card + Switch + Slider + BottomNavigationBar，支持环境光自动切换与空闲调暗。",
    descEn: "Scaffold + AppBar + Card + Switch + Slider + BottomNavigationBar with auto lux theme and idle dimming.",
    code: `namespace app.lilygo_hud

pub fn build_screen() -> tinyblood.ui.Scaffold {
    let runtime = tinyblood.ui.UiRuntime.new(.Auto, true, 1000)
    let spec = tinyblood.ui.DisplaySpec.from_preset(.LilygoTDisplayS3)

    let app_bar = tinyblood.ui.AppBar {
        title: "TinyBlood S3 HUD",
        height: 28,
        center_title: false,
        show_back: false,
        show_battery: true,
        show_sram_badge: true,
        bg_color: .None,
        elevation: 1,
    }

    let card = tinyblood.ui.Card {
        title: .Some("Radio & Power"),
        width: 304,
        height: 82,
        radius: 8,
        outlined: true,
        bg_color: .None,
        visible: true,
        children: [
            tinyblood.ui.Switch {
                label: "WiFi Telemetry",
                checked: true,
                enabled: true,
                active_color: .None,
                animate_ms: 140,
                action_id: 1,
            },
            tinyblood.ui.Slider {
                label: "PWM Duty",
                value: 78,
                min: 0,
                max: 100,
                step: 5,
                width: 280,
                enabled: true,
                action_id: 2,
            },
        ],
    }

    let progress = tinyblood.ui.LinearProgressIndicator {
        value_pct: 36,
        width: 304,
        height: 8,
        color: .None,
        animate_ms: 180,
        show_label: true,
    }

    let bottom_nav = tinyblood.ui.BottomNavigationBar {
        items: [
            tinyblood.ui.NavItem.new("HUD", .Home, 10),
            tinyblood.ui.NavItem.new("Pins", .Cpu, 11),
            tinyblood.ui.NavItem.new("Setup", .Settings, 12),
        ],
        selected_index: 0,
        height: 28,
        show_labels: true,
        indicator_color: .None,
        animate_ms: 150,
    }

    let fab = tinyblood.ui.FloatingActionButton {
        icon: .Bolt,
        size: 26,
        bg_color: .None,
        visible: true,
        action_id: 9,
    }

    let snack_bar = tinyblood.ui.SnackBar {
        message: "3.30V Guard OK",
        tone: .Success,
        visible: false,
    }

    tinyblood.ui.Scaffold {
        app_bar: .Some(app_bar),
        body: [card, progress],
        bottom_nav: .Some(bottom_nav),
        fab: .Some(fab),
        snack_bar: .Some(snack_bar),
        safe_area: true,
    }
}`,
  },
  {
    id: "cardputer-scanner",
    presetKey: "M5StackCardputer",
    titleZh: "M5Stack Cardputer 信号列表",
    titleEn: "M5Stack Cardputer RF List",
    descZh: "240×135 宽屏布局：紧凑 ListTile、Chip 状态标签与 SnackBar 提示，仅需 7.5 KB 条带缓冲。",
    descEn: "240x135 widescreen layout with dense ListTile items, semantic Chips, and SnackBar inside a 7.5 KB strip buffer.",
    code: `namespace app.cardputer_rf

pub fn build_screen() -> tinyblood.ui.Scaffold {
    let runtime = tinyblood.ui.UiRuntime.new(.Dark, true, 1000)
    let spec = tinyblood.ui.DisplaySpec.from_preset(.M5StackCardputer)

    let app_bar = tinyblood.ui.AppBar {
        title: "Cardputer RF",
        height: 24,
        center_title: true,
        show_back: true,
        show_battery: true,
        show_sram_badge: true,
        bg_color: .Some(0x19B6),
        elevation: 1,
    }

    let card = tinyblood.ui.Card {
        title: .None,
        width: 228,
        height: 76,
        radius: 6,
        outlined: true,
        bg_color: .None,
        visible: true,
        children: [
            tinyblood.ui.ListTile {
                title: "Lab-ESP-2.4G",
                subtitle: .Some("CH6 WPA2"),
                trailing_text: .Some("-42dBm"),
                dense: true,
                selected: true,
                enabled: true,
                action_id: 21,
            },
            tinyblood.ui.ListTile {
                title: "IoT-Mesh-Node",
                subtitle: .Some("CH11 BLE"),
                trailing_text: .Some("-68dBm"),
                dense: true,
                selected: false,
                enabled: true,
                action_id: 22,
            },
        ],
    }

    let snack_bar = tinyblood.ui.SnackBar {
        message: "Scan complete: 2 APs",
        tone: .Primary,
        visible: true,
    }

    let bottom_nav = tinyblood.ui.BottomNavigationBar {
        items: [
            tinyblood.ui.NavItem.new("Scan", .Wifi, 10),
            tinyblood.ui.NavItem.new("Term", .Terminal, 11),
            tinyblood.ui.NavItem.new("Cfg", .Settings, 12),
        ],
        selected_index: 0,
        height: 24,
        show_labels: true,
        indicator_color: .Some(0x19B6),
        animate_ms: 120,
    }

    tinyblood.ui.Scaffold {
        app_bar: .Some(app_bar),
        body: [card],
        bottom_nav: .Some(bottom_nav),
        snack_bar: .Some(snack_bar),
        safe_area: true,
    }
}`,
  },
  {
    id: "core2-dialog",
    presetKey: "M5StackCore2",
    titleZh: "M5Stack Core2 过压确认弹窗",
    titleEn: "M5Stack Core2 Safety Dialog",
    descZh: "320×240 触控大屏：演示 ElevatedButton、Chip 与安全拦截 Dialog 浮层（可切换 visible: false 关闭弹窗）。",
    descEn: "320x240 touch display demonstrating ElevatedButton, Chips, and a modal safety Dialog (toggle visible: false to dismiss).",
    code: `namespace app.core2_panel

pub fn build_screen() -> tinyblood.ui.Scaffold {
    let runtime = tinyblood.ui.UiRuntime.new(.Light, true, 1000)
    let spec = tinyblood.ui.DisplaySpec.from_preset(.M5StackCore2)

    let app_bar = tinyblood.ui.AppBar {
        title: "M5Core2 Power Guard",
        height: 30,
        center_title: false,
        show_back: false,
        show_battery: true,
        show_sram_badge: true,
        bg_color: .None,
        elevation: 1,
    }

    let card = tinyblood.ui.Card {
        title: .Some("Bus Rails"),
        width: 304,
        height: 112,
        radius: 10,
        outlined: true,
        bg_color: .None,
        visible: true,
        children: [
            tinyblood.ui.Chip {
                label: "3.3V RAIL OK",
                tone: .Success,
                outlined: false,
                visible: true,
            },
            tinyblood.ui.Switch {
                label: "Auto Over-V Cutoff",
                checked: true,
                enabled: true,
                active_color: .Some(0x1D08),
                animate_ms: 140,
                action_id: 31,
            },
            tinyblood.ui.ElevatedButton {
                label: "Flash Verified Image",
                width: 220,
                height: 26,
                bg_color: .None,
                enabled: true,
                focused: true,
                animate_ms: 100,
                action_id: 32,
            },
        ],
    }

    let dialog = tinyblood.ui.Dialog {
        title: "Over-Voltage Alert",
        message: "GPIO5 measured 4.95V (> 3.30V). Cut relay?",
        confirm_label: "CUTOFF",
        cancel_label: .Some("IGNORE"),
        visible: true,
    }

    let bottom_nav = tinyblood.ui.BottomNavigationBar {
        items: [
            tinyblood.ui.NavItem.new("Power", .Bolt, 10),
            tinyblood.ui.NavItem.new("RAM", .Memory, 11),
            tinyblood.ui.NavItem.new("Logs", .Terminal, 12),
        ],
        selected_index: 0,
        height: 30,
        show_labels: true,
        indicator_color: .None,
        animate_ms: 140,
    }

    tinyblood.ui.Scaffold {
        app_bar: .Some(app_bar),
        body: [card],
        bottom_nav: .Some(bottom_nav),
        dialog: .Some(dialog),
        safe_area: true,
    }
}`,
  },
  {
    id: "ssd1306-mono",
    presetKey: "Ssd1306Oled",
    titleZh: "SSD1306 128×64 极简 OLED",
    titleEn: "SSD1306 128x64 Mono OLED",
    descZh: "仅占 1 KB 单色缓冲的极简 Material HUD：AppBar + Text + LinearProgressIndicator。",
    descEn: "Ultra-lean 1 KB monochrome Material HUD with AppBar, Text, and LinearProgressIndicator.",
    code: `namespace app.oled_mini

pub fn build_screen() -> tinyblood.ui.Scaffold {
    let runtime = tinyblood.ui.UiRuntime.new(.Dark, true, 1000)
    let spec = tinyblood.ui.DisplaySpec.from_preset(.Ssd1306Oled)

    let app_bar = tinyblood.ui.AppBar {
        title: "OLED 128x64",
        height: 16,
        center_title: true,
        show_back: false,
        show_battery: false,
        show_sram_badge: false,
        bg_color: .None,
        elevation: 0,
    }

    let card = tinyblood.ui.Card {
        title: .None,
        width: 120,
        height: 40,
        radius: 3,
        outlined: true,
        bg_color: .None,
        visible: true,
        children: [
            tinyblood.ui.Text {
                content: "25.8C  RH 54%",
                scale: 1,
                bold: true,
            },
            tinyblood.ui.LinearProgressIndicator {
                value_pct: 64,
                width: 108,
                height: 6,
                color: .None,
                animate_ms: 120,
                show_label: false,
            },
        ],
    }

    tinyblood.ui.Scaffold {
        app_bar: .Some(app_bar),
        body: [card],
        safe_area: false,
    }
}`,
  },
];

export function rgb565ToCss(rgb565: number): string {
  const v = rgb565 & 0xffff;
  const r5 = (v >> 11) & 0x1f;
  const g6 = (v >> 5) & 0x3f;
  const b5 = v & 0x1f;
  const r = Math.round((r5 * 255) / 31);
  const g = Math.round((g6 * 255) / 63);
  const b = Math.round((b5 * 255) / 31);
  return `rgb(${r}, ${g}, ${b})`;
}

function parseColorField(block: string, field: string): string | null {
  const optHex = block.match(new RegExp(`${field}\\s*:\\s*\\.Some\\(\\s*0x([0-9a-fA-F]{1,4})\\s*\\)`));
  if (optHex) {
    return rgb565ToCss(Number.parseInt(optHex[1], 16));
  }
  const optCss = block.match(new RegExp(`${field}\\s*:\\s*\\.Some\\(\\s*"(#[0-9a-fA-F]{3,6})"\\s*\\)`));
  if (optCss) {
    return optCss[1];
  }
  const rawHex = block.match(new RegExp(`${field}\\s*:\\s*0x([0-9a-fA-F]{1,4})`));
  if (rawHex) {
    return rgb565ToCss(Number.parseInt(rawHex[1], 16));
  }
  return null;
}

function parseStringField(block: string, field: string, fallback: string): string {
  const direct = block.match(new RegExp(`${field}\\s*:\\s*"([^"]*)"`));
  if (direct) return direct[1];
  const opt = block.match(new RegExp(`${field}\\s*:\\s*\\.Some\\(\\s*"([^"]*)"\\s*\\)`));
  if (opt) return opt[1];
  return fallback;
}

function parseOptStringField(block: string, field: string): string | null {
  if (new RegExp(`${field}\\s*:\\s*\\.None`).test(block)) return null;
  const opt = block.match(new RegExp(`${field}\\s*:\\s*\\.Some\\(\\s*"([^"]*)"\\s*\\)`));
  if (opt) return opt[1];
  const direct = block.match(new RegExp(`${field}\\s*:\\s*"([^"]*)"`));
  return direct ? direct[1] : null;
}

function parseNumberField(block: string, field: string, fallback: number): number {
  const m = block.match(new RegExp(`${field}\\s*:\\s*(-?\\d+)`));
  if (!m) return fallback;
  const n = Number.parseInt(m[1], 10);
  return Number.isFinite(n) ? n : fallback;
}

function parseBoolField(block: string, field: string, fallback: boolean): boolean {
  const m = block.match(new RegExp(`${field}\\s*:\\s*(true|false)`));
  if (!m) return fallback;
  return m[1] === "true";
}

function parseToneField(block: string, field: string): UiSemanticTone {
  const m = block.match(new RegExp(`${field}\\s*:\\s*\\.(Neutral|Primary|Success|Warning|Error)`));
  return m ? (m[1] as UiSemanticTone) : "Primary";
}

function extractBalancedBlocks(source: string, markerRegex: RegExp): string[] {
  const results: string[] = [];
  const flags = markerRegex.flags.includes("g") ? markerRegex.flags : `${markerRegex.flags}g`;
  const re = new RegExp(markerRegex.source, flags);
  let match: RegExpExecArray | null = re.exec(source);
  while (match !== null) {
    const braceStart = source.indexOf("{", match.index);
    if (braceStart === -1) break;
    let depth = 0;
    let end = -1;
    for (let i = braceStart; i < source.length; i += 1) {
      const ch = source[i];
      if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end !== -1) {
      results.push(source.slice(braceStart + 1, end));
      re.lastIndex = end + 1;
    } else {
      break;
    }
    match = re.exec(source);
  }
  return results;
}

function parseWidgetsFromChunk(chunk: string): ParsedWidget[] {
  interface Located {
    pos: number;
    widget: ParsedWidget;
  }
  const found: Located[] = [];
  const widgetPatterns: Array<{
    kind: ParsedWidget["kind"];
    re: RegExp;
  }> = [
    { kind: "Switch", re: /\bSwitch\s*\{/g },
    { kind: "Slider", re: /\bSlider\s*\{/g },
    { kind: "Progress", re: /\bLinearProgressIndicator\s*\{/g },
    { kind: "Button", re: /\bElevatedButton\s*\{/g },
    { kind: "ListTile", re: /\bListTile\s*\{/g },
    { kind: "Chip", re: /\bChip\s*\{/g },
    { kind: "Text", re: /\bText\s*\{/g },
  ];

  for (const { kind, re } of widgetPatterns) {
    let m: RegExpExecArray | null = re.exec(chunk);
    while (m !== null) {
      const braceStart = chunk.indexOf("{", m.index);
      if (braceStart === -1) break;
      let depth = 0;
      let end = -1;
      for (let i = braceStart; i < chunk.length; i += 1) {
        if (chunk[i] === "{") depth += 1;
        else if (chunk[i] === "}") {
          depth -= 1;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end === -1) break;
      const body = chunk.slice(braceStart + 1, end);
      if (kind === "Switch") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Switch",
            label: parseStringField(body, "label", "Toggle"),
            checked: parseBoolField(body, "checked", false),
            enabled: parseBoolField(body, "enabled", true),
            activeColor: parseColorField(body, "active_color"),
            animateMs: parseNumberField(body, "animate_ms", 120),
            actionId: parseNumberField(body, "action_id", 1),
          },
        });
      } else if (kind === "Slider") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Slider",
            label: parseStringField(body, "label", "Level"),
            value: parseNumberField(body, "value", 50),
            min: parseNumberField(body, "min", 0),
            max: parseNumberField(body, "max", 100),
            step: Math.max(1, parseNumberField(body, "step", 5)),
            width: parseNumberField(body, "width", 180),
            enabled: parseBoolField(body, "enabled", true),
            actionId: parseNumberField(body, "action_id", 2),
          },
        });
      } else if (kind === "Progress") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Progress",
            valuePct: Math.max(0, Math.min(100, parseNumberField(body, "value_pct", 50))),
            width: parseNumberField(body, "width", 200),
            height: Math.max(4, Math.min(20, parseNumberField(body, "height", 8))),
            color: parseColorField(body, "color"),
            animateMs: parseNumberField(body, "animate_ms", 150),
            showLabel: parseBoolField(body, "show_label", true),
          },
        });
      } else if (kind === "Button") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Button",
            label: parseStringField(body, "label", "Action"),
            width: parseNumberField(body, "width", 140),
            height: Math.max(18, Math.min(44, parseNumberField(body, "height", 26))),
            bgColor: parseColorField(body, "bg_color"),
            enabled: parseBoolField(body, "enabled", true),
            focused: parseBoolField(body, "focused", false),
            animateMs: parseNumberField(body, "animate_ms", 100),
            actionId: parseNumberField(body, "action_id", 3),
          },
        });
      } else if (kind === "ListTile") {
        found.push({
          pos: m.index,
          widget: {
            kind: "ListTile",
            title: parseStringField(body, "title", "Item"),
            subtitle: parseOptStringField(body, "subtitle"),
            trailingText: parseOptStringField(body, "trailing_text"),
            dense: parseBoolField(body, "dense", false),
            selected: parseBoolField(body, "selected", false),
            enabled: parseBoolField(body, "enabled", true),
            actionId: parseNumberField(body, "action_id", 20),
          },
        });
      } else if (kind === "Chip") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Chip",
            label: parseStringField(body, "label", "TAG"),
            tone: parseToneField(body, "tone"),
            outlined: parseBoolField(body, "outlined", false),
            visible: parseBoolField(body, "visible", true),
          },
        });
      } else if (kind === "Text") {
        found.push({
          pos: m.index,
          widget: {
            kind: "Text",
            content: parseStringField(body, "content", "TinyBlood UI"),
            scale: Math.max(1, Math.min(3, parseNumberField(body, "scale", 1))),
            bold: parseBoolField(body, "bold", false),
          },
        });
      }
      re.lastIndex = end + 1;
      m = re.exec(chunk);
    }
  }

  return found.sort((a, b) => a.pos - b.pos).map((item) => item.widget);
}

export function resolveAutoTheme(
  mode: UiThemeMode,
  lux: number,
  threshold: number,
  previous: UiResolvedBrightness,
): UiResolvedBrightness {
  if (mode === "Light") return "Light";
  if (mode === "Dark") return "Dark";
  const hysteresis = 25;
  if (previous === "Light") {
    return lux <= Math.max(0, threshold - hysteresis) ? "Dark" : "Light";
  }
  return lux >= threshold + hysteresis ? "Light" : "Dark";
}

export function resolveDimmerState(
  autoDim: boolean,
  idleMs: number,
  idleDimMs: number,
  idleSleepMs: number,
): { stage: UiDimStage; brightnessPct: number } {
  if (!autoDim) return { stage: "Active", brightnessPct: 90 };
  if (idleMs >= idleSleepMs) return { stage: "SleepOff", brightnessPct: 0 };
  if (idleMs >= idleDimMs) return { stage: "Dimmed", brightnessPct: 25 };
  return { stage: "Active", brightnessPct: 90 };
}

export function parseUiBloodCode(
  source: string,
  fallbackPreset: DisplayPresetKey,
): ParsedUiDocument {
  const presetMatch = source.match(
    /from_preset\(\s*\.(LilygoTDisplayS3|M5StackCardputer|M5StackCore2|Ssd1306Oled)\s*\)/,
  );
  const preset: DisplayPresetKey = presetMatch
    ? (presetMatch[1] as DisplayPresetKey)
    : fallbackPreset;

  const rtMatch = source.match(
    /UiRuntime\.new\(\s*\.(Auto|Light|Dark)\s*,\s*(true|false)/,
  );
  const themeMode: UiThemeMode = rtMatch ? (rtMatch[1] as UiThemeMode) : "Auto";
  const autoDim = rtMatch ? rtMatch[2] === "true" : true;
  const idleDimMs = parseNumberField(source, "idle_dim_ms", 15000);
  const idleSleepMs = parseNumberField(source, "idle_sleep_ms", 60000);
  const luxThreshold = parseNumberField(source, "lux_threshold", 120);
  const fadeMs = parseNumberField(source, "fade_ms", 600);
  const safeArea = parseBoolField(source, "safe_area", true);

  const appBarBlocks = extractBalancedBlocks(source, /\bAppBar\s*\{/);
  let appBar: ParsedAppBar | null = null;
  if (appBarBlocks.length > 0) {
    const b = appBarBlocks[0];
    appBar = {
      title: parseStringField(b, "title", "TinyBlood HUD"),
      height: Math.max(14, Math.min(44, parseNumberField(b, "height", 28))),
      centerTitle: parseBoolField(b, "center_title", false),
      showBack: parseBoolField(b, "show_back", false),
      showBattery: parseBoolField(b, "show_battery", true),
      showSramBadge: parseBoolField(b, "show_sram_badge", true),
      bgColor: parseColorField(b, "bg_color"),
    };
  } else {
    const shortBar = source.match(/AppBar\.new\(\s*"([^"]+)"\s*\)/);
    if (shortBar) {
      appBar = {
        title: shortBar[1],
        height: 28,
        centerTitle: false,
        showBack: false,
        showBattery: true,
        showSramBadge: true,
        bgColor: null,
      };
    }
  }

  const cardBlocks = extractBalancedBlocks(source, /\bCard\s*\{/);
  const cards: ParsedCard[] = cardBlocks.map((b) => ({
    title: parseOptStringField(b, "title"),
    width: parseNumberField(b, "width", 280),
    height: parseNumberField(b, "height", 76),
    radius: Math.max(0, Math.min(20, parseNumberField(b, "radius", 6))),
    outlined: parseBoolField(b, "outlined", true),
    bgColor: parseColorField(b, "bg_color"),
    visible: parseBoolField(b, "visible", true),
    children: parseWidgetsFromChunk(b),
  }));

  let stripped = source;
  for (const cb of cardBlocks) {
    stripped = stripped.replace(cb, "");
  }
  const standaloneWidgets = parseWidgetsFromChunk(stripped);

  const navBlocks = extractBalancedBlocks(source, /\bBottomNavigationBar\s*\{/);
  let bottomNav: ParsedBottomNav | null = null;
  if (navBlocks.length > 0) {
    const b = navBlocks[0];
    const items: ParsedNavItem[] = [];
    const itemRe = /NavItem\.new\(\s*"([^"]+)"\s*,\s*\.([A-Za-z0-9_]+)\s*,\s*(\d+)\s*\)/g;
    let im: RegExpExecArray | null = itemRe.exec(b);
    while (im !== null) {
      items.push({
        label: im[1],
        icon: im[2],
        actionId: Number.parseInt(im[3], 10),
      });
      im = itemRe.exec(b);
    }
    bottomNav = {
      items:
        items.length > 0
          ? items
          : [
              { label: "HUD", icon: "Home", actionId: 10 },
              { label: "Pins", icon: "Cpu", actionId: 11 },
              { label: "Setup", icon: "Settings", actionId: 12 },
            ],
      selectedIndex: parseNumberField(b, "selected_index", 0),
      height: Math.max(18, Math.min(44, parseNumberField(b, "height", 28))),
      showLabels: parseBoolField(b, "show_labels", true),
      indicatorColor: parseColorField(b, "indicator_color"),
      animateMs: parseNumberField(b, "animate_ms", 140),
    };
  }

  const fabBlocks = extractBalancedBlocks(source, /\bFloatingActionButton\s*\{/);
  let fab: ParsedFab | null = null;
  if (fabBlocks.length > 0) {
    const b = fabBlocks[0];
    const iconM = b.match(/icon\s*:\s*\.([A-Za-z0-9_]+)/);
    fab = {
      icon: iconM ? iconM[1] : "Bolt",
      size: Math.max(18, Math.min(40, parseNumberField(b, "size", 26))),
      bgColor: parseColorField(b, "bg_color"),
      visible: parseBoolField(b, "visible", true),
      actionId: parseNumberField(b, "action_id", 9),
    };
  }

  const snackBlocks = extractBalancedBlocks(source, /\bSnackBar\s*\{/);
  let snackBar: ParsedSnackBar | null = null;
  if (snackBlocks.length > 0) {
    const b = snackBlocks[0];
    snackBar = {
      message: parseStringField(b, "message", "Ready"),
      tone: parseToneField(b, "tone"),
      visible: parseBoolField(b, "visible", false),
    };
  }

  const dialogBlocks = extractBalancedBlocks(source, /\bDialog\s*\{/);
  let dialog: ParsedDialog | null = null;
  if (dialogBlocks.length > 0) {
    const b = dialogBlocks[0];
    dialog = {
      title: parseStringField(b, "title", "Confirm"),
      message: parseStringField(b, "message", "Proceed?"),
      confirmLabel: parseStringField(b, "confirm_label", "OK"),
      cancelLabel: parseOptStringField(b, "cancel_label"),
      visible: parseBoolField(b, "visible", false),
    };
  }

  const spec = DISPLAY_PRESETS.find((p) => p.key === preset) ?? DISPLAY_PRESETS[0];
  const nodeCount =
    1 +
    (appBar ? 1 : 0) +
    (bottomNav ? 1 : 0) +
    (fab ? 1 : 0) +
    (snackBar ? 1 : 0) +
    (dialog ? 1 : 0) +
    cards.reduce((acc, c) => acc + 1 + c.children.length, 0) +
    standaloneWidgets.length;

  const stripBytes = spec.mono
    ? Math.ceil((spec.width * spec.stripLines) / 8)
    : spec.width * spec.stripLines * 2;
  const estimatedUiSramBytes =
    stripBytes + spec.maxCommands * 40 + nodeCount * 48 + 128;

  const drawCommands: string[] = [
    `SetBacklight { auto_dim: ${autoDim} }`,
    `Clear { mode: .${themeMode}, viewport: ${spec.width}x${spec.height} }`,
  ];
  if (appBar) {
    drawCommands.push(
      `FillRect(AppBar 0,0 ${spec.width}x${appBar.height})`,
      `DrawText("${appBar.title}", center=${appBar.centerTitle})`,
    );
  }
  for (const c of cards) {
    if (!c.visible) continue;
    drawCommands.push(
      `FillRoundRect(Card ${Math.min(c.width, spec.width)}x${c.height} r=${c.radius})`,
    );
    for (const w of c.children) {
      drawCommands.push(`Emit(${w.kind})`);
    }
  }
  for (const w of standaloneWidgets) {
    drawCommands.push(`Emit(${w.kind})`);
  }
  if (bottomNav) {
    drawCommands.push(
      `FillRect(BottomNav h=${bottomNav.height} items=${bottomNav.items.length} sel=${bottomNav.selectedIndex})`,
    );
  }
  if (fab && fab.visible) {
    drawCommands.push(`FillRoundRect(FAB ${fab.size}x${fab.size} icon=.${fab.icon})`);
  }
  if (snackBar && snackBar.visible) {
    drawCommands.push(`FillRoundRect(SnackBar "${snackBar.message}" tone=.${snackBar.tone})`);
  }
  if (dialog && dialog.visible) {
    drawCommands.push(`FillRoundRect(Dialog "${dialog.title}")`);
  }

  return {
    preset,
    themeMode,
    autoDim,
    idleDimMs,
    idleSleepMs,
    luxThreshold,
    fadeMs,
    safeArea,
    appBar,
    cards,
    standaloneWidgets,
    bottomNav,
    fab,
    snackBar,
    dialog,
    nodeCount,
    drawCommands,
    stripBytes,
    estimatedUiSramBytes,
  };
}

export const UI_PLAYGROUND_COPY: Record<
  Locale,
  {
    sectionBadge: string;
    title: string;
    subtitle: string;
    presetsLabel: string;
    editorTitle: string;
    editorHint: string;
    deviceTitle: string;
    luxLabel: string;
    idleLabel: string;
    wakeBtn: string;
    resetBtn: string;
    themeResolvedLabel: string;
    dimStageLabel: string;
    backlightLabel: string;
    stripRamLabel: string;
    totalUiRamLabel: string;
    drawListTab: string;
    eventsTab: string;
    noEvents: string;
    sramSafe: string;
    sramBudgetNote: string;
  }
> = {
  zh: {
    sectionBadge: "嵌入式屏幕 UI",
    title: "Material 风格嵌入式 UI 实时演练场（零框架依赖）",
    subtitle:
      "面向 LILYGO、M5Stack 与 I2C OLED 开发板的原生 Blood 声明式 UI。直接修改左侧代码里的 width、height、radius、bg_color、visible、animate_ms 或 ThemeMode，右侧虚拟单片机屏幕即时渲染，并可拖动环境光传感器与空闲调暗滑块体验状态机。",
    presetsLabel: "硬件屏幕预设",
    editorTitle: "tinyblood.ui 声明式代码（实时可编辑）",
    editorHint: "支持修改 .Auto/.Light/.Dark、visible、checked、height、radius、0xRGB565 颜色",
    deviceTitle: "实时虚拟硬件屏幕",
    luxLabel: "BH1750 环境光传感器",
    idleLabel: "空闲时长模拟（自动调暗 / 息屏）",
    wakeBtn: "模拟触控唤醒",
    resetBtn: "重置当前预设",
    themeResolvedLabel: "当前解析主题",
    dimStageLabel: "调光状态",
    backlightLabel: "PWM 背光",
    stripRamLabel: "16 行条带缓冲",
    totalUiRamLabel: "UI 总 SRAM 估算",
    drawListTab: "DrawList 绘制指令",
    eventsTab: "交互事件流 (UiAction)",
    noEvents: "点击右侧屏幕上的 Switch、Slider、按钮或底部导航栏触发 UiAction 与背光唤醒。",
    sramSafe: "ESP32-S3 预算通过",
    sramBudgetNote: "对比全帧 320×240 RGB565（150 KB），条带渲染节省超过 90% SRAM。",
  },
  en: {
    sectionBadge: "Embedded Screen UI",
    title: "Material-Style Embedded UI Live Playground (Zero Bloat)",
    subtitle:
      "Native declarative Blood UI built from scratch for LILYGO, M5Stack, and I2C OLED boards. Edit width, height, radius, bg_color, visible, animate_ms, or ThemeMode on the left to see the virtual microcontroller display update live, and test auto light/dark lux hysteresis and idle backlight dimming.",
    presetsLabel: "Hardware Screen Presets",
    editorTitle: "tinyblood.ui Declarative Blood Source (Editable)",
    editorHint: "Try editing .Auto/.Light/.Dark, visible, checked, height, radius, or 0xRGB565 colors",
    deviceTitle: "Live Virtual Hardware Display",
    luxLabel: "BH1750 Ambient Light Sensor",
    idleLabel: "Idle Timer Simulation (Auto Dim / Sleep)",
    wakeBtn: "Simulate Touch Wake",
    resetBtn: "Reset Preset",
    themeResolvedLabel: "Resolved Theme",
    dimStageLabel: "Dimmer Stage",
    backlightLabel: "PWM Backlight",
    stripRamLabel: "Strip Buffer",
    totalUiRamLabel: "Estimated UI SRAM",
    drawListTab: "DrawList Commands",
    eventsTab: "Interaction Log (UiAction)",
    noEvents: "Click any Switch, Slider, Button, FAB, or BottomNavigationBar tab on the virtual screen to emit UiAction and wake the dimmer.",
    sramSafe: "ESP32-S3 Budget OK",
    sramBudgetNote: "Strip rendering saves >90% SRAM compared to a 150 KB full 320x240 RGB565 framebuffer.",
  },
};
