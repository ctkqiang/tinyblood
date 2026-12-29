import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  FileUp,
  HardDriveUpload,
  Monitor,
  PlugZap,
  RotateCw,
  Send,
  ShieldAlert,
  Trash2,
  Usb,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BOARD_SPECS, type BoardFamily, type Locale, type SandboxBoardKey } from "@/data/content";
import {
  DEMO_FIRMWARES,
  fetchReleaseFirmwareAssets,
  type ReleaseAssetMatch,
} from "@/lib/demos";
import { tokenClass, tokenizeBlood } from "@/lib/highlight";
import { RELEASES_URL } from "@/lib/release";
import { formatBytesHuman, formatVoltageV } from "@/lib/sandbox";
import {
  flashEspFirmware,
  formatUsbInfo,
  isWebSerialSupported,
  requestWebSerialPort,
  type WebSerialPort,
} from "@/lib/webserial";

interface WebSerialFlasherProps {
  locale: Locale;
}

const BAUD_RATES = [9600, 57600, 115200, 230400, 460800, 921600];

const ESP_BOARD_KEYS = new Set<SandboxBoardKey>([
  "Esp8266",
  "Esp32",
  "Esp32C3",
  "Esp32S3",
  "Esp32C6",
]);

const DEMO_FAMILIES: Array<"All" | BoardFamily> = [
  "All",
  "ESP",
  "Arduino",
  "Raspberry Pi",
  "STM32",
  "Adafruit",
  "Teensy",
  "AVR",
];

