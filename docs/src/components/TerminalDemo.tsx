import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Wifi,
} from "lucide-react";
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
import {
  COPY,
  ESP8266_PIN_ROWS,
  WIFI_NETWORKS,
  type Locale,
} from "@/data/content";

interface LogRow {
  seq: number;
  ms: number;
  level: "INFO" | "DEBUG" | "WARN";
  source: string;
  sram: number;
  sramDelta: number;
  flash: number;
  flashDelta: number;
  message: string;
}

const INITIAL_LOGS: LogRow[] = [
  {
    seq: 1,
    ms: 12,
    level: "INFO",
    source: "demo/esp8266_wifi_scanner.blood:222",
    sram: 28672,
    sramDelta: 28672,
    flash: 327680,
    flashDelta: 327680,
    message: "ESP8266 WiFi STA mode ready",
  },
  {
    seq: 2,
    ms: 48,
    level: "DEBUG",
    source: "demo/esp8266_wifi_scanner.blood:240",
    sram: 29056,
    sramDelta: 384,
    flash: 327680,
    flashDelta: 0,
    message: "AP Lab-ESP-2.4G (A4:CF:12:8B:31:04) ch=6 rssi=-42dBm WPA2-PSK",
  },
  {
    seq: 3,
    ms: 52,
    level: "DEBUG",
    source: "demo/esp8266_wifi_scanner.blood:240",
    sram: 29440,
    sramDelta: 384,
    flash: 327680,
    flashDelta: 0,
    message: "AP TinyBlood-Bench (24:6F:28:11:9A:C0) ch=1 rssi=-57dBm WPA/WPA2",
  },
  {
    seq: 4,
    ms: 55,
    level: "DEBUG",
    source: "demo/esp8266_wifi_scanner.blood:240",
    sram: 29824,
    sramDelta: 384,
    flash: 327680,
    flashDelta: 0,
    message: "AP IoT-Sensor-Mesh (EC:FA:BC:44:02:19) ch=11 rssi=-71dBm WPA2-PSK",
  },
  {
    seq: 5,
    ms: 59,
    level: "DEBUG",
    source: "demo/esp8266_wifi_scanner.blood:240",
    sram: 30208,
    sramDelta: 384,
    flash: 327680,
    flashDelta: 0,
    message: "AP <hidden> (5C:CF:7F:90:E1:72) ch=3 rssi=-84dBm OPEN",
  },
];

interface TerminalDemoProps {
  locale: Locale;
}

