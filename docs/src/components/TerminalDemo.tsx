import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Gauge,
  Play,
  RefreshCw,
  RotateCcw,
  TerminalSquare,
  Wifi,
} from "lucide-react";
import { BloodEditor } from "@/components/BloodEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BOARD_SPECS, type Locale } from "@/data/content";
import {
  SANDBOX_BOARDS,
  SANDBOX_PRESETS,
  executeSandboxCode,
  formatBytesHuman,
  formatVoltageV,
  generateRunId,
  type SandboxBoardKey,
} from "@/lib/sandbox";

interface TerminalDemoProps {
  locale: Locale;
}

const QUICK_BOARDS: SandboxBoardKey[] = [
  "Esp8266",
  "Esp32",
  "Esp32C3",
  "ArduinoUno",
  "RaspberryPiPico",
  "Attiny85",
];

export function TerminalDemo({ locale }: TerminalDemoProps) {
  const [presetId, setPresetId] = useState(SANDBOX_PRESETS[0].id);
  const [boardKey, setBoardKey] = useState<SandboxBoardKey>(SANDBOX_PRESETS[0].board);
  const [code, setCode] = useState(SANDBOX_PRESETS[0].code);
  const [activeTab, setActiveTab] = useState("logs");
  const [revision, setRevision] = useState(1);
  const [runId, setRunId] = useState(() => generateRunId());
  const [uploadAction, setUploadAction] = useState<"reload" | "restart" | undefined>(undefined);

  const result = useMemo(
    () => executeSandboxCode(code, boardKey, revision, locale, runId, uploadAction),
    [code, boardKey, revision, locale, runId, uploadAction]
  );

  const faultLines = useMemo(
    () => result.faults.map((f) => f.line),
    [result.faults]
  );

  const selectPreset = (id: string) => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(preset.id);
    setBoardKey(preset.board);
    setCode(preset.code);
    setRevision(1);
    setUploadAction(undefined);
    setRunId(generateRunId());
    if (preset.id === "overflow-20mb" || preset.id === "overvoltage-alert") {
      setActiveTab("guard");
    } else {
      setActiveTab("logs");
    }
  };

  const handleRun = () => {
    const nextRun = generateRunId();
    setUploadAction(undefined);
    setRunId(nextRun);
    const next = executeSandboxCode(code, boardKey, revision, locale, nextRun);
    if (next.faults.length > 0) {
      setActiveTab("guard");
    }
  };

  const handleHotReload = () => {
    const nextRev = revision + 1;
    setRevision(nextRev);
    setUploadAction("reload");
    const next = executeSandboxCode(code, boardKey, nextRev, locale, runId, "reload");
    setActiveTab(next.uploadBlocked ? "guard" : "logs");
  };

  const handleHotRestart = () => {
    const nextRev = revision + 1;
    const nextRun = generateRunId();
    setRevision(nextRev);
    setRunId(nextRun);
    setUploadAction("restart");
    const next = executeSandboxCode(code, boardKey, nextRev, locale, nextRun, "restart");
    setActiveTab(next.uploadBlocked ? "guard" : "logs");
  };

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg">
      <CardHeader className="space-y-3 border-b border-border/80 bg-muted/35 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border/80 bg-background/70 p-1">
            {SANDBOX_PRESETS.map((preset) => {
              const active = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-secondary text-foreground shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {locale === "zh" ? preset.labelZh : preset.labelEn}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={handleRun}>
              <Play className="size-3.5" />
              {locale === "zh" ? "沙盒运行" : "Run Sandbox"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleHotReload}>
              <RefreshCw className="size-3.5" />
              {locale === "zh" ? "r 热重载" : "r Hot Reload"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleHotRestart}>
              <RotateCcw className="size-3.5" />
              {locale === "zh" ? "R 热重启" : "R Hot Restart"}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground mr-1">
              {locale === "zh" ? "目标模拟开发板：" : "Target Board:"}
            </span>
            {QUICK_BOARDS.map((key) => {
              const b = SANDBOX_BOARDS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setBoardKey(key);
                    setUploadAction(undefined);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-mono transition-colors cursor-pointer ${
                    boardKey === key
                      ? "border-primary bg-primary/15 text-foreground font-semibold"
                      : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
            <select
              aria-label={
                locale === "zh" ? "选择目标开发板" : "Select target board"
              }
              value={boardKey}
              onChange={(e) => {
                setBoardKey(e.target.value as SandboxBoardKey);
                setUploadAction(undefined);
              }}
              className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-mono text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {BOARD_SPECS.map((board) => (
                <option key={board.key} value={board.key}>
                  {board.name} ({board.sram} / {board.flash})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono">
              run: {result.runId}
            </Badge>
            <Badge variant="outline" className="font-mono">
              {formatVoltageV(result.board.logicVoltageMv)} · {formatBytesHuman(result.board.sramBytes)} SRAM · {formatBytesHuman(result.board.flashBytes)} Flash
            </Badge>
            <Badge variant={result.faults.length > 0 ? "danger" : "success"} className="font-mono">
              {result.uploadBlocked
                ? locale === "zh"
                  ? "烧录已拦截"
                  : "Upload Blocked"
                : locale === "zh"
                  ? `版本 #${result.revision}`
                  : `Rev #${result.revision}`}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="border-b border-border bg-zinc-50 text-zinc-900 dark:bg-[#0c0e14] dark:text-zinc-100">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-zinc-100/90 px-4 py-2.5 dark:border-zinc-800/90 dark:bg-[#12151f]">
            <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200 font-mono">
              <TerminalSquare className="size-3.5 text-primary" />
              <span>sandbox.blood</span>
              <Badge variant="secondary" className="font-mono text-[10px] py-0">
                Blood
              </Badge>
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {locale === "zh"
                ? "可直接修改电压（如 4950）或 Flash（如 20971520）并点击运行"
                : "Edit voltage (e.g. 4950) or Flash bytes (e.g. 20971520) and click Run"}
            </span>
          </div>
          <BloodEditor
            value={code}
            onChange={setCode}
            faultLines={faultLines}
            locale={locale}
          />
        </div>

        <div className="p-4 sm:p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
              <TabsTrigger value="logs">
                <Activity className="size-3.5" />
                {locale === "zh" ? "串口日志" : "Serial Logs"}
                <span className="ml-1 text-[11px] text-muted-foreground">({result.logs.length})</span>
              </TabsTrigger>
              <TabsTrigger value="hardware">
                <Cpu className="size-3.5" />
                {locale === "zh" ? "硬件表视图 (t)" : "HW Table (t)"}
                <span className="ml-1 text-[11px] text-muted-foreground">({result.pins.length})</span>
              </TabsTrigger>
              <TabsTrigger value="wifi">
                <Wifi className="size-3.5" />
                {locale === "zh" ? "WiFi 扫描" : "WiFi Scan"}
                <span className="ml-1 text-[11px] text-muted-foreground">({result.wifiNetworks.length})</span>
              </TabsTrigger>
              <TabsTrigger value="memory">
                <Gauge className="size-3.5" />
                {locale === "zh" ? "内存汇总 (m)" : "Memory (m)"}
              </TabsTrigger>
              <TabsTrigger value="guard">
                <AlertTriangle className="size-3.5" />
                {locale === "zh" ? "防护告警" : "Guard"}
                {result.faults.length > 0 && (
                  <Badge variant="danger" className="ml-1 px-1.5 py-0 text-[10px]">
                    {result.faults.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="logs">
              <div className="rounded-xl border border-border bg-zinc-50 font-mono text-xs text-zinc-800 overflow-hidden dark:border-zinc-800 dark:bg-[#0c0e14] dark:text-zinc-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-zinc-100/90 px-4 py-2 text-zinc-600 dark:border-zinc-800/90 dark:bg-[#12151f] dark:text-zinc-400">
                  <span>
                    [{result.runId}] {result.board.name} ({result.board.arch}) · rev #{result.revision}
                  </span>
                  <span>
                    {locale === "zh"
                      ? `峰值内存 ${formatBytesHuman(result.peakSram)} / ${formatBytesHuman(result.board.sramBytes)}`
                      : `Peak SRAM ${formatBytesHuman(result.peakSram)} / ${formatBytesHuman(result.board.sramBytes)}`}
                  </span>
                </div>
                {result.logs.length === 0 ? (
                  <div className="p-4 text-zinc-500">
                    {locale === "zh"
                      ? "当前代码中没有 ingest_line 调用。"
                      : "No ingest_line calls found in sandbox code."}
                  </div>
                ) : (
                  <div className="divide-y divide-border/70 dark:divide-zinc-800/60">
                    {result.logs.map((row) => {
                      const ramPct = Math.floor((row.sram * 100) / result.board.sramBytes);
                      const flashPct = Math.floor((row.flash * 100) / result.board.flashBytes);
                      const ramLabel = locale === "zh" ? "内存" : "RAM";
                      const flashLabel = locale === "zh" ? "闪存" : "FLASH";
                      const sramSign = row.sramDelta >= 0 ? `+${row.sramDelta}B` : `${row.sramDelta}B`;
                      const flashSign = row.flashDelta >= 0 ? `+${row.flashDelta}B` : `${row.flashDelta}B`;
                      return (
                        <div
                          key={`${row.seq}-${row.ms}`}
                          className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between hover:bg-zinc-100/80 dark:hover:bg-zinc-900/50"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="text-zinc-500">
                              #{row.seq} {row.ms}ms
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                row.level === "INFO"
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : row.level === "WARN" || row.level === "ERROR"
                                    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                    : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                              }`}
                            >
                              {row.level}
                            </span>
                            <span className="text-zinc-500 dark:text-zinc-400">{row.source}</span>
                            <span className="text-zinc-900 dark:text-zinc-100 break-all">{row.message}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0 text-[11px]">
                            <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-800 dark:text-amber-300">
                              {ramLabel} {row.sram}/{result.board.sramBytes}B ({ramPct}%) {sramSign}
                            </span>
                            <span className="rounded bg-zinc-200/80 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              {flashLabel} {formatBytesHuman(row.flash)} ({flashPct}%) {flashSign}
                            </span>
                            {row.highMem && (
                              <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-red-700 dark:bg-red-500/20 dark:text-red-300 font-semibold">
                                {locale === "zh" ? "高内存告警" : "HIGH-MEM"}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="hardware">
              <div className="rounded-xl border border-border overflow-hidden">
                {result.pins.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    {locale === "zh"
                      ? "在编辑器中调用 s.record_pin_telemetry(...) 以查看实时引脚遥测表。"
                      : "Call s.record_pin_telemetry(...) in the editor to inspect live pin telemetry."}
                  </div>
                ) : (
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>{locale === "zh" ? "引脚" : "PIN"}</TableHead>
                        <TableHead>{locale === "zh" ? "PIO/外设" : "PIO/PERIPH"}</TableHead>
                        <TableHead>PID</TableHead>
                        <TableHead>{locale === "zh" ? "模式" : "MODE"}</TableHead>
                        <TableHead>{locale === "zh" ? "电压" : "VOLTAGE"}</TableHead>
                        <TableHead>{locale === "zh" ? "电流" : "CURRENT"}</TableHead>
                        <TableHead>{locale === "zh" ? "信号" : "SIGNAL"}</TableHead>
                        <TableHead>{locale === "zh" ? "内存" : "RAM"}</TableHead>
                        <TableHead>{locale === "zh" ? "源码位置" : "SOURCE"}</TableHead>
                        <TableHead>{locale === "zh" ? "状态" : "STATUS"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.pins.map((row) => (
                        <TableRow key={row.pin}>
                          <TableCell className="font-mono font-semibold">{row.pin}</TableCell>
                          <TableCell className="font-mono text-xs">{row.pio}</TableCell>
                          <TableCell className="font-mono text-xs">{row.pid}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-mono">
                              {row.mode}
                            </Badge>
                          </TableCell>
                          <TableCell
                            className={`font-mono ${
                              row.overVoltage
                                ? "text-red-500 font-semibold"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {row.voltageV}
                          </TableCell>
                          <TableCell className="font-mono">{row.currentMa}mA</TableCell>
                          <TableCell className="font-mono text-xs">{row.signal}</TableCell>
                          <TableCell className="font-mono text-xs">{row.ramBytes}B</TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {row.source}
                          </TableCell>
                          <TableCell>
                            <Badge variant={row.overVoltage ? "danger" : "success"}>
                              {row.overVoltage
                                ? locale === "zh"
                                  ? "过压危险"
                                  : "OVER-V!"
                                : locale === "zh"
                                  ? "正常"
                                  : "OK"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </TabsContent>

            <TabsContent value="wifi">
              <div className="rounded-xl border border-border overflow-hidden">
                {result.wifiNetworks.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    {locale === "zh"
                      ? "切换到 ESP8266 WiFi 扫描器模板，或在代码中调用 WifiRadio.scan_networks()。"
                      : "Select the ESP8266 WiFi Scanner preset or call WifiRadio.scan_networks() in the editor."}
                  </div>
                ) : (
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>SSID</TableHead>
                        <TableHead>BSSID</TableHead>
                        <TableHead>{locale === "zh" ? "信道" : "CH"}</TableHead>
                        <TableHead>RSSI</TableHead>
                        <TableHead>{locale === "zh" ? "信号" : "SIGNAL"}</TableHead>
                        <TableHead>{locale === "zh" ? "加密方式" : "AUTH"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.wifiNetworks.map((ap, idx) => (
                        <TableRow key={ap.bssid}>
                          <TableCell className="font-mono text-muted-foreground">{idx + 1}</TableCell>
                          <TableCell className="font-medium">
                            {ap.hidden ? (locale === "zh" ? "<隐藏网络>" : "<hidden>") : ap.ssid}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {ap.bssid}
                          </TableCell>
                          <TableCell className="font-mono">{ap.channel}</TableCell>
                          <TableCell className="font-mono">{ap.rssi} dBm</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                ap.rssi >= -55 ? "success" : ap.rssi >= -75 ? "warning" : "secondary"
                              }
                              className="font-mono"
                            >
                              {ap.bars}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{ap.auth}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </TabsContent>

            <TabsContent value="memory">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="text-xs text-muted-foreground">
                    {locale === "zh" ? "峰值 SRAM 占用" : "Peak SRAM Usage"}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold">
                    {formatBytesHuman(result.peakSram)} / {formatBytesHuman(result.board.sramBytes)}
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${
                        result.peakSram > result.board.sramBytes
                          ? "bg-red-500"
                          : result.peakSram / result.board.sramBytes >= 0.8
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((result.peakSram / result.board.sramBytes) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="text-xs text-muted-foreground">
                    {locale === "zh" ? "峰值 Flash 占用" : "Peak Flash Usage"}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold">
                    {formatBytesHuman(result.peakFlash)} / {formatBytesHuman(result.board.flashBytes)}
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all ${
                        result.peakFlash > result.board.flashBytes
                          ? "bg-red-500"
                          : "bg-primary"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((result.peakFlash / result.board.flashBytes) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 p-4 sm:col-span-2">
                  <div className="text-xs text-muted-foreground">
                    {locale === "zh" ? "最高内存消耗代码行" : "Heaviest Allocating Source Line"}
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold">{result.heaviestLine}</div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="guard">
              {result.faults.length === 0 ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-sm text-emerald-700 dark:text-emerald-300">
                  {locale === "zh"
                    ? `硬件防护通过：当前代码未超出 ${result.board.name} 的 SRAM / Flash 与 ${formatVoltageV(result.board.logicVoltageMv)} 耐压上限。尝试把 Flash 改成 20971520 或把引脚电压改成 4950 来触发实时拦截。`
                    : `Hardware guard passed for ${result.board.name} (${formatVoltageV(result.board.logicVoltageMv)}). Try changing Flash to 20971520 or a pin voltage to 4950 in the editor to trigger live protection.`}
                </div>
              ) : (
                <div className="space-y-3">
                  {result.faults.map((fault, idx) => (
                    <div
                      key={`${fault.kind}-${fault.line}-${idx}`}
                      className="rounded-xl border border-red-500/40 bg-red-50/70 p-4 font-mono text-xs leading-6 text-zinc-900 overflow-x-auto dark:bg-[#0c0e14] dark:text-zinc-100"
                    >
                      <div className="text-red-700 dark:text-red-400 font-semibold">
                        {fault.kind === "FlashOverflow"
                          ? locale === "zh"
                            ? "[已拦截烧录] 致命错误：闪存容量溢出"
                            : "[Upload Blocked] FATAL: Flash Memory Overflow"
                          : fault.kind === "SramOverflow"
                            ? locale === "zh"
                              ? "[已拦截烧录] 致命错误：运行内存 SRAM 溢出"
                              : "[Upload Blocked] FATAL: SRAM Overflow"
                            : locale === "zh"
                              ? "[硬件告警] 引脚电压超过芯片耐压上限"
                              : "[Hardware Alert] Pin Voltage Exceeds Board Tolerance"}
                      </div>
                      <div className="text-zinc-700 dark:text-zinc-300 mt-1.5">
                        {locale === "zh" ? "出错源码定位" : "Exact Fault Location"}: {fault.file}:{fault.line}
                      </div>
                      <div className="text-amber-800 dark:text-amber-300 mt-1">
                        {`  ${fault.line} | ${fault.sourceCode}`}
                      </div>
                      <div className="text-red-600 dark:text-red-400">
                        {`     | ${"^".repeat(Math.min(54, Math.max(6, fault.sourceCode.length)))}`}
                      </div>
                      <div className="text-zinc-800 dark:text-zinc-200 mt-1.5">
                        {locale === "zh" ? "实际占用 / 设备上限" : "Required / Limit"}: {fault.usedLabel} /{" "}
                        {fault.limitLabel} | {locale === "zh" ? "超出" : "Excess"}: {fault.excessLabel}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </CardContent>
    </Card>
  );
}
