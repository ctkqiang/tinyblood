import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Battery,
  CheckCircle2,
  ChevronLeft,
  Cpu,
  Home,
  Layers,
  MemoryStick,
  MonitorSmartphone,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sun,
  Terminal,
  Wifi,
  XCircle,
  Zap,
} from "lucide-react";
import { BloodEditor } from "@/components/BloodEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Locale } from "@/data/content";
import {
  DISPLAY_PRESETS,
  RGB565_SWATCHES,
  UI_PLAYGROUND_COPY,
  UI_PLAYGROUND_PRESETS,
  evaluateTargetBudgets,
  parseUiBloodCode,
  resolveAutoTheme,
  resolveDimmerState,
  rewriteAppBarBoolInCode,
  rewriteAppBarColorInCode,
  rewriteAutoDimInCode,
  rewriteOverlayVisibleInCode,
  rewriteSelectedIndexInCode,
  rewriteThemeModeInCode,
  type DisplayPresetKey,
  type ParsedWidget,
  type UiResolvedBrightness,
  type UiSemanticTone,
  type UiThemeMode,
} from "@/lib/uiPlayground";

interface UiPlaygroundProps {
  locale: Locale;
}

interface PaletteCss {
  surface: string;
  onSurface: string;
  surfaceContainer: string;
  primary: string;
  onPrimary: string;
  outline: string;
  error: string;
  warning: string;
  success: string;
}

const LIGHT_PALETTE: PaletteCss = {
  surface: "#F4F6FA",
  onSurface: "#181C24",
  surfaceContainer: "#E6EBF2",
  primary: "#C81E3A",
  onPrimary: "#FFFFFF",
  outline: "#8C98AA",
  error: "#D32F2F",
  warning: "#E67E00",
  success: "#1B8A4B",
};

const DARK_PALETTE: PaletteCss = {
  surface: "#0B0E14",
  onSurface: "#EEF2F7",
  surfaceContainer: "#181D27",
  primary: "#F43F5E",
  onPrimary: "#FFFFFF",
  outline: "#4B566B",
  error: "#F87171",
  warning: "#F59E0B",
  success: "#22C55E",
};

const MONO_PALETTE: PaletteCss = {
  surface: "#04080B",
  onSurface: "#7DF9FF",
  surfaceContainer: "#08141B",
  primary: "#7DF9FF",
  onPrimary: "#04080B",
  outline: "#2C7F89",
  error: "#7DF9FF",
  warning: "#7DF9FF",
  success: "#7DF9FF",
};

function toneColor(palette: PaletteCss, tone: UiSemanticTone): string {
  switch (tone) {
    case "Neutral":
      return palette.outline;
    case "Primary":
      return palette.primary;
    case "Success":
      return palette.success;
    case "Warning":
      return palette.warning;
    case "Error":
      return palette.error;
  }
}

function SmallIcon({ name, className }: { name: string; className?: string }) {
  const cls = className ?? "size-3";
  switch (name) {
    case "Wifi":
      return <Wifi className={cls} />;
    case "Cpu":
      return <Cpu className={cls} />;
    case "Settings":
      return <Settings className={cls} />;
    case "Bolt":
      return <Zap className={cls} />;
    case "Memory":
      return <MemoryStick className={cls} />;
    case "Terminal":
      return <Terminal className={cls} />;
    case "Home":
    default:
      return <Home className={cls} />;
  }
}