export function TerminalDemo({ locale }: TerminalDemoProps) {
  const t = COPY[locale];
  const [activeTab, setActiveTab] = useState("logs");
  const [revision, setRevision] = useState(1);
  const [logs, setLogs] = useState<LogRow[]>(INITIAL_LOGS);
  const [overflowBlocked, setOverflowBlocked] = useState(false);

  const handleHotReload = () => {
    const nextRev = revision + 1;
    const prev = logs[logs.length - 1];
    const nextSram = (prev?.sram ?? 30208) + 64;
    const nextFlash = (prev?.flash ?? 327680) + 128;
    setOverflowBlocked(false);
    setRevision(nextRev);
    setActiveTab("logs");
    setLogs((current) => [
      ...current,
      {
        seq: (prev?.seq ?? 0) + 1,
        ms: (prev?.ms ?? 60) + 85,
        level: "INFO",
        source: "uploader.blood:1",
        sram: nextSram,
        sramDelta: 64,
        flash: nextFlash,
        flashDelta: 128,
        message:
          locale === "zh"
            ? `热重载完成 (#${nextRev}, 85ms)`
            : `Hot reload completed (#${nextRev}, 85ms)`,
      },
    ]);
  };

  const handleHotRestart = () => {
    const nextRev = revision + 1;
    setOverflowBlocked(false);
    setRevision(nextRev);
    setActiveTab("logs");
    setLogs([
      {
        seq: 1,
        ms: 420,
        level: "INFO",
        source: "uploader.blood:1",
        sram: 28672,
        sramDelta: 28672,
        flash: 327680 + nextRev * 128,
        flashDelta: 327680 + nextRev * 128,
        message:
          locale === "zh"
            ? `热重启并烧录完成 (#${nextRev}, 420ms)`
            : `Hot restart and upload completed (#${nextRev}, 420ms)`,
      },
    ]);
  };

  const handleSimulateOverflow = () => {
    setOverflowBlocked(true);
    setActiveTab("guard");
  };

  const handleReset = () => {
    setRevision(1);
    setLogs(INITIAL_LOGS);
    setOverflowBlocked(false);
    setActiveTab("logs");
  };

  return (
    <Card className="overflow-hidden border-border/80 shadow-md">
      <CardHeader className="border-b border-border/80 bg-muted/40 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default" className="font-mono">
              ESP8266 · xtensa32
            </Badge>
            <Badge variant="outline" className="font-mono">
              3.30V · 80 KB SRAM · 4 MB Flash
            </Badge>
            <Badge variant={overflowBlocked ? "danger" : "success"} className="font-mono">
              {locale === "zh" ? `固件版本 #${revision}` : `Rev #${revision}`}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={handleHotReload}>
              <RefreshCw className="size-3.5" />
              {t.actionReload}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleHotRestart}>
              <RotateCcw className="size-3.5" />
              {t.actionRestart}
            </Button>
            <Button size="sm" variant="destructive" onClick={handleSimulateOverflow}>
              <ShieldAlert className="size-3.5" />
              {t.actionOverflow}
            </Button>
            <Button size="sm" variant="outline" onClick={handleReset}>
              {t.actionReset}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="logs">
              <Activity className="size-3.5" />
              {t.tabLogs}
            </TabsTrigger>
            <TabsTrigger value="wifi">
              <Wifi className="size-3.5" />
              {t.tabWifi}
            </TabsTrigger>
            <TabsTrigger value="hardware">
              <Cpu className="size-3.5" />
              {t.tabHardware}
            </TabsTrigger>
            <TabsTrigger value="guard">
              <AlertTriangle className="size-3.5" />
              {t.tabGuard}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="logs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-200 overflow-x-auto">
              {logs.map((row) => {
                const ramPct = Math.floor((row.sram * 100) / 81920);
                const flashPct = Math.floor((row.flash * 100) / 4194304);
                const ramLabel = locale === "zh" ? "内存" : "RAM";
                const flashLabel = locale === "zh" ? "闪存" : "FLASH";
                return (
                  <div key={`${row.seq}-${row.ms}`} className="whitespace-nowrap py-0.5">
                    <span className="text-zinc-500">
                      [#{row.seq} {row.ms}ms]
                    </span>
                    <span
                      className={
                        row.level === "INFO"
                          ? "text-emerald-400"
                          : row.level === "WARN"
                            ? "text-amber-400"
                            : "text-sky-400"
                      }
                    >
                      [{row.level}]
                    </span>
                    <span className="text-zinc-400">[{row.source}]</span>
                    <span className="text-amber-300">
                      [{ramLabel} {row.sram}/81920B ({ramPct}%) +{row.sramDelta}B | {flashLabel}{" "}
                      {row.flash}/4194304B ({flashPct}%) +{row.flashDelta}B]
                    </span>{" "}
                    <span className="text-zinc-100">{row.message}</span>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="wifi">
            <div className="rounded-xl border border-border overflow-hidden">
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
                  {WIFI_NETWORKS.map((ap, idx) => (
                    <TableRow key={ap.bssid}>
                      <TableCell className="font-mono text-muted-foreground">{idx + 1}</TableCell>
                      <TableCell className="font-medium">
                        {ap.hidden
                          ? locale === "zh"
                            ? "<隐藏网络>"
                            : "<hidden>"
                          : ap.ssid}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {ap.bssid}
                      </TableCell>
                      <TableCell className="font-mono">{ap.channel}</TableCell>
                      <TableCell className="font-mono">{ap.rssi} dBm</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            ap.rssi >= -55
                              ? "success"
                              : ap.rssi >= -75
                                ? "warning"
                                : "secondary"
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
            </div>
          </TabsContent>

          <TabsContent value="hardware">
            <div className="rounded-xl border border-border overflow-hidden">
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
                  {ESP8266_PIN_ROWS.map((row) => (
                    <TableRow key={row.pin}>
                      <TableCell className="font-mono font-semibold">{row.pin}</TableCell>
                      <TableCell className="font-mono text-xs">{row.pio}</TableCell>
                      <TableCell className="font-mono text-xs">{row.pid}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono">
                          {row.mode}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-emerald-600 dark:text-emerald-400">
                        {row.voltageV}
                      </TableCell>
                      <TableCell className="font-mono">{row.currentMa}mA</TableCell>
                      <TableCell className="font-mono text-xs">{row.signal}</TableCell>
                      <TableCell className="font-mono text-xs">{row.ramBytes}B</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {row.source}
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">
                          {locale === "zh" ? "正常" : "OK"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="guard">
            <div className="rounded-xl border border-red-500/40 bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-100 overflow-x-auto">
              <div className="text-red-400 font-semibold">
                {locale === "zh"
                  ? "[已拦截烧录：固件超出设备硬件内存上限]"
                  : "[Upload blocked: firmware exceeds device memory capacity]"}
              </div>
              <div className="text-red-300 mt-1">
                {locale === "zh"
                  ? "!!! 致命错误：闪存容量溢出（设备无法承载该固件）"
                  : "!!! FATAL: Flash Memory Overflow (firmware exceeds device capacity)"}
              </div>
              <div className="text-zinc-300 mt-2">
                {locale === "zh" ? "出错源码定位" : "Exact Fault Location"}: camera-fw -&gt;
                model_weights.blood:54
              </div>
              <div className="text-amber-300 mt-1">
                {"  54 | pub const WEIGHTS: [u8; 20971520] = load_blob()"}
              </div>
              <div className="text-red-400">
                {"     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"}
              </div>
              <div className="text-zinc-200 mt-2">
                {locale === "zh"
                  ? "实际占用 / 设备上限: 20.00 MB / 4.00 MB | 超出容量: +16.00 MB"
                  : "Required / Device Limit: 20.00 MB / 4.00 MB | Overflow Excess: +16.00 MB"}
              </div>
              <div className="text-red-300 mt-1">
                {locale === "zh"
                  ? "警告：强行烧录将导致设备内存耗尽、无法正常运行甚至硬件异常，已阻止写入"
                  : "WARNING: Flashing this image will exhaust device memory and fail on hardware; upload aborted"}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
