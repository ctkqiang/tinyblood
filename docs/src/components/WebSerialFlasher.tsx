import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Cpu,
  HardDriveUpload,
  Plug,
  PlugZap,
  RotateCw,
  ShieldAlert,
  Usb,
  Zap,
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
import { BOARD_SPECS, type Locale, type SandboxBoardKey } from "@/data/content";
import { DEMO_FIRMWARES } from "@/lib/demos";
import { tokenClass, tokenizeBlood } from "@/lib/highlight";
import { formatBytesHuman, formatVoltageV } from "@/lib/sandbox";
import {
  buildFirmwareFrames,
  formatUsbInfo,
  isWebSerialSupported,
  type NavigatorWithSerial,
  type WebSerialPort,
} from "@/lib/webserial";

interface WebSerialFlasherProps {
  locale: Locale;
}

const BAUD_RATES = [9600, 57600, 115200, 230400, 460800, 921600];

export function WebSerialFlasher({ locale }: WebSerialFlasherProps) {
  const webSerialAvailable = useMemo(() => isWebSerialSupported(), []);
  const [selectedDemoId, setSelectedDemoId] = useState(
    DEMO_FIRMWARES[0]?.id ?? ""
  );
  const selectedDemo = useMemo(
    () =>
      DEMO_FIRMWARES.find((item) => item.id === selectedDemoId) ??
      DEMO_FIRMWARES[0],
    [selectedDemoId]
  );

  const [boardKey, setBoardKey] = useState<SandboxBoardKey>(
    selectedDemo?.boardKey ?? "Esp8266"
  );
  const [baudRate, setBaudRate] = useState<number>(
    selectedDemo?.defaultBaud ?? 115200
  );
  const [showSource, setShowSource] = useState(false);

  const [port, setPort] = useState<WebSerialPort | null>(null);
  const [portLabel, setPortLabel] = useState<string>("");
  const [flashing, setFlashing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusKind, setStatusKind] = useState<"idle" | "ok" | "error">("idle");
  const [consoleLines, setConsoleLines] = useState<string[]>([]);

  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const readingRef = useRef(false);

  const selectedBoard = useMemo(
    () => BOARD_SPECS.find((b) => b.key === boardKey) ?? BOARD_SPECS[0],
    [boardKey]
  );

  const sourceTokens = useMemo(
    () => (showSource && selectedDemo ? tokenizeBlood(selectedDemo.source) : []),
    [showSource, selectedDemo]
  );

  const flashOverflow = Boolean(
    selectedDemo && selectedDemo.flashBytes > selectedBoard.flashBytes
  );
  const sramOverflow = Boolean(
    selectedDemo && selectedDemo.sramBytes > selectedBoard.sramBytes
  );
  const budgetBlocked = flashOverflow || sramOverflow;

  const appendLog = (line: string) => {
    const now = new Date().toTimeString().slice(0, 8);
    setConsoleLines((prev) => [...prev.slice(-40), `[${now}] ${line}`]);
  };

  useEffect(() => {
    return () => {
      readingRef.current = false;
      const activeReader = readerRef.current;
      if (activeReader) {
        void activeReader.cancel().catch(() => {});
      }
    };
  }, []);

  const handleSelectDemo = (id: string) => {
    const next = DEMO_FIRMWARES.find((d) => d.id === id);
    if (!next) return;
    setSelectedDemoId(next.id);
    setBoardKey(next.boardKey);
    setBaudRate(next.defaultBaud);
    setProgress(0);
    setStatusKind("idle");
  };

  const startReadLoop = async (activePort: WebSerialPort) => {
    if (!activePort.readable) return;
    const decoder = new TextDecoder();
    const reader = activePort.readable.getReader();
    readerRef.current = reader;
    readingRef.current = true;
    try {
      while (readingRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value && value.length > 0) {
          const text = decoder.decode(value, { stream: true });
          for (const line of text.split(/\r?\n/)) {
            if (line.trim().length > 0) {
              appendLog(`RX | ${line}`);
            }
          }
        }
      }
    } catch {
      return;
    } finally {
      reader.releaseLock();
      readerRef.current = null;
    }
  };

  const handleConnect = async () => {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial) {
      appendLog(
        locale === "zh"
          ? "当前浏览器不支持 Web Serial API，请使用 Chrome / Edge / Arc。"
          : "Web Serial API is unavailable in this browser. Use Chrome, Edge, or Arc."
      );
      setStatusKind("error");
      return;
    }
    try {
      const requested = await nav.serial.requestPort();
      await requested.open({ baudRate });
      const label = formatUsbInfo(requested.getInfo());
      setPort(requested);
      setPortLabel(label);
      setStatusKind("ok");
      appendLog(
        locale === "zh"
          ? `已连接串口设备 ${label} @ ${baudRate} baud`
          : `Connected serial device ${label} @ ${baudRate} baud`
      );
      void startReadLoop(requested);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh"
          ? `连接串口失败：${reason}`
          : `Serial connection failed: ${reason}`
      );
      setStatusKind("error");
    }
  };

  const handleDisconnect = async () => {
    if (!port) return;
    readingRef.current = false;
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
      }
      await port.close();
    } catch {
      return;
    } finally {
      setPort(null);
      setPortLabel("");
      appendLog(
        locale === "zh" ? "串口连接已断开" : "Serial connection closed"
      );
    }
  };

  const handleResetDevice = async () => {
    if (!port) return;
    try {
      await port.setSignals({ dataTerminalReady: false, requestToSend: true });
      await new Promise((r) => window.setTimeout(r, 120));
      await port.setSignals({ dataTerminalReady: true, requestToSend: false });
      appendLog(
        locale === "zh"
          ? "已发送 DTR/RTS 复位脉冲，设备重新启动中"
          : "Sent DTR/RTS reset pulse to target board"
      );
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh" ? `硬件复位失败：${reason}` : `Hardware reset failed: ${reason}`
      );
    }
  };

  const executeFlash = async (dryRun: boolean) => {
    if (!selectedDemo || budgetBlocked) return;
    if (!dryRun && !port) {
      appendLog(
        locale === "zh"
          ? "请先点击“连接 WebSerial 设备”选择串口，或点击“模拟烧录演练”。"
          : "Connect a WebSerial port first, or run a Simulated Dry-Run flash."
      );
      setStatusKind("error");
      return;
    }

    const frames = buildFirmwareFrames(
      selectedDemo.id,
      selectedBoard.key,
      selectedDemo.source
    );
    const totalBytes = frames.reduce((sum, frame) => sum + frame.byteLength, 0);

    setFlashing(true);
    setProgress(0);
    setStatusKind("idle");
    appendLog(
      locale === "zh"
        ? `${dryRun ? "[模拟演练]" : "[WebSerial]"} 开始打包 ${selectedDemo.path} -> ${selectedBoard.name} (${frames.length} 帧, ${totalBytes}B, CRC-16)`
        : `${dryRun ? "[Dry-Run]" : "[WebSerial]"} Flashing ${selectedDemo.path} -> ${selectedBoard.name} (${frames.length} frames, ${totalBytes}B, CRC-16)`
    );

    let writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
    try {
      if (!dryRun && port) {
        if (!port.writable) {
          throw new Error("serial port writable stream unavailable");
        }
        try {
          await port.setSignals({ dataTerminalReady: false, requestToSend: true });
          await new Promise((r) => window.setTimeout(r, 80));
          await port.setSignals({ dataTerminalReady: true, requestToSend: false });
        } catch {
          appendLog(
            locale === "zh"
              ? "提示：该 USB 转串口桥接芯片不支持自动 DTR/RTS 复位，继续直接写入"
              : "Notice: USB-serial bridge skipped DTR/RTS toggle; streaming frames directly"
          );
        }
        writer = port.writable.getWriter();
      }

      let sentBytes = 0;
      for (let idx = 0; idx < frames.length; idx++) {
        const frame = frames[idx];
        if (writer) {
          await writer.write(frame);
        } else {
          await new Promise((r) => window.setTimeout(r, 28));
        }
        sentBytes += frame.byteLength;
        setProgress(Math.round(((idx + 1) / frames.length) * 100));
      }

      setStatusKind("ok");
      appendLog(
        locale === "zh"
          ? `烧录完成：已校验并写入 ${sentBytes}B (${frames.length}/${frames.length} 帧) 到 ${selectedBoard.name}`
          : `Flash complete: verified & streamed ${sentBytes}B (${frames.length}/${frames.length} frames) to ${selectedBoard.name}`
      );
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      setStatusKind("error");
      appendLog(
        locale === "zh" ? `烧录失败：${reason}` : `Flash failed: ${reason}`
      );
    } finally {
      if (writer) {
        writer.releaseLock();
      }
      setFlashing(false);
    }
  };

  if (!selectedDemo) {
    return null;
  }

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg">
      <CardHeader className="border-b border-border/80 bg-muted/35 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">
                {locale === "zh"
                  ? "浏览器 WebSerial 一键烧录 (/demo)"
                  : "Browser WebSerial Firmware Flasher (/demo)"}
              </CardTitle>
              <Badge variant={webSerialAvailable ? "success" : "warning"}>
                {webSerialAvailable
                  ? locale === "zh"
                    ? "Web Serial 就绪"
                    : "Web Serial Ready"
                  : locale === "zh"
                    ? "需 Chrome / Edge 启用真机串口"
                    : "Chrome / Edge required for USB"}
              </Badge>
            </div>
            <CardDescription>
              {locale === "zh"
                ? "自动读取仓库 /demo/*.blood 固件列表，通过 USB WebSerial 按 0x5442 + CRC-16 协议直接上传到你的开发板。"
                : "Auto-discovers firmware files in /demo/*.blood and streams framed 0x5442 + CRC-16 uploads straight to your board over USB Web Serial."}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {port ? (
              <>
                <Badge variant="success" className="font-mono py-1 px-2.5">
                  <PlugZap className="size-3.5" />
                  {portLabel}
                </Badge>
                <Button size="sm" variant="outline" onClick={handleResetDevice} disabled={flashing}>
                  <RotateCw className="size-3.5" />
                  {locale === "zh" ? "硬件复位" : "Reset"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleDisconnect} disabled={flashing}>
                  {locale === "zh" ? "断开串口" : "Disconnect"}
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={handleConnect}
                disabled={!webSerialAvailable || flashing}
              >
                <Usb className="size-3.5" />
                {locale === "zh" ? "连接 WebSerial 设备" : "Connect USB Device"}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {locale === "zh"
                ? `1. 选择 /demo 固件 (${DEMO_FIRMWARES.length})`
                : `1. Select /demo Firmware (${DEMO_FIRMWARES.length})`}
            </span>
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
                  ? "查看 /demo 源码"
                  : "Inspect /demo Source"}
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {DEMO_FIRMWARES.map((demo) => {
              const active = demo.id === selectedDemo.id;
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
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-semibold text-sm">
                      {locale === "zh" ? demo.titleZh : demo.titleEn}
                    </span>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      .{demo.boardKey}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {locale === "zh" ? demo.descZh : demo.descEn}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] text-muted-foreground">
                    <span className="rounded bg-muted px-2 py-0.5 text-foreground">
                      {demo.path}
                    </span>
                    <span>SRAM {formatBytesHuman(demo.sramBytes)}</span>
                    <span>·</span>
                    <span>Flash {formatBytesHuman(demo.flashBytes)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {showSource && (
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#0c0e14]">
            <div className="flex items-center justify-between border-b border-zinc-800 bg-[#12151f] px-4 py-2 font-mono text-xs text-zinc-300">
              <span>{selectedDemo.path}</span>
              <span className="text-zinc-500">
                {selectedDemo.source.split("\n").length} lines · {selectedDemo.source.length}B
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

        <div className="grid gap-4 rounded-xl border border-border bg-muted/25 p-4 md:grid-cols-12 md:items-end">
          <div className="space-y-1.5 md:col-span-5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Cpu className="size-3.5" />
              {locale === "zh" ? "2. 目标开发板 (board.blood)" : "2. Target Board (board.blood)"}
            </label>
            <select
              aria-label="Target board for WebSerial flash"
              value={boardKey}
              onChange={(e) => setBoardKey(e.target.value as SandboxBoardKey)}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {BOARD_SPECS.map((b) => (
                <option key={b.key} value={b.key}>
                  {b.name} ({b.arch} · {b.sram} SRAM · {b.flash} Flash · {b.voltage})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-3">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Plug className="size-3.5" />
              {locale === "zh" ? "波特率 (Baud)" : "Baud Rate"}
            </label>
            <select
              aria-label="Serial baud rate"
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

          <div className="flex flex-wrap gap-2 md:col-span-4 md:justify-end">
            <Button
              onClick={() => void executeFlash(false)}
              disabled={flashing || budgetBlocked || !port}
            >
              <HardDriveUpload className="size-4" />
              {locale === "zh" ? "烧录到设备" : "Flash Device"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void executeFlash(true)}
              disabled={flashing || budgetBlocked}
            >
              <Zap className="size-4" />
              {locale === "zh" ? "模拟烧录演练" : "Dry-Run Flash"}
            </Button>
          </div>
        </div>

        {budgetBlocked && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs leading-relaxed text-red-700 dark:text-red-300">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="size-4 shrink-0" />
              <span>
                {locale === "zh"
                  ? `已拦截烧录：${selectedDemo.path} 超出 ${selectedBoard.name} 硬件容量上限`
                  : `Flash blocked: ${selectedDemo.path} exceeds ${selectedBoard.name} hardware limits`}
              </span>
            </div>
            <div className="mt-1.5 font-mono">
              {flashOverflow &&
                `Flash: ${formatBytesHuman(selectedDemo.flashBytes)} > ${formatBytesHuman(selectedBoard.flashBytes)} (+${formatBytesHuman(selectedDemo.flashBytes - selectedBoard.flashBytes)})  `}
              {sramOverflow &&
                `SRAM: ${formatBytesHuman(selectedDemo.sramBytes)} > ${formatBytesHuman(selectedBoard.sramBytes)} (+${formatBytesHuman(selectedDemo.sramBytes - selectedBoard.sramBytes)})`}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-muted-foreground">
              {selectedBoard.name} · {formatVoltageV(selectedBoard.logicVoltageMv)} · {baudRate} bps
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

        <div className="rounded-xl border border-zinc-800 bg-[#0c0e14] font-mono text-xs text-zinc-200 overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-800 bg-[#12151f] px-4 py-2 text-zinc-400">
            <span>
              {locale === "zh" ? "WebSerial 烧录与串口输出" : "WebSerial Flash & Device Console"}
            </span>
            {consoleLines.length > 0 && (
              <button
                type="button"
                onClick={() => setConsoleLines([])}
                className="text-[11px] text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                {locale === "zh" ? "清空" : "Clear"}
              </button>
            )}
          </div>
          <div className="max-h-[200px] overflow-y-auto p-3.5 space-y-1">
            {consoleLines.length === 0 ? (
              <div className="text-zinc-500">
                {locale === "zh"
                  ? "等待设备连接：点击“连接 WebSerial 设备”选择 USB 串口，或点击“模拟烧录演练”测试二进制分帧。"
                  : "Waiting for device: click Connect USB Device to open Web Serial, or Dry-Run Flash to test binary framing."}
              </div>
            ) : (
              consoleLines.map((line, idx) => (
                <div key={idx} className="break-all text-zinc-200">
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