async function computeSha256Hex(bytes: Uint8Array): Promise<string | null> {
  if (typeof crypto === "undefined" || !crypto.subtle) return null;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function WebSerialFlasher({ locale }: WebSerialFlasherProps) {
  const webSerialAvailable = useMemo(() => isWebSerialSupported(), []);
  const [familyFilter, setFamilyFilter] = useState<"All" | BoardFamily>("All");
  const [selectedDemoId, setSelectedDemoId] = useState(
    DEMO_FIRMWARES.find((item) => item.id === "esp8266_wifi_scanner")?.id ??
      DEMO_FIRMWARES[0]?.id ??
      ""
  );
  const visibleDemos = useMemo(
    () =>
      familyFilter === "All"
        ? DEMO_FIRMWARES
        : DEMO_FIRMWARES.filter((item) => item.family === familyFilter),
    [familyFilter]
  );
  const selectedDemo = useMemo(
    () =>
      DEMO_FIRMWARES.find((item) => item.id === selectedDemoId) ??
      DEMO_FIRMWARES[0],
    [selectedDemoId]
  );

  const [releaseTag, setReleaseTag] = useState<string | null>(null);
  const [releaseAssets, setReleaseAssets] = useState<Record<string, ReleaseAssetMatch>>({});
  const [boardKey, setBoardKey] = useState<SandboxBoardKey>(
    selectedDemo?.boardKey ?? "Esp8266"
  );
  const [baudRate, setBaudRate] = useState<number>(
    selectedDemo?.defaultBaud ?? 115200
  );
  const [eraseAll, setEraseAll] = useState(false);
  const [showSource, setShowSource] = useState(false);

  const [localBinary, setLocalBinary] = useState<{
    name: string;
    bytes: Uint8Array;
  } | null>(null);

  const [port, setPort] = useState<WebSerialPort | null>(null);
  const [portLabel, setPortLabel] = useState<string>("");
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusKind, setStatusKind] = useState<"idle" | "ok" | "error">("idle");
  const [consoleLines, setConsoleLines] = useState<string[]>([]);
  const [txInput, setTxInput] = useState("");

  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const readingRef = useRef(false);
  const consoleEndRef = useRef<HTMLDivElement | null>(null);

  const selectedBoard = useMemo(
    () => BOARD_SPECS.find((b) => b.key === boardKey) ?? BOARD_SPECS[0],
    [boardKey]
  );

  const matchedReleaseAsset = selectedDemo
    ? releaseAssets[selectedDemo.binaryFileName] ?? null
    : null;

  const activeBinarySize = localBinary
    ? localBinary.bytes.byteLength
    : matchedReleaseAsset
      ? matchedReleaseAsset.sizeBytes
      : selectedDemo?.flashBytes ?? 0;

  const flashOverflow = activeBinarySize > selectedBoard.flashBytes;
  const sramOverflow = Boolean(
    selectedDemo && selectedDemo.sramBytes > selectedBoard.sramBytes
  );
  const budgetBlocked = flashOverflow || sramOverflow;
  const isEspBoard = ESP_BOARD_KEYS.has(boardKey);

  const sourceTokens = useMemo(
    () => (showSource && selectedDemo ? tokenizeBlood(selectedDemo.source) : []),
    [showSource, selectedDemo]
  );

  const appendLog = (line: string) => {
    const now = new Date().toTimeString().slice(0, 8);
    setConsoleLines((prev) => [...prev.slice(-120), `[${now}] ${line}`]);
  };

  useEffect(() => {
    let mounted = true;
    void fetchReleaseFirmwareAssets().then((res) => {
      if (!mounted) return;
      setReleaseTag(res.tag);
      setReleaseAssets(res.assets);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [consoleLines]);

  useEffect(() => {
    return () => {
      readingRef.current = false;
      const activeReader = readerRef.current;
      if (activeReader) {
        void activeReader.cancel().catch(() => {});
      }
    };
  }, []);

  const stopMonitorStream = async (activePort: WebSerialPort | null) => {
    readingRef.current = false;
    if (readerRef.current) {
      try {
        await readerRef.current.cancel();
      } catch {
        readerRef.current = null;
      }
    }
    if (activePort && (activePort.readable || activePort.writable)) {
      try {
        await activePort.close();
      } catch {
        setMonitorOpen(false);
      }
    }
    setMonitorOpen(false);
  };

  const startMonitorStream = async (activePort: WebSerialPort, rate: number) => {
    await stopMonitorStream(activePort);
    await activePort.open({ baudRate: rate });
    setMonitorOpen(true);
    appendLog(
      locale === "zh"
        ? `串口监视器已连接 (${formatUsbInfo(activePort.getInfo())} @ ${rate} bps)`
        : `Serial monitor attached (${formatUsbInfo(activePort.getInfo())} @ ${rate} bps)`
    );

    if (!activePort.readable) return;
    const decoder = new TextDecoder();
    const reader = activePort.readable.getReader();
    readerRef.current = reader;
    readingRef.current = true;

    let buffer = "";
    try {
      while (readingRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value && value.length > 0) {
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split(/\r?\n/);
          buffer = parts.pop() ?? "";
          for (const line of parts) {
            if (line.length > 0) {
              appendLog(`RX | ${line}`);
            }
          }
        }
      }
      if (buffer.trim().length > 0) {
        appendLog(`RX | ${buffer}`);
      }
    } catch {
      return;
    } finally {
      reader.releaseLock();
      readerRef.current = null;
      setMonitorOpen(false);
    }
  };

  const handleSelectDemo = (id: string) => {
    const next = DEMO_FIRMWARES.find((d) => d.id === id);
    if (!next) return;
    setSelectedDemoId(next.id);
    setBoardKey(next.boardKey);
    setBaudRate(next.defaultBaud);
    setLocalBinary(null);
    setProgress(0);
    setStatusKind("idle");
  };

  const handleLocalFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const arr = new Uint8Array(await file.arrayBuffer());
    setLocalBinary({ name: file.name, bytes: arr });
    setProgress(0);
    setStatusKind("idle");
    appendLog(
      locale === "zh"
        ? `已加载本地固件镜像：${file.name} (${formatBytesHuman(arr.byteLength)})`
        : `Loaded local firmware binary: ${file.name} (${formatBytesHuman(arr.byteLength)})`
    );
    event.target.value = "";
  };

  const handlePickDevice = async (): Promise<WebSerialPort | null> => {
    try {
      const requested = await requestWebSerialPort();
      const label = formatUsbInfo(requested.getInfo());
      setPort(requested);
      setPortLabel(label);
      appendLog(
        locale === "zh" ? `已选择 USB 设备：${label}` : `Selected USB device: ${label}`
      );
      return requested;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh" ? `未选择串口设备：${reason}` : `Port selection cancelled: ${reason}`
      );
      setStatusKind("error");
      return null;
    }
  };

  const handleToggleMonitor = async () => {
    if (monitorOpen) {
      await stopMonitorStream(port);
      appendLog(locale === "zh" ? "串口监视器已断开" : "Serial monitor disconnected");
      return;
    }
    const targetPort = port ?? (await handlePickDevice());
    if (!targetPort) return;
    try {
      void startMonitorStream(targetPort, baudRate);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh" ? `打开串口监视器失败：${reason}` : `Failed to open serial monitor: ${reason}`
      );
      setStatusKind("error");
    }
  };

  const handleResetDevice = async () => {
    if (!port || !monitorOpen) return;
    try {
      await port.setSignals({ dataTerminalReady: false, requestToSend: true });
      await new Promise((r) => window.setTimeout(r, 120));
      await port.setSignals({ dataTerminalReady: true, requestToSend: false });
      appendLog(
        locale === "zh"
          ? "已触发 DTR/RTS 硬件复位，等待固件重启输出..."
          : "Triggered DTR/RTS hardware reset; waiting for boot logs..."
      );
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh" ? `硬件复位失败：${reason}` : `Reset failed: ${reason}`
      );
    }
  };

  const handleSendSerial = async (event: FormEvent) => {
    event.preventDefault();
    if (!port || !monitorOpen || !port.writable) return;
    const text = txInput;
    if (text.length === 0) return;
    const writer = port.writable.getWriter();
    try {
      const encoded = new TextEncoder().encode(`${text}\r\n`);
      await writer.write(encoded);
      appendLog(`TX | ${text}`);
      setTxInput("");
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(locale === "zh" ? `发送失败：${reason}` : `Send failed: ${reason}`);
    } finally {
      writer.releaseLock();
    }
  };

  const handleInstallAndFlash = async () => {
    if (!selectedDemo || budgetBlocked) return;
    if (!webSerialAvailable) {
      appendLog(
        locale === "zh"
          ? "浏览器不支持 Web Serial，请使用 Chrome、Edge 或 Arc。"
          : "Web Serial is not supported in this browser. Use Chrome, Edge, or Arc."
      );
      setStatusKind("error");
      return;
    }
    if (!isEspBoard) {
      appendLog(
        locale === "zh"
          ? `当前浏览器烧录器通过 esptool-js 支持 ESP8266 / ESP32 系列；${selectedBoard.name} 请先通过上方串口监视器连接调试。`
          : `Browser flashing uses esptool-js for ESP8266 / ESP32 chips; for ${selectedBoard.name}, use the live Serial Monitor below.`
      );
      setStatusKind("error");
      return;
    }

    let firmwareBytes: Uint8Array | null = null;
    if (localBinary) {
      firmwareBytes = localBinary.bytes;
    } else if (matchedReleaseAsset) {
      appendLog(
        locale === "zh"
          ? `正在从 GitHub Release (${matchedReleaseAsset.tag}) 下载 ${matchedReleaseAsset.name}...`
          : `Downloading ${matchedReleaseAsset.name} from GitHub Release (${matchedReleaseAsset.tag})...`
      );
      try {
        const res = await fetch(matchedReleaseAsset.downloadUrl);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        firmwareBytes = new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        appendLog(
          locale === "zh"
            ? `下载 Release 固件失败（${reason}），可点击右侧“选择本地 .bin”直接烧录。`
            : `Failed to fetch release binary (${reason}). Select a local .bin file to flash directly.`
        );
        setStatusKind("error");
        return;
      }
    } else {
      appendLog(
        locale === "zh"
          ? `GitHub Releases 尚未发布 ${selectedDemo.binaryFileName}；请先发布 Release 二进制资产，或点击“选择本地 .bin”直接烧录测试。`
          : `${selectedDemo.binaryFileName} is not yet published in GitHub Releases. Publish the release binary or load a local .bin file.`
      );
      setStatusKind("error");
      return;
    }

    const digestHex = await computeSha256Hex(firmwareBytes);
    if (!localBinary && matchedReleaseAsset?.sha256) {
      if (!digestHex || digestHex !== matchedReleaseAsset.sha256) {
        appendLog(
          locale === "zh"
            ? `固件 SHA-256 校验失败，已中止烧录（期望 ${matchedReleaseAsset.sha256.slice(0, 12)}...，实际 ${digestHex ? digestHex.slice(0, 12) : "unavailable"}...）。`
            : `Firmware SHA-256 verification failed; flashing aborted (expected ${matchedReleaseAsset.sha256.slice(0, 12)}..., got ${digestHex ? digestHex.slice(0, 12) : "unavailable"}...).`
        );
        setStatusKind("error");
        return;
      }
      appendLog(
        locale === "zh"
          ? `SHA-256 完整性校验通过 (${digestHex.slice(0, 16)}...)`
          : `SHA-256 integrity verified (${digestHex.slice(0, 16)}...)`
      );
    } else if (digestHex) {
      appendLog(`SHA-256: ${digestHex.slice(0, 16)}...`);
    }

    const effectiveFlashAddress =
      !localBinary && matchedReleaseAsset?.flashAddress !== undefined
        ? matchedReleaseAsset.flashAddress
        : selectedDemo.flashAddress;

    const targetPort = port ?? (await handlePickDevice());
    if (!targetPort) return;

    setFlashing(true);
    setProgress(0);
    setStatusKind("idle");

    try {
      await stopMonitorStream(targetPort);
      appendLog(
        locale === "zh"
          ? `正在通过 esptool-js 连接 ${selectedBoard.name} 引导程序并写入 ${formatBytesHuman(firmwareBytes.byteLength)} @ 0x${effectiveFlashAddress.toString(16)} (${selectedDemo.imageKind})...`
          : `Connecting to ${selectedBoard.name} ROM bootloader via esptool-js (${formatBytesHuman(firmwareBytes.byteLength)} @ 0x${effectiveFlashAddress.toString(16)}, ${selectedDemo.imageKind})...`
      );

      const chipName = await flashEspFirmware({
        port: targetPort,
        baudrate: baudRate,
        firmware: firmwareBytes,
        address: effectiveFlashAddress,
        eraseAll,
        onLog: appendLog,
        onProgress: (pct) => setProgress(pct),
      });

      setProgress(100);
      setStatusKind("ok");
      appendLog(
        locale === "zh"
          ? `烧录成功 (${chipName || selectedBoard.name})！正在自动切入实时串口监视器...`
          : `Flashed successfully (${chipName || selectedBoard.name})! Switching to live Serial Monitor...`
      );

      await new Promise((r) => window.setTimeout(r, 350));
      void startMonitorStream(targetPort, 115200);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      setStatusKind("error");
      appendLog(
        locale === "zh" ? `烧录失败：${reason}` : `Flash failed: ${reason}`
      );
    } finally {
      setFlashing(false);
    }
  };

  if (!selectedDemo) {
    return (
      <Card className="border-border/80">
        <CardContent className="p-6 text-sm text-muted-foreground">
          {locale === "zh"
            ? "未在 /demo 目录发现固件示例，请添加 .blood 文件后刷新。"
            : "No firmware demos found under /demo. Add a .blood demo file and reload."}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg">
      <CardHeader className="border-b border-border/80 bg-muted/35 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">
                {locale === "zh"
                  ? "Web Flasher 固件安装器与实时串口监视器"
                  : "Web Flasher & Live Serial Monitor"}
              </CardTitle>
              <Badge variant={webSerialAvailable ? "success" : "warning"}>
                {webSerialAvailable
                  ? "Web Serial · esptool-js"
                  : locale === "zh"
                    ? "需 Chrome / Edge 浏览器"
                    : "Chrome / Edge Required"}
              </Badge>
              {releaseTag && (
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-mono text-foreground hover:border-primary"
                >
                  <span>
                    {locale === "zh" ? `发布版本 ${releaseTag}` : `Release ${releaseTag}`}
                  </span>
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
            <CardDescription>
              {locale === "zh"
                ? "选择 /demo 中的官方固件（自动关联 GitHub Release .bin），通过浏览器直接烧录到开发板，烧录完成后自动进入实时串口监视器。"
                : "Pick an official /demo firmware (linked to GitHub Release .bin assets), flash straight onto your board from the browser, and immediately inspect live output in the built-in Serial Monitor."}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {portLabel && (
              <Badge variant="outline" className="font-mono py-1 px-2.5">
                <PlugZap className="size-3.5 text-emerald-500" />
                {portLabel}
              </Badge>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => void handlePickDevice()}
              disabled={!webSerialAvailable || flashing}
            >
              <Usb className="size-3.5" />
              {port
                ? locale === "zh"
                  ? "更换 USB 设备"
                  : "Switch USB Port"
                : locale === "zh"
                  ? "选择 USB 设备"
                  : "Select USB Port"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {locale === "zh"
                ? `1. 选择要安装到设备的 /demo 固件 (${DEMO_FIRMWARES.length})`
                : `1. Choose a /demo Firmware to Install (${DEMO_FIRMWARES.length})`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent cursor-pointer">
                <FileUp className="size-3.5" />
                <span>
                  {localBinary
                    ? localBinary.name
                    : locale === "zh"
                      ? "选择本地 .bin 固件"
                      : "Load Local .bin"}
                </span>
                <input
                  type="file"
                  accept=".bin,.hex"
                  onChange={(e) => void handleLocalFileChange(e)}
                  className="hidden"
                />
              </label>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowSource((prev) => !prev)}
              >
                <Code2 className="size-3.5" />
                {showSource
                  ? locale === "zh"
                    ? "隐藏源码"
                    : "Hide Source"
                  : locale === "zh"
                    ? "查看源码"
                    : "View Source"}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DEMO_FAMILIES.map((family) => {
              const count =
                family === "All"
                  ? DEMO_FIRMWARES.length
                  : DEMO_FIRMWARES.filter((d) => d.family === family).length;
              const active = familyFilter === family;
              return (
                <button
                  key={family}
                  type="button"
                  onClick={() => setFamilyFilter(family)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {family === "All" ? (locale === "zh" ? "全部" : "All") : family} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid max-h-[340px] gap-3 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-3">
            {visibleDemos.map((demo) => {
              const active = demo.id === selectedDemo.id;
              const asset = releaseAssets[demo.binaryFileName];
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleSelectDemo(demo.id)}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm">
                      {locale === "zh" ? demo.titleZh : demo.titleEn}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="font-mono text-[11px]">
                        .{demo.boardKey}
                      </Badge>
                      <Badge variant={asset ? "success" : "secondary"} className="font-mono text-[10px]">
                        {asset
                          ? `${asset.tag} .bin`
                          : locale === "zh"
                            ? "待 Release 发布 .bin"
                            : "Release .bin pending"}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {locale === "zh" ? demo.descZh : demo.descEn}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] text-muted-foreground">
                    <span className="rounded bg-muted px-2 py-0.5 text-foreground">
                      {demo.path}
                    </span>
                    <span>{demo.binaryFileName}</span>
                    <span>·</span>
                    <span>0x{demo.flashAddress.toString(16)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {showSource && (
          <div className="overflow-hidden rounded-xl border border-border bg-zinc-50 dark:border-zinc-800 dark:bg-[#0c0e14]">
            <div className="flex items-center justify-between border-b border-border bg-zinc-100/90 px-4 py-2 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-[#12151f] dark:text-zinc-300">
              <span>{selectedDemo.path}</span>
              <span className="text-zinc-500">
                {locale === "zh"
                  ? `${selectedDemo.source.split("\n").length} 行`
                  : `${selectedDemo.source.split("\n").length} lines`}
              </span>
            </div>
            <pre className="max-h-[260px] overflow-auto p-4 font-mono text-xs leading-6 whitespace-pre">
              <code>
                {sourceTokens.map((tok, idx) => (
                  <span key={idx} className={tokenClass(tok.kind)}>
                    {tok.value}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        )}

        <div className="grid gap-4 rounded-xl border border-border bg-muted/25 p-4 lg:grid-cols-12 lg:items-end">
          <div className="space-y-1.5 lg:col-span-4">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Cpu className="size-3.5" />
              {locale === "zh" ? "2. 目标开发板" : "2. Target Board"}
            </label>
            <select
              aria-label={
                locale === "zh"
                  ? "选择 WebSerial 烧录目标开发板"
                  : "Target board for WebSerial flash"
              }
              value={boardKey}
              onChange={(e) => setBoardKey(e.target.value as SandboxBoardKey)}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {BOARD_SPECS.map((b) => (
                <option key={b.key} value={b.key}>
                  {b.name} ({b.arch} · {b.sram} / {b.flash} · {b.voltage})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">
              {locale === "zh" ? "波特率" : "Baud Rate"}
            </label>
            <select
              aria-label={locale === "zh" ? "串口波特率" : "Serial baud rate"}
              value={baudRate}
              onChange={(e) => setBaudRate(Number(e.target.value))}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {BAUD_RATES.map((rate) => (
                <option key={rate} value={rate}>
                  {rate} bps
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center lg:col-span-2 lg:h-9">
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={eraseAll}
                onChange={(e) => setEraseAll(e.target.checked)}
                className="size-3.5 rounded border-border accent-primary"
              />
              <span>{locale === "zh" ? "烧录前清空 Flash" : "Erase all flash"}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
            <Button
              onClick={() => void handleInstallAndFlash()}
              disabled={flashing || budgetBlocked || !webSerialAvailable}
            >
              <HardDriveUpload className="size-4" />
              {flashing
                ? locale === "zh"
                  ? "正在烧录..."
                  : "Flashing..."
                : locale === "zh"
                  ? "安装并烧录固件"
                  : "Install & Flash"}
            </Button>
            <Button
              variant={monitorOpen ? "destructive" : "secondary"}
              onClick={() => void handleToggleMonitor()}
              disabled={flashing || !webSerialAvailable}
            >
              <Monitor className="size-4" />
              {monitorOpen
                ? locale === "zh"
                  ? "断开监视器"
                  : "Close Monitor"
                : locale === "zh"
                  ? "打开串口监视器"
                  : "Open Serial Monitor"}
            </Button>
          </div>
        </div>

        {budgetBlocked && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs leading-relaxed text-red-700 dark:text-red-300">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="size-4 shrink-0" />
              <span>
                {locale === "zh"
                  ? `已拦截烧录：固件超出 ${selectedBoard.name} 硬件内存上限`
                  : `Flash blocked: firmware exceeds ${selectedBoard.name} hardware limits`}
              </span>
            </div>
            <div className="mt-1.5 font-mono">
              {flashOverflow &&
                `Flash: ${formatBytesHuman(activeBinarySize)} > ${formatBytesHuman(selectedBoard.flashBytes)} (+${formatBytesHuman(activeBinarySize - selectedBoard.flashBytes)})  `}
              {sramOverflow &&
                `SRAM: ${formatBytesHuman(selectedDemo.sramBytes)} > ${formatBytesHuman(selectedBoard.sramBytes)} (+${formatBytesHuman(selectedDemo.sramBytes - selectedBoard.sramBytes)})`}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-muted-foreground">
              {selectedBoard.name} · {formatVoltageV(selectedBoard.logicVoltageMv)} ·{" "}
              {localBinary
                ? localBinary.name
                : matchedReleaseAsset
                  ? `${matchedReleaseAsset.name} (${matchedReleaseAsset.tag})`
                  : selectedDemo.binaryFileName}
            </span>
            <span className="flex items-center gap-1.5 font-mono font-medium">
              {statusKind === "ok" && progress === 100 && (
                <CheckCircle2 className="size-3.5 text-emerald-500" />
              )}
              {progress}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all duration-150 ${
                statusKind === "error"
                  ? "bg-red-500"
                  : progress === 100
                    ? "bg-emerald-500"
                    : "bg-primary"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-zinc-50 font-mono text-xs text-zinc-800 overflow-hidden dark:border-zinc-800 dark:bg-[#0c0e14] dark:text-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-zinc-100/90 px-4 py-2 text-zinc-600 dark:border-zinc-800 dark:bg-[#12151f] dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <span
                className={`size-2 rounded-full ${
                  monitorOpen ? "bg-emerald-500 dark:bg-emerald-400" : flashing ? "bg-amber-500 dark:bg-amber-400" : "bg-zinc-400 dark:bg-zinc-600"
                }`}
              />
              <span>
                {locale === "zh"
                  ? "实时串口监视器 & 烧录控制台"
                  : "Live Serial Monitor & Flash Console"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {monitorOpen && (
                <button
                  type="button"
                  onClick={() => void handleResetDevice()}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-zinc-200/80 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <RotateCw className="size-3" />
                  {locale === "zh" ? "复位设备" : "Reset"}
                </button>
              )}
              {consoleLines.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConsoleLines([])}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                >
                  <Trash2 className="size-3" />
                  {locale === "zh" ? "清空" : "Clear"}
                </button>
              )}
            </div>
          </div>

          <div className="h-[240px] overflow-y-auto p-3.5 space-y-1">
            {consoleLines.length === 0 ? (
              <div className="text-zinc-500">
                {locale === "zh"
                  ? "连接 USB 开发板后点击“安装并烧录固件”，烧录完成后将自动在此显示设备的实时串口输出；也可以直接点击“打开串口监视器”查看当前运行中的设备。"
                  : "Connect your board over USB and click Install & Flash to write firmware via esptool-js and drop straight into live serial output, or click Open Serial Monitor directly."}
              </div>
            ) : (
              consoleLines.map((line, idx) => (
                <div
                  key={idx}
                  className={`break-all ${
                    line.includes("TX |")
                      ? "text-sky-700 dark:text-sky-300"
                      : line.includes("RX |")
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {line}
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>

          <form
            onSubmit={(e) => void handleSendSerial(e)}
            className="flex items-center gap-2 border-t border-border bg-zinc-100/90 p-2.5 dark:border-zinc-800 dark:bg-[#12151f]"
          >
            <input
              type="text"
              value={txInput}
              onChange={(e) => setTxInput(e.target.value)}
              disabled={!monitorOpen}
              placeholder={
                monitorOpen
                  ? locale === "zh"
                    ? "输入串口指令发送给设备（回车发送）..."
                    : "Type a serial command to send to device (Enter)..."
                  : locale === "zh"
                    ? "打开串口监视器后可直接向设备发送指令"
                    : "Open Serial Monitor to send commands to device"
              }
              className="h-8 flex-1 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600"
            />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              disabled={!monitorOpen || txInput.length === 0}
            >
              <Send className="size-3.5" />
              {locale === "zh" ? "发送" : "Send"}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