export function UiPlayground({ locale }: UiPlaygroundProps) {
  const copy = UI_PLAYGROUND_COPY[locale];
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    UI_PLAYGROUND_PRESETS[0].id,
  );
  const activePreset =
    UI_PLAYGROUND_PRESETS.find((p) => p.id === selectedPresetId) ??
    UI_PLAYGROUND_PRESETS[0];

  const [code, setCode] = useState<string>(activePreset.code);
  const [lux, setLux] = useState<number>(60);
  const [idleSec, setIdleSec] = useState<number>(0);
  const [autoIdlePlaying, setAutoIdlePlaying] = useState<boolean>(false);
  const [stripScanActive, setStripScanActive] = useState<boolean>(false);
  const [stripOffset, setStripOffset] = useState<number>(0);
  const [resolvedTheme, setResolvedTheme] = useState<UiResolvedBrightness>("Dark");
  const [switchOverrides, setSwitchOverrides] = useState<Record<number, boolean>>({});
  const [sliderOverrides, setSliderOverrides] = useState<Record<number, number>>({});
  const [tabOverride, setTabOverride] = useState<number | null>(null);
  const [dialogDismissed, setDialogDismissed] = useState<boolean>(false);
  const [overVSimulated, setOverVSimulated] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<"draw" | "events">("draw");
  const [actionLog, setActionLog] = useState<string[]>([]);

  const parsed = useMemo(
    () => parseUiBloodCode(code, activePreset.presetKey),
    [code, activePreset.presetKey],
  );

  const displaySpec = useMemo(
    () =>
      DISPLAY_PRESETS.find((p) => p.key === parsed.preset) ?? DISPLAY_PRESETS[0],
    [parsed.preset],
  );

  const boardBudgets = useMemo(
    () => evaluateTargetBudgets(parsed.estimatedUiSramBytes),
    [parsed.estimatedUiSramBytes],
  );

  useEffect(() => {
    setResolvedTheme((prev) =>
      resolveAutoTheme(parsed.themeMode, lux, parsed.luxThreshold, prev),
    );
  }, [parsed.themeMode, parsed.luxThreshold, lux]);

  useEffect(() => {
    if (!autoIdlePlaying) return;
    const id = window.setInterval(() => {
      setIdleSec((prev) => {
        if (prev >= 68) {
          setAutoIdlePlaying(false);
          return 68;
        }
        return prev + 3;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [autoIdlePlaying]);

  useEffect(() => {
    if (!stripScanActive) return;
    const id = window.setInterval(() => {
      setStripOffset((prev) => (prev + 16 >= displaySpec.height ? 0 : prev + 16));
    }, 180);
    return () => window.clearInterval(id);
  }, [stripScanActive, displaySpec.height]);

  const dimmer = useMemo(
    () =>
      resolveDimmerState(
        parsed.autoDim,
        idleSec * 1000,
        parsed.idleDimMs,
        parsed.idleSleepMs,
      ),
    [parsed.autoDim, idleSec, parsed.idleDimMs, parsed.idleSleepMs],
  );

  const palette: PaletteCss = displaySpec.mono
    ? MONO_PALETTE
    : resolvedTheme === "Light"
      ? LIGHT_PALETTE
      : DARK_PALETTE;

  const pushAction = (entry: string) => {
    setAutoIdlePlaying(false);
    setIdleSec(0);
    setActionLog((prev) => [entry, ...prev].slice(0, 14));
  };

  const handleSelectPreset = (presetId: string) => {
    const next = UI_PLAYGROUND_PRESETS.find((p) => p.id === presetId);
    if (!next) return;
    setSelectedPresetId(next.id);
    setCode(next.code);
    setSwitchOverrides({});
    setSliderOverrides({});
    setTabOverride(null);
    setDialogDismissed(false);
    setOverVSimulated(false);
    setAutoIdlePlaying(false);
    setIdleSec(0);
    setActionLog([]);
  };

  const handleSelectDisplayPreset = (key: DisplayPresetKey) => {
    const nextCode = code.replace(
      /from_preset\(\s*\.[A-Za-z0-9_]+\s*,?\s*\)/,
      `from_preset(\n        .${key},\n    )`,
    );
    setCode(nextCode);
    setStripOffset(0);
    pushAction(`DisplaySpec -> .${key}`);
  };

  const handleSwitchTab = (idx: number, label: string, actionId: number) => {
    setTabOverride(idx);
    setCode((prev) => rewriteSelectedIndexInCode(prev, idx));
    pushAction(`UiAction(id=${actionId}) BottomNav -> "${label}"`);
  };

  const handleThemeQuickToggle = (mode: UiThemeMode) => {
    setCode((prev) => rewriteThemeModeInCode(prev, mode));
    pushAction(`ThemeMode -> .${mode}`);
  };

  const handleAutoDimToggle = () => {
    const next = !parsed.autoDim;
    setCode((prev) => rewriteAutoDimInCode(prev, next));
    pushAction(`DimmerState.auto_dim -> ${next}`);
  };

  const handleCenterTitleToggle = () => {
    const next = !(parsed.appBar?.centerTitle ?? false);
    setCode((prev) => rewriteAppBarBoolInCode(prev, "center_title", next));
    pushAction(`AppBar.center_title -> ${next}`);
  };

  const handleAccentSwatch = (hex565: string | null, label: string) => {
    setCode((prev) => rewriteAppBarColorInCode(prev, hex565));
    pushAction(`AppBar.bg_color -> ${label}`);
  };

  const handleOverlayToggle = (widgetName: "SnackBar" | "Dialog") => {
    const currentVisible =
      widgetName === "Dialog"
        ? Boolean(parsed.dialog?.visible && !dialogDismissed)
        : Boolean(parsed.snackBar?.visible);
    const next = !currentVisible;
    setDialogDismissed(false);
    setCode((prev) => rewriteOverlayVisibleInCode(prev, widgetName, next));
    pushAction(`${widgetName}.visible -> ${next}`);
  };

  const handleReset = () => {
    setCode(activePreset.code);
    setSwitchOverrides({});
    setSliderOverrides({});
    setTabOverride(null);
    setDialogDismissed(false);
    setOverVSimulated(false);
    setAutoIdlePlaying(false);
    setIdleSec(0);
    setActionLog([]);
  };

  const renderWidget = (w: ParsedWidget, idx: number) => {
    if (w.kind === "Switch") {
      const checked =
        switchOverrides[w.actionId] !== undefined
          ? switchOverrides[w.actionId]
          : w.checked;
      const trackBg = !w.enabled
        ? palette.outline
        : checked
          ? (w.activeColor ?? palette.primary)
          : palette.surface;
      return (
        <div
          key={`sw-${idx}`}
          className="flex items-center justify-between gap-2 py-0.5 text-[11px]"
          style={{ color: w.enabled ? palette.onSurface : palette.outline }}
        >
          <span className="truncate">{w.label}</span>
          <button
            type="button"
            disabled={!w.enabled}
            onClick={() => {
              const next = !checked;
              setSwitchOverrides((prev) => ({ ...prev, [w.actionId]: next }));
              pushAction(
                `UiAction(id=${w.actionId}) Switch "${w.label}" -> ${next ? "ON" : "OFF"} (${w.animateMs}ms)`,
              );
            }}
            className="relative inline-flex h-4 w-8 shrink-0 items-center rounded-full border cursor-pointer disabled:cursor-not-allowed"
            style={{
              backgroundColor: trackBg,
              borderColor: palette.outline,
              transitionDuration: `${w.animateMs}ms`,
            }}
          >
            <span
              className="inline-block size-3 rounded-full shadow-xs transition-transform"
              style={{
                backgroundColor: palette.onPrimary,
                transform: checked ? "translateX(16px)" : "translateX(2px)",
                transitionDuration: `${w.animateMs}ms`,
              }}
            />
          </button>
        </div>
      );
    }

    if (w.kind === "Slider") {
      const val =
        sliderOverrides[w.actionId] !== undefined
          ? sliderOverrides[w.actionId]
          : w.value;
      const span = Math.max(1, w.max - w.min);
      const pct = Math.max(0, Math.min(100, ((val - w.min) / span) * 100));
      return (
        <div
          key={`sl-${idx}`}
          className="space-y-1 py-0.5 text-[10px]"
          style={{ color: w.enabled ? palette.onSurface : palette.outline }}
        >
          <div className="flex items-center justify-between">
            <span>{w.label}</span>
            <span className="font-mono font-semibold">{val}</span>
          </div>
          <div className="relative flex h-4 items-center">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: palette.surface }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  backgroundColor: w.enabled ? palette.primary : palette.outline,
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border shadow"
              style={{
                left: `${pct}%`,
                backgroundColor: w.enabled ? palette.primary : palette.outline,
                borderColor: palette.onPrimary,
              }}
            />
            <input
              type="range"
              min={w.min}
              max={w.max}
              step={w.step}
              value={val}
              disabled={!w.enabled}
              onChange={(e) => {
                const next = Number.parseInt(e.target.value, 10);
                setSliderOverrides((prev) => ({ ...prev, [w.actionId]: next }));
                pushAction(`UiAction(id=${w.actionId}) Slider "${w.label}" -> ${next}`);
              }}
              aria-label={w.label}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      );
    }

    if (w.kind === "Progress") {
      return (
        <div key={`pr-${idx}`} className="space-y-1">
          <div
            className="w-full overflow-hidden rounded-full"
            style={{
              height: `${w.height}px`,
              backgroundColor: palette.surfaceContainer,
            }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${w.valuePct}%`,
                backgroundColor: w.color ?? palette.primary,
                transitionDuration: `${w.animateMs}ms`,
              }}
            />
          </div>
          {w.showLabel ? (
            <div
              className="flex justify-between font-mono text-[9px]"
              style={{ color: palette.outline }}
            >
              <span>SRAM</span>
              <span>{w.valuePct}%</span>
            </div>
          ) : null}
        </div>
      );
    }

    if (w.kind === "Button") {
      const bg = !w.enabled ? palette.outline : (w.bgColor ?? palette.primary);
      return (
        <button
          key={`btn-${idx}`}
          type="button"
          disabled={!w.enabled}
          onClick={() =>
            pushAction(`UiAction(id=${w.actionId}) ElevatedButton "${w.label}" clicked`)
          }
          className="mt-1 inline-flex items-center justify-center rounded-md px-3 font-semibold text-[11px] cursor-pointer transition-transform active:scale-95 disabled:cursor-not-allowed"
          style={{
            height: `${w.height}px`,
            maxWidth: "100%",
            width: `${Math.min(w.width, displaySpec.width - 28)}px`,
            backgroundColor: bg,
            color: palette.onPrimary,
            boxShadow: w.focused ? `0 0 0 1.5px ${palette.onSurface}` : undefined,
            transitionDuration: `${w.animateMs}ms`,
          }}
        >
          {w.label}
        </button>
      );
    }

    if (w.kind === "ListTile") {
      const bg = w.selected ? palette.primary : palette.surface;
      const fg = w.selected
        ? palette.onPrimary
        : w.enabled
          ? palette.onSurface
          : palette.outline;
      return (
        <button
          key={`lt-${idx}`}
          type="button"
          onClick={() =>
            pushAction(`UiAction(id=${w.actionId}) ListTile "${w.title}" selected`)
          }
          className="flex w-full items-center justify-between rounded px-2 text-left cursor-pointer"
          style={{
            minHeight: w.dense ? "20px" : "28px",
            backgroundColor: bg,
            color: fg,
          }}
        >
          <div className="min-w-0">
            <div className="truncate text-[10px] font-semibold leading-tight">
              {w.title}
            </div>
            {w.subtitle && !w.dense ? (
              <div className="truncate text-[9px] opacity-80">{w.subtitle}</div>
            ) : null}
          </div>
          {w.trailingText ? (
            <span className="ml-2 shrink-0 font-mono text-[9px] opacity-90">
              {w.trailingText}
            </span>
          ) : null}
        </button>
      );
    }

    if (w.kind === "Chip") {
      if (!w.visible) return null;
      const c = toneColor(palette, w.tone);
      return (
        <span
          key={`chip-${idx}`}
          className="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-semibold"
          style={{
            backgroundColor: w.outlined ? "transparent" : c,
            color: w.outlined ? c : palette.onPrimary,
            border: w.outlined ? `1px solid ${c}` : undefined,
          }}
        >
          {w.label}
        </span>
      );
    }

    return (
      <div
        key={`txt-${idx}`}
        className="truncate font-mono leading-tight"
        style={{
          color: palette.onSurface,
          fontSize: `${w.scale * 10}px`,
          fontWeight: w.bold ? 700 : 400,
        }}
      >
        {w.content}
      </div>
    );
  };

  const activeBottomIdx =
    tabOverride !== null
      ? tabOverride
      : (parsed.bottomNav?.selectedIndex ?? 0);

  const scaleFactor =
    displaySpec.width <= 140 ? 2.4 : displaySpec.width <= 250 ? 1.55 : 1.35;
  const renderedWidth = Math.round(displaySpec.width * scaleFactor);
  const renderedHeight = Math.round(displaySpec.height * scaleFactor);
  const stripPixelTop = Math.round(stripOffset * scaleFactor);
  const stripPixelHeight = Math.max(12, Math.round(16 * scaleFactor));

  const bezelClass =
    displaySpec.key === "M5StackCardputer"
      ? "border-orange-500/80 bg-zinc-900"
      : displaySpec.key === "Ssd1306Oled"
        ? "border-sky-900 bg-[#0b1829]"
        : displaySpec.key === "M5StackCore2"
          ? "border-zinc-600 bg-zinc-950"
          : "border-zinc-700 bg-zinc-900";

  const showLiveDialog =
    overVSimulated || (parsed.dialog && parsed.dialog.visible && !dialogDismissed);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {UI_PLAYGROUND_PRESETS.map((preset) => {
            const active = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {locale === "zh" ? preset.titleZh : preset.titleEn}
              </button>
            );
          })}
        </div>

        <Button variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="size-3.5" />
          <span>{copy.resetBtn}</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <Card className="flex flex-col overflow-hidden lg:col-span-6">
          <CardHeader className="border-b border-border/70 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm">{copy.editorTitle}</CardTitle>
              <Badge variant="outline" className="font-mono text-[10px]">
                {parsed.preset}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{copy.editorHint}</p>

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
              <span className="font-medium text-muted-foreground mr-1">
                {copy.quickControlsLabel}:
              </span>
              {(["Auto", "Light", "Dark"] as UiThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleThemeQuickToggle(mode)}
                  className={`rounded border px-2 py-0.5 font-mono cursor-pointer ${
                    parsed.themeMode === mode
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  .{mode}
                </button>
              ))}
              <button
                type="button"
                onClick={handleAutoDimToggle}
                className={`rounded border px-2 py-0.5 cursor-pointer ${
                  parsed.autoDim
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {copy.autoDimLabel}: {parsed.autoDim ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={handleCenterTitleToggle}
                className={`rounded border px-2 py-0.5 cursor-pointer ${
                  parsed.appBar?.centerTitle
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {copy.centerTitleLabel}
              </button>
              <button
                type="button"
                onClick={() => handleOverlayToggle("SnackBar")}
                className={`rounded border px-2 py-0.5 cursor-pointer ${
                  parsed.snackBar?.visible
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {copy.snackBarLabel}
              </button>
              <button
                type="button"
                onClick={() => handleOverlayToggle("Dialog")}
                className={`rounded border px-2 py-0.5 cursor-pointer ${
                  parsed.dialog?.visible && !dialogDismissed
                    ? "border-amber-500/60 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {copy.dialogLabel}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-medium text-muted-foreground mr-1">
                {copy.accentColorLabel}:
              </span>
              {RGB565_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => handleAccentSwatch(sw.hex565, sw.label)}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] hover:border-primary cursor-pointer"
                >
                  <span
                    className="size-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: sw.css }}
                  />
                  <span>{sw.label}</span>
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col p-0 sm:p-0">
            <div className="relative min-h-[340px] flex-1 lg:min-h-[540px]">
              <BloodEditor
                value={code}
                onChange={setCode}
                locale={locale}
                className="absolute inset-0 h-full"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border/70 bg-muted/30 px-4 py-2.5 text-xs">
              <span className="font-medium text-muted-foreground">
                {copy.presetsLabel}:
              </span>
              {DISPLAY_PRESETS.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleSelectDisplayPreset(d.key)}
                  className={`rounded border px-2 py-0.5 font-mono text-[11px] cursor-pointer ${
                    parsed.preset === d.key
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {d.name} ({d.width}×{d.height})
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-4 lg:col-span-6">
          <Card>
            <CardHeader className="border-b border-border/70 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <MonitorSmartphone className="size-4 text-primary" />
                  <span>{copy.deviceTitle}</span>
                </CardTitle>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStripScanActive((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-mono cursor-pointer ${
                      stripScanActive
                        ? "border-cyan-500 bg-cyan-500/15 text-cyan-500"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Layers className="size-3" />
                    <span>{copy.stripScanLabel}</span>
                  </button>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {displaySpec.board}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-4">
              <div className="flex flex-col items-center justify-center rounded-xl border border-border/70 bg-zinc-950/95 p-3 sm:p-5">
                {displaySpec.key === "Ssd1306Oled" ? (
                  <div className="mb-2 flex items-center gap-3 font-mono text-[9px] text-amber-300">
                    {["GND", "VCC", "SCL", "SDA"].map((pin) => (
                      <span
                        key={pin}
                        className="flex flex-col items-center gap-0.5"
                      >
                        <span className="size-2 rounded-full border border-amber-400 bg-amber-300/40" />
                        <span>{pin}</span>
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="flex w-full items-center justify-center">
                  <div
                    className={`relative w-full rounded-2xl border-4 p-2 shadow-2xl sm:p-2.5 ${bezelClass}`}
                    style={{ maxWidth: `${Math.min(renderedWidth, 440) + 28}px` }}
                  >
                    <div
                      className="relative w-full overflow-hidden rounded-lg border border-zinc-800 select-none"
                      style={{
                        maxWidth: `${Math.min(renderedWidth, 440)}px`,
                        height: `${renderedHeight}px`,
                        backgroundColor: palette.surface,
                        color: palette.onSurface,
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col justify-between transition-opacity"
                        style={{
                          opacity:
                            dimmer.stage === "SleepOff"
                              ? 0.05
                              : dimmer.stage === "Dimmed"
                                ? 0.42
                                : 1,
                          transitionDuration: `${parsed.fadeMs}ms`,
                        }}
                      >
                        {parsed.appBar ? (
                          <div
                            className="flex shrink-0 items-center justify-between px-2"
                            style={{
                              height: `${Math.round(parsed.appBar.height * (scaleFactor * 0.82))}px`,
                              backgroundColor:
                                parsed.appBar.bgColor ?? palette.primary,
                              color: palette.onPrimary,
                            }}
                          >
                            <div className="flex items-center gap-1 min-w-0">
                              {parsed.appBar.showBack ? (
                                <button
                                  type="button"
                                  onClick={() => handleSwitchTab(0, "HUD", 10)}
                                  className="cursor-pointer"
                                  aria-label="Back"
                                >
                                  <ChevronLeft className="size-3.5 shrink-0" />
                                </button>
                              ) : null}
                              <span
                                className={`truncate text-[11px] font-bold ${
                                  parsed.appBar.centerTitle ? "mx-auto" : ""
                                }`}
                              >
                                {parsed.appBar.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 font-mono text-[9px]">
                              {parsed.appBar.showSramBadge ? (
                                <span className="rounded bg-black/20 px-1 py-0.5">
                                  {Math.round(parsed.estimatedUiSramBytes / 1024)}KB
                                </span>
                              ) : null}
                              {parsed.appBar.showBattery ? (
                                <Battery className="size-3.5" />
                              ) : null}
                            </div>
                          </div>
                        ) : null}

                        <div
                          className="relative flex-1 overflow-y-auto space-y-1.5"
                          style={{
                            padding: parsed.safeArea ? "6px 8px" : "3px 4px",
                            paddingBottom:
                              parsed.fab?.visible || parsed.snackBar?.visible
                                ? "32px"
                                : parsed.safeArea
                                  ? "8px"
                                  : "4px",
                          }}
                        >
                          {parsed.bottomNav && activeBottomIdx === 1 ? (
                            <div
                              className="space-y-1.5 rounded-md border p-2"
                              style={{
                                backgroundColor: palette.surfaceContainer,
                                borderColor: palette.outline,
                              }}
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold">
                                <span>Live Pin Telemetry</span>
                                <span
                                  className="font-mono text-[9px]"
                                  style={{ color: palette.success }}
                                >
                                  3.30V MAX
                                </span>
                              </div>
                              <div
                                className="flex items-center justify-between rounded px-2 py-1 text-[10px]"
                                style={{ backgroundColor: palette.surface }}
                              >
                                <span>GPIO38 · SPI2_BL</span>
                                <span className="font-mono">
                                  3.29V · {dimmer.brightnessPct}%
                                </span>
                              </div>
                              <div
                                className="flex items-center justify-between rounded px-2 py-1 text-[10px]"
                                style={{ backgroundColor: palette.surface }}
                              >
                                <span>GPIO18 · BH1750</span>
                                <span className="font-mono">{lux} lux</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setOverVSimulated(true);
                                  pushAction(
                                    "FaultDetected(.OverVoltage) GPIO5=4.95V -> Safety Dialog",
                                  );
                                }}
                                className="w-full rounded px-2 py-1 text-[10px] font-semibold cursor-pointer"
                                style={{
                                  backgroundColor: palette.error,
                                  color: palette.onPrimary,
                                }}
                              >
                                {copy.triggerOverVBtn}
                              </button>
                            </div>
                          ) : parsed.bottomNav && activeBottomIdx === 2 ? (
                            <div
                              className="space-y-1.5 rounded-md border p-2 text-[10px]"
                              style={{
                                backgroundColor: palette.surfaceContainer,
                                borderColor: palette.outline,
                              }}
                            >
                              <div className="font-bold">Display &amp; Power State</div>
                              <div className="flex items-center justify-between">
                                <span>ThemeMode</span>
                                <span className="font-mono font-semibold">
                                  .{parsed.themeMode} → .{resolvedTheme}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>Lux Hysteresis</span>
                                <span className="font-mono">
                                  {parsed.luxThreshold} ± 25 lux
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>Idle Dim / Sleep</span>
                                <span className="font-mono">
                                  {Math.round(parsed.idleDimMs / 1000)}s /{" "}
                                  {Math.round(parsed.idleSleepMs / 1000)}s
                                </span>
                              </div>
                            </div>
                          ) : (
                            <>
                              {parsed.cards.map((card, cIdx) => {
                                if (!card.visible) return null;
                                return (
                                  <div
                                    key={`card-${cIdx}`}
                                    className="space-y-1"
                                    style={{
                                      borderRadius: `${card.radius}px`,
                                      backgroundColor:
                                        card.bgColor ??
                                        palette.surfaceContainer,
                                      border: card.outlined
                                        ? `1px solid ${palette.outline}`
                                        : undefined,
                                      padding: displaySpec.mono
                                        ? "4px 6px"
                                        : "6px 8px",
                                    }}
                                  >
                                    {card.title ? (
                                      <div
                                        className="text-[10px] font-bold tracking-tight"
                                        style={{ color: palette.onSurface }}
                                      >
                                        {card.title}
                                      </div>
                                    ) : null}
                                    <div className="space-y-1">
                                      {card.children.map((w, wIdx) =>
                                        renderWidget(w, wIdx),
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {parsed.standaloneWidgets.map((w, idx) =>
                                renderWidget(w, idx + 100),
                              )}
                            </>
                          )}
                        </div>

                        {parsed.bottomNav ? (
                          <div
                            className="grid shrink-0 border-t"
                            style={{
                              gridTemplateColumns: `repeat(${parsed.bottomNav.items.length}, minmax(0, 1fr))`,
                              height: `${Math.round(parsed.bottomNav.height * (scaleFactor * 0.85))}px`,
                              backgroundColor: palette.surfaceContainer,
                              borderColor: palette.outline,
                            }}
                          >
                            {parsed.bottomNav.items.map((item, idx) => {
                              const selected = idx === activeBottomIdx;
                              const activeColor =
                                parsed.bottomNav?.indicatorColor ??
                                palette.primary;
                              return (
                                <button
                                  key={`${item.label}-${idx}`}
                                  type="button"
                                  onClick={() =>
                                    handleSwitchTab(idx, item.label, item.actionId)
                                  }
                                  className="relative flex items-center justify-center gap-1 text-[10px] font-medium cursor-pointer"
                                  style={{
                                    color: selected
                                      ? activeColor
                                      : palette.outline,
                                  }}
                                >
                                  {selected ? (
                                    <span
                                      className="absolute top-0 left-2 right-2 h-0.5 rounded-full"
                                      style={{ backgroundColor: activeColor }}
                                    />
                                  ) : null}
                                  <SmallIcon name={item.icon} className="size-3" />
                                  {parsed.bottomNav?.showLabels ? (
                                    <span>{item.label}</span>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>

                      {stripScanActive ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 right-0 border-y border-cyan-400/90 bg-cyan-400/20 flex items-center justify-end pr-2 font-mono text-[9px] text-cyan-200 transition-all duration-150"
                          style={{
                            top: `${stripPixelTop}px`,
                            height: `${stripPixelHeight}px`,
                          }}
                        >
                          DMA Strip y={stripOffset}..{Math.min(displaySpec.height, stripOffset + 16)} ({(parsed.stripBytes / 1024).toFixed(1)}KB)
                        </div>
                      ) : null}

                      {parsed.fab && parsed.fab.visible && !showLiveDialog ? (
                        <button
                          type="button"
                          onClick={() =>
                            pushAction(
                              `UiAction(id=${parsed.fab?.actionId}) FAB (.${parsed.fab?.icon}) pressed`,
                            )
                          }
                          className="absolute right-2 flex items-center justify-center rounded-full shadow-lg cursor-pointer transition-transform active:scale-90"
                          style={{
                            bottom: parsed.bottomNav ? "34px" : "8px",
                            width: `${parsed.fab.size}px`,
                            height: `${parsed.fab.size}px`,
                            backgroundColor:
                              parsed.fab.bgColor ?? palette.primary,
                            color: palette.onPrimary,
                          }}
                        >
                          <SmallIcon name={parsed.fab.icon} className="size-3.5" />
                        </button>
                      ) : null}

                      {parsed.snackBar && parsed.snackBar.visible ? (
                        <div
                          className="absolute left-2 right-2 rounded px-2.5 py-1 text-[10px] font-medium shadow"
                          style={{
                            bottom: parsed.bottomNav ? "34px" : "8px",
                            backgroundColor: toneColor(
                              palette,
                              parsed.snackBar.tone,
                            ),
                            color: palette.onPrimary,
                          }}
                        >
                          {parsed.snackBar.message}
                        </div>
                      ) : null}

                      {showLiveDialog ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-3">
                          <div
                            className="w-full max-w-[260px] rounded-lg border p-3 shadow-xl space-y-2"
                            style={{
                              backgroundColor: palette.surfaceContainer,
                              borderColor: overVSimulated
                                ? palette.error
                                : palette.primary,
                              color: palette.onSurface,
                            }}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold">
                              <AlertTriangle
                                className="size-3.5 shrink-0"
                                style={{
                                  color: overVSimulated
                                    ? palette.error
                                    : palette.primary,
                                }}
                              />
                              <span>
                                {overVSimulated
                                  ? "Over-Voltage Guard"
                                  : parsed.dialog?.title}
                              </span>
                            </div>
                            <p className="text-[10px] leading-relaxed opacity-90">
                              {overVSimulated
                                ? "GPIO5 measured 4.95V (> 3.30V). Cut rail immediately?"
                                : parsed.dialog?.message}
                            </p>
                            <div className="flex justify-end gap-2 pt-1">
                              {(overVSimulated || parsed.dialog?.cancelLabel) ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOverVSimulated(false);
                                    setDialogDismissed(true);
                                    pushAction("Dialog dismissed");
                                  }}
                                  className="rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                                  style={{ color: palette.outline }}
                                >
                                  {overVSimulated
                                    ? "HOLD"
                                    : parsed.dialog?.cancelLabel}
                                </button>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => {
                                  setOverVSimulated(false);
                                  setDialogDismissed(true);
                                  pushAction(
                                    overVSimulated
                                      ? "UiAction(id=99) Over-Voltage Relay CUTOFF"
                                      : `Dialog confirmed ("${parsed.dialog?.confirmLabel}")`,
                                  );
                                }}
                                className="rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                                style={{
                                  backgroundColor: overVSimulated
                                    ? palette.error
                                    : palette.primary,
                                  color: palette.onPrimary,
                                }}
                              >
                                {overVSimulated
                                  ? "CUTOFF"
                                  : parsed.dialog?.confirmLabel}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {dimmer.stage === "SleepOff" ? (
                        <button
                          type="button"
                          onClick={() => pushAction("InputEvent -> Wake from SleepOff")}
                          className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/80 text-zinc-300 text-xs font-mono cursor-pointer"
                        >
                          <Moon className="size-4" />
                          <span>SleepOff · 0% PWM</span>
                          <span className="text-[10px] text-zinc-400">
                            {copy.wakeBtn}
                          </span>
                        </button>
                      ) : null}
                    </div>

                    {displaySpec.key === "M5StackCore2" ? (
                      <div className="mt-2 flex items-center justify-around px-6">
                        {["A", "B", "C"].map((dot, idx) => (
                          <button
                            key={dot}
                            type="button"
                            onClick={() =>
                              handleSwitchTab(
                                idx,
                                parsed.bottomNav?.items[idx]?.label ?? dot,
                                10 + idx,
                              )
                            }
                            className="size-4 rounded-full border border-rose-500/80 text-[8px] font-mono text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                            title={`M5 Core2 Touch ${dot}`}
                          >
                            {dot}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {displaySpec.key === "M5StackCardputer" ? (
                      <div className="mt-2 flex items-center justify-between rounded bg-zinc-800/90 px-2 py-1 font-mono text-[8px] text-zinc-400">
                        <span>M5 CARDPUTER KB</span>
                        <div className="flex gap-1">
                          {["Tab", "Opt", "OK"].map((k, idx) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() =>
                                handleSwitchTab(
                                  idx,
                                  parsed.bottomNav?.items[idx]?.label ?? k,
                                  10 + idx,
                                )
                              }
                              className="rounded border border-zinc-600 bg-zinc-900 px-1.5 py-0.5 text-zinc-200 hover:border-orange-400 cursor-pointer"
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {displaySpec.key === "LilygoTDisplayS3" ? (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const count = parsed.bottomNav?.items.length ?? 3;
                          const nextIdx = (activeBottomIdx + 1) % count;
                          handleSwitchTab(
                            nextIdx,
                            parsed.bottomNav?.items[nextIdx]?.label ?? "Tab",
                            10 + nextIdx,
                          );
                        }}
                        className="rounded-r border border-l-0 border-zinc-600 bg-zinc-800 px-1.5 py-2 font-mono text-[8px] text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                        title="LILYGO KEY (GPIO14)"
                      >
                        KEY
                      </button>
                      <button
                        type="button"
                        onClick={() => pushAction("InputEvent.ButtonPress(BOOT GPIO0)")}
                        className="rounded-r border border-l-0 border-zinc-600 bg-zinc-800 px-1.5 py-2 font-mono text-[8px] text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                        title="LILYGO BOOT (GPIO0)"
                      >
                        BOOT
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className="mt-2 font-mono text-[10px] text-zinc-400">
                  {displaySpec.name} · {displaySpec.width}×{displaySpec.height} ·{" "}
                  {copy.hwBtnHint}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border/70 bg-muted/25 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      {resolvedTheme === "Light" ? (
                        <Sun className="size-3.5 text-amber-500" />
                      ) : (
                        <Moon className="size-3.5 text-indigo-400" />
                      )}
                      <span>{copy.luxLabel}</span>
                    </span>
                    <span className="font-mono font-semibold">{lux} lux</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={400}
                    step={5}
                    value={lux}
                    onChange={(e) => setLux(Number.parseInt(e.target.value, 10))}
                    aria-label={copy.luxLabel}
                    className="w-full cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                    <span>
                      {copy.themeResolvedLabel}: .{resolvedTheme}
                    </span>
                    <span>mode: .{parsed.themeMode}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-border/70 bg-muted/25 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Zap className="size-3.5 text-primary" />
                      <span>{copy.idleLabel}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!autoIdlePlaying && idleSec >= 65) setIdleSec(0);
                          setAutoIdlePlaying((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium hover:border-primary cursor-pointer"
                      >
                        {autoIdlePlaying ? (
                          <Pause className="size-2.5" />
                        ) : (
                          <Play className="size-2.5" />
                        )}
                        <span>
                          {autoIdlePlaying ? copy.pauseIdleBtn : copy.playIdleBtn}
                        </span>
                      </button>
                      <span className="font-mono font-semibold">{idleSec}s</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={70}
                    step={1}
                    value={idleSec}
                    onChange={(e) => {
                      setAutoIdlePlaying(false);
                      setIdleSec(Number.parseInt(e.target.value, 10));
                    }}
                    aria-label={copy.idleLabel}
                    className="w-full cursor-pointer accent-primary"
                  />
                  <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                    <span>
                      {copy.dimStageLabel}: .{dimmer.stage} ({dimmer.brightnessPct}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => pushAction("Manual Touch Wake -> 90% PWM")}
                      className="text-primary hover:underline cursor-pointer"
                    >
                      {copy.wakeBtn}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border/70 bg-card p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>{copy.boardBudgetTitle}</span>
                  <span className="font-mono text-[11px] text-primary">
                    UI {(parsed.estimatedUiSramBytes / 1024).toFixed(1)} KB (Strip{" "}
                    {(parsed.stripBytes / 1024).toFixed(1)} KB)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {boardBudgets.map((b) => (
                    <div
                      key={b.boardName}
                      className="rounded-md border border-border/70 bg-muted/20 p-2 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold">
                        <span>{b.boardName}</span>
                        {b.ok ? (
                          <CheckCircle2 className="size-3 text-emerald-500" />
                        ) : (
                          <XCircle className="size-3 text-red-500" />
                        )}
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${
                            b.ok ? "bg-emerald-500" : "bg-red-500"
                          }`}
                          style={{ width: `${Math.min(100, b.pct)}%` }}
                        />
                      </div>
                      <div className="font-mono text-[9px] text-muted-foreground">
                        {b.ok ? `${b.pct}%` : "OVERFLOW"}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {copy.sramBudgetNote}
                </p>
              </div>

              <div className="rounded-lg border border-border/70 bg-zinc-950 text-zinc-200 overflow-hidden">
                <div className="flex border-b border-zinc-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setInspectorTab("draw")}
                    className={`px-3 py-1.5 font-mono cursor-pointer ${
                      inspectorTab === "draw"
                        ? "bg-zinc-900 text-white border-b-2 border-primary"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {copy.drawListTab} ({parsed.drawCommands.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab("events")}
                    className={`px-3 py-1.5 font-mono cursor-pointer ${
                      inspectorTab === "events"
                        ? "bg-zinc-900 text-white border-b-2 border-primary"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {copy.eventsTab} ({actionLog.length})
                  </button>
                </div>
                <div className="max-h-32 overflow-auto p-3 font-mono text-[11px] leading-5">
                  {inspectorTab === "draw" ? (
                    parsed.drawCommands.map((cmd, i) => (
                      <div key={i} className="text-zinc-300">
                        <span className="mr-2 text-zinc-600">{i + 1}.</span>
                        {cmd}
                      </div>
                    ))
                  ) : actionLog.length === 0 ? (
                    <div className="text-zinc-500">{copy.noEvents}</div>
                  ) : (
                    actionLog.map((ev, i) => (
                      <div key={i} className="text-emerald-400">
                        {ev}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
