import { useEffect, useMemo, useState } from "react";
import {
  Battery,
  Bolt,
  ChevronLeft,
  Cpu,
  Home,
  MemoryStick,
  MonitorSmartphone,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Terminal,
  Wifi,
  Zap,
} from "lucide-react";
import { BloodEditor } from "@/components/BloodEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Locale } from "@/data/content";
import {
  DISPLAY_PRESETS,
  UI_PLAYGROUND_COPY,
  UI_PLAYGROUND_PRESETS,
  parseUiBloodCode,
  resolveAutoTheme,
  resolveDimmerState,
  type DisplayPresetKey,
  type ParsedWidget,
  type UiResolvedBrightness,
  type UiSemanticTone,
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
      return <Bolt className={cls} />;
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
  const [resolvedTheme, setResolvedTheme] = useState<UiResolvedBrightness>("Dark");
  const [switchOverrides, setSwitchOverrides] = useState<Record<number, boolean>>({});
  const [sliderOverrides, setSliderOverrides] = useState<Record<number, number>>({});
  const [tabOverride, setTabOverride] = useState<number | null>(null);
  const [dialogDismissed, setDialogDismissed] = useState<boolean>(false);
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

  useEffect(() => {
    setResolvedTheme((prev) =>
      resolveAutoTheme(parsed.themeMode, lux, parsed.luxThreshold, prev),
    );
  }, [parsed.themeMode, parsed.luxThreshold, lux]);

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
    setIdleSec(0);
    setActionLog((prev) => [entry, ...prev].slice(0, 12));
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
    setIdleSec(0);
    setActionLog([]);
  };

  const handleSelectDisplayPreset = (key: DisplayPresetKey) => {
    const nextCode = code.replace(
      /from_preset\(\s*\.[A-Za-z0-9_]+\s*\)/,
      `from_preset(.${key})`,
    );
    setCode(nextCode);
    pushAction(`DisplaySpec -> .${key}`);
  };

  const handleReset = () => {
    setCode(activePreset.code);
    setSwitchOverrides({});
    setSliderOverrides({});
    setTabOverride(null);
    setDialogDismissed(false);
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
              className="inline-block size-3 rounded-full transition-transform"
              style={{
                backgroundColor: palette.onPrimary,
                transform: checked ? "translateX(15px)" : "translateX(2px)",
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
            className="h-1.5 w-full cursor-pointer accent-current"
            style={{
              color: w.enabled ? palette.primary : palette.outline,
              background: `linear-gradient(to right, ${palette.primary} ${pct}%, ${palette.surface} ${pct}%)`,
            }}
          />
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

  const scaleFactor = displaySpec.width <= 140 ? 2.4 : displaySpec.width <= 250 ? 1.55 : 1.35;
  const renderedWidth = Math.round(displaySpec.width * scaleFactor);
  const renderedHeight = Math.round(displaySpec.height * scaleFactor);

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

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-6">
          <CardHeader className="border-b border-border/70 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm">{copy.editorTitle}</CardTitle>
              <Badge variant="outline" className="font-mono text-[10px]">
                {parsed.preset}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{copy.editorHint}</p>
          </CardHeader>
          <CardContent className="p-0">
            <BloodEditor value={code} onChange={setCode} locale={locale} />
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

        <div className="space-y-4 lg:col-span-6">
          <Card>
            <CardHeader className="border-b border-border/70 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <MonitorSmartphone className="size-4 text-primary" />
                  <span>{copy.deviceTitle}</span>
                </CardTitle>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {displaySpec.board}
                  </Badge>
                  <Badge variant="success" className="font-mono text-[10px]">
                    {copy.sramSafe}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-5">
              <div className="flex flex-col items-center justify-center rounded-xl border border-border/70 bg-zinc-950/90 p-5">
                <div
                  className="relative rounded-2xl border-4 border-zinc-700 bg-zinc-900 p-2.5 shadow-2xl"
                  style={{ maxWidth: "100%" }}
                >
                  <div
                    className="relative overflow-hidden rounded-lg border border-zinc-800 select-none"
                    style={{
                      width: `${Math.min(renderedWidth, 440)}px`,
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
                              <ChevronLeft className="size-3.5 shrink-0" />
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
                        style={{ padding: parsed.safeArea ? "6px 8px" : "3px 4px" }}
                      >
                        {parsed.cards.map((card, cIdx) => {
                          if (!card.visible) return null;
                          return (
                            <div
                              key={`card-${cIdx}`}
                              className="space-y-1"
                              style={{
                                borderRadius: `${card.radius}px`,
                                backgroundColor:
                                  card.bgColor ?? palette.surfaceContainer,
                                border: card.outlined
                                  ? `1px solid ${palette.outline}`
                                  : undefined,
                                padding: displaySpec.mono ? "4px 6px" : "6px 8px",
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
                                onClick={() => {
                                  setTabOverride(idx);
                                  pushAction(
                                    `UiAction(id=${item.actionId}) BottomNav -> "${item.label}"`,
                                  );
                                }}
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

                    {parsed.fab && parsed.fab.visible ? (
                      <button
                        type="button"
                        onClick={() =>
                          pushAction(
                            `UiAction(id=${parsed.fab?.actionId}) FAB (.${parsed.fab?.icon}) pressed`,
                          )
                        }
                        className="absolute right-2.5 flex items-center justify-center rounded-full shadow-lg cursor-pointer transition-transform active:scale-90"
                        style={{
                          bottom: parsed.bottomNav ? "38px" : "10px",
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

                    {parsed.dialog && parsed.dialog.visible && !dialogDismissed ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-3">
                        <div
                          className="w-full max-w-[260px] rounded-lg border p-3 shadow-xl space-y-2"
                          style={{
                            backgroundColor: palette.surfaceContainer,
                            borderColor: palette.primary,
                            color: palette.onSurface,
                          }}
                        >
                          <div className="text-xs font-bold">
                            {parsed.dialog.title}
                          </div>
                          <p className="text-[10px] leading-relaxed opacity-90">
                            {parsed.dialog.message}
                          </p>
                          <div className="flex justify-end gap-2 pt-1">
                            {parsed.dialog.cancelLabel ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDialogDismissed(true);
                                  pushAction("Dialog cancelled");
                                }}
                                className="rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                                style={{ color: palette.outline }}
                              >
                                {parsed.dialog.cancelLabel}
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => {
                                setDialogDismissed(true);
                                pushAction(
                                  `Dialog confirmed ("${parsed.dialog?.confirmLabel}")`,
                                );
                              }}
                              className="rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                              style={{
                                backgroundColor: palette.primary,
                                color: palette.onPrimary,
                              }}
                            >
                              {parsed.dialog.confirmLabel}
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
                    <span>{copy.themeResolvedLabel}: .{resolvedTheme}</span>
                    <span>mode: .{parsed.themeMode}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-border/70 bg-muted/25 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Zap className="size-3.5 text-primary" />
                      <span>{copy.idleLabel}</span>
                    </span>
                    <span className="font-mono font-semibold">{idleSec}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={70}
                    step={1}
                    value={idleSec}
                    onChange={(e) =>
                      setIdleSec(Number.parseInt(e.target.value, 10))
                    }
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

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-border/70 bg-card p-2">
                  <div className="font-mono text-sm font-bold text-primary">
                    {(parsed.stripBytes / 1024).toFixed(1)} KB
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {copy.stripRamLabel}
                  </div>
                </div>
                <div className="rounded-lg border border-border/70 bg-card p-2">
                  <div className="font-mono text-sm font-bold text-foreground">
                    {(parsed.estimatedUiSramBytes / 1024).toFixed(1)} KB
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {copy.totalUiRamLabel}
                  </div>
                </div>
                <div className="rounded-lg border border-border/70 bg-card p-2">
                  <div className="font-mono text-sm font-bold text-emerald-500">
                    {dimmer.brightnessPct}%
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {copy.backlightLabel}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground">
                {copy.sramBudgetNote}
              </p>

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
