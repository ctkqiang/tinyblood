import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Activity,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileUp,
  HardDriveUpload,
  Monitor,
  MonitorSmartphone,
  PlugZap,
  Radar,
  RotateCw,
  SearchCheck,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
  Trash2,
  Usb,
  Wifi,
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
  detectBrowserHostOs,
  detectSiliconFromSerialBanner,
  HOST_OS_PROFILES,
  identifyUsbDevice,
  inferProgrammerId,
  parseSerialTelemetry,
  PROGRAMMER_OPTIONS,
  upgradeWithAvrSiliconProbe,
  upgradeWithEspSiliconProbe,
  upgradeWithSerialBanner,
  VIRTUAL_PLUG_PRESETS,
  type DetectedHardware,
  type HostOsId,
  type ProgrammerId,
  type VirtualPlugPreset,
} from "@/lib/usbDetect";
import {
  flashEspFirmware,
  formatUsbInfo,
  getAuthorizedWebSerialPorts,
  getWebSerialApi,
  isWebSerialSupported,
  probeAvrChip,
  probeEspChip,
  requestWebSerialPort,
  type WebSerialConnectionEvent,
  type WebSerialPort,
} from "@/lib/webserial";

interface WebSerialFlasherProps {
  locale: Locale;
}

type DemoFilterKey = "All" | "Matched" | "UI" | "Headless" | BoardFamily;

const BAUD_RATES = [9600, 57600, 115200, 230400, 460800, 921600];

const ESP_BOARD_KEYS = new Set<SandboxBoardKey>([
  "Esp8266",
  "Esp32",
  "Esp32C3",
  "Esp32S3",
  "Esp32C6",
]);

const BOARD_FAMILIES: BoardFamily[] = [
  "ESP",
  "Arduino",
  "Raspberry Pi",
  "STM32",
  "Adafruit",
  "Teensy",
  "AVR",
];

const QUICK_SERIAL_COMMANDS = [
  { key: "r", labelZh: "r 热重载", labelEn: "r Reload" },
  { key: "R", labelZh: "R 热重启", labelEn: "R Restart" },
  { key: "t", labelZh: "t 硬件表", labelEn: "t HW Table" },
  { key: "m", labelZh: "m 内存报告", labelEn: "m Memory" },
  { key: "l", labelZh: "l 中/英切换", labelEn: "l Locale" },
  { key: "h", labelZh: "h 帮助", labelEn: "h Help" },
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
  const [filterKey, setFilterKey] = useState<DemoFilterKey>("All");
  const [selectedDemoId, setSelectedDemoId] = useState(
    DEMO_FIRMWARES.find((item) => item.id === "lilygo_tdeck_wifi_analyzer_ui")?.id ??
      DEMO_FIRMWARES[0]?.id ??
      ""
  );

  const [detected, setDetected] = useState<DetectedHardware | null>(null);
  const [probingChip, setProbingChip] = useState(false);

  const [releaseTag, setReleaseTag] = useState<string | null>(null);
  const [releaseAssets, setReleaseAssets] = useState<Record<string, ReleaseAssetMatch>>({});
  const [boardKey, setBoardKey] = useState<SandboxBoardKey>(
    DEMO_FIRMWARES.find((item) => item.id === "lilygo_tdeck_wifi_analyzer_ui")?.boardKey ??
      "Esp32S3"
  );
  const [baudRate, setBaudRate] = useState<number>(115200);
  const [programmerId, setProgrammerId] = useState<ProgrammerId>("auto");
  const [hostOs, setHostOs] = useState<HostOsId>(() => detectBrowserHostOs());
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
  const probingRef = useRef(false);
  const flashingRef = useRef(false);
  const detectedRef = useRef<DetectedHardware | null>(null);
  const localeRef = useRef<Locale>(locale);
  const consoleEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    detectedRef.current = detected;
  }, [detected]);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    flashingRef.current = flashing;
  }, [flashing]);

  const recommendedSet = useMemo(
    () => new Set(detected?.recommendedDemoIds ?? []),
    [detected]
  );

  const candidateBoardSet = useMemo(
    () => new Set<SandboxBoardKey>(detected?.candidateBoardKeys ?? []),
    [detected]
  );

  const matchedDemos = useMemo(() => {
    if (!detected) return [];
    return DEMO_FIRMWARES.filter(
      (demo) =>
        recommendedSet.has(demo.id) || candidateBoardSet.has(demo.boardKey)
    );
  }, [detected, recommendedSet, candidateBoardSet]);

  const visibleDemos = useMemo(() => {
    let list = DEMO_FIRMWARES;
    if (filterKey === "Matched") {
      list = matchedDemos;
    } else if (filterKey === "UI") {
      list = DEMO_FIRMWARES.filter((d) => d.uiMode === "ui");
    } else if (filterKey === "Headless") {
      list = DEMO_FIRMWARES.filter((d) => d.uiMode === "headless");
    } else if (filterKey !== "All") {
      list = DEMO_FIRMWARES.filter((d) => d.family === filterKey);
    }
    if (!detected) return list;
    return [...list].sort((a, b) => {
      const aRec = recommendedSet.has(a.id) ? 2 : candidateBoardSet.has(a.boardKey) ? 1 : 0;
      const bRec = recommendedSet.has(b.id) ? 2 : candidateBoardSet.has(b.boardKey) ? 1 : 0;
      if (aRec !== bRec) return bRec - aRec;
      return a.id.localeCompare(b.id);
    });
  }, [filterKey, matchedDemos, detected, recommendedSet, candidateBoardSet]);

  const selectedDemo = useMemo(
    () =>
      DEMO_FIRMWARES.find((item) => item.id === selectedDemoId) ??
      DEMO_FIRMWARES[0],
    [selectedDemoId]
  );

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

  const chipMismatch = Boolean(
    detected &&
      selectedDemo &&
      detected.confidence === "silicon" &&
      detected.boardKey !== selectedDemo.boardKey
  );

  const telemetry = useMemo(
    () => parseSerialTelemetry(consoleLines),
    [consoleLines]
  );

  const sourceTokens = useMemo(
    () => (showSource && selectedDemo ? tokenizeBlood(selectedDemo.source) : []),
    [showSource, selectedDemo]
  );

  const appendLog = (line: string) => {
    const now = new Date().toTimeString().slice(0, 8);
    setConsoleLines((prev) => [...prev.slice(-140), `[${now}] ${line}`]);
  };

  const activeHostProfile = useMemo(
    () => HOST_OS_PROFILES.find((item) => item.id === hostOs) ?? HOST_OS_PROFILES[0],
    [hostOs]
  );

  const applyDetectedHardware = (
    hw: DetectedHardware,
    autoSelectTopDemo: boolean,
  ) => {
    detectedRef.current = hw;
    setDetected(hw);
    setBoardKey(hw.boardKey);
    setBaudRate(hw.recommendedBaud);
    if (autoSelectTopDemo && hw.recommendedDemoIds.length > 0) {
      const firstRec = DEMO_FIRMWARES.find(
        (item) => item.id === hw.recommendedDemoIds[0]
      );
      if (firstRec) {
        setSelectedDemoId(firstRec.id);
        setLocalBinary(null);
      }
    }
  };

  const runSiliconProbeRef = useRef<
    (
      targetPort: WebSerialPort,
      baseHw: DetectedHardware,
      mode: "auto" | "manual",
    ) => Promise<DetectedHardware | null>
  >(async () => null);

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
    if (!webSerialAvailable) return;
    let active = true;

    void getAuthorizedWebSerialPorts().then((ports) => {
      if (!active || ports.length === 0) return;
      const chosen = ports[ports.length - 1];
      const info = chosen.getInfo();
      const hw = identifyUsbDevice(info, "usb-hotplug");
      setPort(chosen);
      setPortLabel(formatUsbInfo(info));
      setProgrammerId(inferProgrammerId(info));
      applyDetectedHardware(hw, true);
      setFilterKey("Matched");
      appendLog(
        localeRef.current === "zh"
          ? `自动检测到已授权 USB 设备：${hw.deviceLabelZh} (${hw.vidHex}:${hw.pidHex} · ${hw.usbBridge})`
          : `Auto-detected authorized USB device: ${hw.deviceLabelEn} (${hw.vidHex}:${hw.pidHex} · ${hw.usbBridge})`
      );
      if (hw.needsAutoProbe) {
        void runSiliconProbeRef.current(chosen, hw, "auto");
      }
    });

    const api = getWebSerialApi();
    if (!api?.addEventListener) return;

    const handleConnect = (event: WebSerialConnectionEvent) => {
      const connectedPort =
        (event.target as WebSerialPort | null) ?? event.port ?? null;
      if (!connectedPort || typeof connectedPort.getInfo !== "function") return;
      const info = connectedPort.getInfo();
      const hw = identifyUsbDevice(info, "usb-hotplug");
      setPort(connectedPort);
      setPortLabel(formatUsbInfo(info));
      setProgrammerId(inferProgrammerId(info));
      applyDetectedHardware(hw, true);
      setFilterKey("Matched");
      appendLog(
        localeRef.current === "zh"
          ? `USB 插入自动识别：${hw.deviceLabelZh} (${hw.vidHex}:${hw.pidHex}) → 已切换目标板 .${hw.boardKey}`
          : `USB plug-in auto-detected: ${hw.deviceLabelEn} (${hw.vidHex}:${hw.pidHex}) → switched target to .${hw.boardKey}`
      );
      if (hw.needsAutoProbe) {
        void runSiliconProbeRef.current(connectedPort, hw, "auto");
      }
    };

    const handleDisconnect = (event: WebSerialConnectionEvent) => {
      const disconnectedPort =
        (event.target as WebSerialPort | null) ?? event.port ?? null;
      setPort((current) => {
        if (!current || !disconnectedPort || current === disconnectedPort) {
          setPortLabel("");
          setMonitorOpen(false);
          setDetected((prev) => (prev?.source === "preview" ? prev : null));
          appendLog(
            localeRef.current === "zh"
              ? "USB 设备已拔出，串口监视器已断开"
              : "USB device unplugged; serial monitor detached"
          );
          return null;
        }
        return current;
      });
    };

    api.addEventListener("connect", handleConnect);
    api.addEventListener("disconnect", handleDisconnect);
    return () => {
      active = false;
      api.removeEventListener?.("connect", handleConnect);
      api.removeEventListener?.("disconnect", handleDisconnect);
    };
  }, [webSerialAvailable]);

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
              const curHw = detectedRef.current;
              if (!curHw || curHw.confidence !== "silicon") {
                const bannerMatch = detectSiliconFromSerialBanner(line);
                if (bannerMatch) {
                  const baseHw =
                    curHw ?? identifyUsbDevice(activePort.getInfo(), "usb-selected");
                  const upgraded = upgradeWithSerialBanner(
                    baseHw,
                    bannerMatch.boardKey,
                    bannerMatch.chipName,
                  );
                  applyDetectedHardware(upgraded, false);
                  appendLog(
                    localeRef.current === "zh"
                      ? `串口日志自动锁定芯片：${bannerMatch.chipName} → .${upgraded.boardKey}`
                      : `Serial banner locked silicon: ${bannerMatch.chipName} → .${upgraded.boardKey}`
                  );
                }
              }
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
    if (!detected || detected.confidence !== "silicon") {
      setBoardKey(next.boardKey);
    }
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

  const runSiliconProbe = async (
    targetPort: WebSerialPort,
    baseHw: DetectedHardware,
    mode: "auto" | "manual",
  ): Promise<DetectedHardware | null> => {
    if (probingRef.current || flashingRef.current) return null;
    probingRef.current = true;
    setProbingChip(true);
    const curLocale = localeRef.current;
    try {
      await stopMonitorStream(targetPort);

      if (baseHw.supportsEspProbe) {
        appendLog(
          curLocale === "zh"
            ? "正在自动握手 ESP ROM 引导程序读取精确芯片型号、MAC 与 Flash 容量..."
            : "Auto-probing ESP ROM bootloader for exact silicon, MAC, and flash size..."
        );
        try {
          const res = await probeEspChip(targetPort, 115200, appendLog, {
            attempts: mode === "manual" ? 5 : 2,
          });
          const upgraded = upgradeWithEspSiliconProbe(
            baseHw,
            res.chipName,
            res.macAddress,
            res.flashSize,
          );
          applyDetectedHardware(upgraded, true);
          setFilterKey("Matched");
          setStatusKind("ok");
          appendLog(
            curLocale === "zh"
              ? `芯片校验成功：${res.chipName}${res.macAddress ? ` · MAC ${res.macAddress}` : ""}${res.flashSize ? ` · Flash ${res.flashSize}` : ""} → 已锁定 .${upgraded.boardKey}`
              : `Silicon verified: ${res.chipName}${res.macAddress ? ` · MAC ${res.macAddress}` : ""}${res.flashSize ? ` · Flash ${res.flashSize}` : ""} → locked to .${upgraded.boardKey}`
          );
          return upgraded;
        } catch {
          if (!baseHw.supportsAvrProbe && mode === "manual") {
            setStatusKind("error");
            appendLog(
              curLocale === "zh"
                ? "ESP ROM 握手超时：若板载无自动下载电路，请按住 BOOT 键后再点击“深度读取芯片”。"
                : "ESP ROM handshake timed out: if your board lacks auto-reset, hold BOOT and click Deep Chip Probe."
            );
            return null;
          }
        }
      }

      if (baseHw.supportsAvrProbe) {
        appendLog(
          curLocale === "zh"
            ? "未检测到 ESP 引导，正在通过 STK500v1 探测 Arduino / AVR 芯片签名..."
            : "No ESP bootloader response; probing STK500v1 Optiboot for Arduino / AVR silicon signature..."
        );
        const avrRes = await probeAvrChip(targetPort);
        if (avrRes) {
          const upgraded = upgradeWithAvrSiliconProbe(
            baseHw,
            avrRes.boardKey,
            avrRes.chipName,
            avrRes.signatureHex,
            avrRes.bootloaderBaud,
          );
          applyDetectedHardware(upgraded, true);
          setFilterKey("Matched");
          setStatusKind("ok");
          appendLog(
            curLocale === "zh"
              ? `AVR 芯片校验成功：${avrRes.chipName} (签名 ${avrRes.signatureHex} @ ${avrRes.bootloaderBaud}bps) → 已锁定 .${upgraded.boardKey}`
              : `AVR silicon verified: ${avrRes.chipName} (sig ${avrRes.signatureHex} @ ${avrRes.bootloaderBaud}bps) → locked to .${upgraded.boardKey}`
          );
          return upgraded;
        }
      }

      if (mode === "manual") {
        setStatusKind("error");
        appendLog(
          curLocale === "zh"
            ? "芯片深度识别未收到引导应答（ESP 请按住 BOOT 键重试；也可打开串口监视器按 RST 从启动日志自动识别）。"
            : "Deep silicon probe got no bootloader reply (hold BOOT on ESP, or open Serial Monitor and press RST for passive banner detection)."
        );
      } else {
        appendLog(
          curLocale === "zh"
            ? `自动引导探测未应答，已保留 USB 桥接匹配 (.${baseHw.boardKey})；按住 BOOT 点击“深度读取芯片”或打开串口监视器可进一步校验。`
            : `Auto-probe got no bootloader reply; keeping USB bridge match (.${baseHw.boardKey}). Hold BOOT and click Deep Chip Probe or open Serial Monitor.`
        );
      }
      return null;
    } finally {
      probingRef.current = false;
      setProbingChip(false);
    }
  };

  runSiliconProbeRef.current = runSiliconProbe;

  const handlePickAndAutoDetect = async (
    skipAutoProbe = false,
  ): Promise<WebSerialPort | null> => {
    try {
      const requested = await requestWebSerialPort();
      const info = requested.getInfo();
      const label = formatUsbInfo(info);
      const hw = identifyUsbDevice(info, "usb-selected");
      const prog = PROGRAMMER_OPTIONS.find((item) => item.id === programmerId);
      const effectiveHw: DetectedHardware =
        programmerId !== "auto" && prog
          ? {
              ...hw,
              supportsEspProbe: prog.supportsEspProbe,
              supportsAvrProbe: prog.supportsAvrProbe,
              needsAutoProbe: prog.supportsEspProbe || prog.supportsAvrProbe,
            }
          : hw;
      setPort(requested);
      setPortLabel(label);
      if (programmerId === "auto") {
        setProgrammerId(inferProgrammerId(info));
      }
      applyDetectedHardware(effectiveHw, true);
      setFilterKey("Matched");
      appendLog(
        locale === "zh"
          ? `USB 已连接：${effectiveHw.deviceLabelZh} (${effectiveHw.vidHex}:${effectiveHw.pidHex} · ${effectiveHw.usbBridge}) → 初步匹配 .${effectiveHw.boardKey}`
          : `USB attached: ${effectiveHw.deviceLabelEn} (${effectiveHw.vidHex}:${effectiveHw.pidHex} · ${effectiveHw.usbBridge}) → initial target .${effectiveHw.boardKey}`
      );
      if (!skipAutoProbe && effectiveHw.needsAutoProbe) {
        await runSiliconProbe(requested, effectiveHw, "auto");
      }
      return requested;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh"
          ? `未选择串口设备：${reason}`
          : `Port selection cancelled: ${reason}`
      );
      setStatusKind("error");
      return null;
    }
  };

  const handleDeepSiliconProbe = async () => {
    if (!webSerialAvailable || flashing || probingChip) return;
    const targetPort = port ?? (await handlePickAndAutoDetect(true));
    if (!targetPort) return;
    const baseHw =
      detectedRef.current ?? identifyUsbDevice(targetPort.getInfo(), "usb-selected");
    const prog = PROGRAMMER_OPTIONS.find((item) => item.id === programmerId);
    await runSiliconProbe(
      targetPort,
      {
        ...baseHw,
        supportsEspProbe:
          programmerId === "auto" ? true : prog?.supportsEspProbe ?? true,
        supportsAvrProbe:
          programmerId === "auto" ? true : prog?.supportsAvrProbe ?? true,
      },
      "manual",
    );
  };

  const handleSimulatePlugIn = (preset: VirtualPlugPreset) => {
    const base = identifyUsbDevice(preset.info, "preview");
    const hw: DetectedHardware = {
      ...base,
      source: "preview",
      confidence: preset.chipName ? "silicon" : base.confidence,
      boardKey: preset.overrideBoardKey,
      candidateBoardKeys: [preset.overrideBoardKey],
      recommendedDemoIds: preset.recommendedDemoIds,
      deviceLabelZh: `${preset.labelZh}（无硬件模拟插入预览）`,
      deviceLabelEn: `${preset.labelEn} (Virtual Plug-In Preview)`,
      chipName: preset.chipName,
      macAddress: preset.macAddress,
      flashSize: preset.flashSize,
    };
    applyDetectedHardware(hw, true);
    setFilterKey("Matched");
    setStatusKind("ok");
    appendLog(
      locale === "zh"
        ? `[预览] 模拟插入 ${preset.labelZh} (${hw.vidHex}:${hw.pidHex} · ${hw.usbBridge}) → 自动切换 .${hw.boardKey} 并筛选适配固件`
        : `[Preview] Simulated USB plug-in: ${preset.labelEn} (${hw.vidHex}:${hw.pidHex} · ${hw.usbBridge}) → switched to .${hw.boardKey}`
    );
    for (const sample of preset.sampleSerialLines) {
      appendLog(sample);
    }
  };

  const handleToggleMonitor = async () => {
    if (monitorOpen) {
      await stopMonitorStream(port);
      appendLog(locale === "zh" ? "串口监视器已断开" : "Serial monitor disconnected");
      return;
    }
    const targetPort = port ?? (await handlePickAndAutoDetect());
    if (!targetPort) return;
    try {
      void startMonitorStream(targetPort, baudRate);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      appendLog(
        locale === "zh"
          ? `打开串口监视器失败：${reason}`
          : `Failed to open serial monitor: ${reason}`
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

  const sendCommandText = async (text: string) => {
    if (text.length === 0) return;
    if (port && monitorOpen && port.writable) {
      const writer = port.writable.getWriter();
      try {
        const encoded = new TextEncoder().encode(`${text}\r\n`);
        await writer.write(encoded);
        appendLog(`TX | ${text}`);
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        appendLog(locale === "zh" ? `发送失败：${reason}` : `Send failed: ${reason}`);
      } finally {
        writer.releaseLock();
      }
      return;
    }
    if (detected?.source === "preview") {
      appendLog(`TX | ${text}`);
      if (text === "t") {
        appendLog(
          `RX | PIN=GPIO42 PIO=SPI2_ST7789_BL MODE=PWM_BL VOLT=3.29V CURR=28mA STATUS=OK`
        );
      } else if (text === "m") {
        appendLog(
          `RX | [INFO] [SRAM: ${formatBytesHuman(selectedDemo?.sramBytes ?? 40960)}/${selectedBoard.sram} (14%) +0B] budget=OK`
        );
      } else if (text === "r" || text === "R") {
        appendLog(
          locale === "zh"
            ? `RX | [INFO] 模拟触发 ${text === "r" ? "热重载 (Hot Reload)" : "热重启 (Hot Restart)"} → ${selectedDemo?.fileName}`
            : `RX | [INFO] Preview ${text === "r" ? "Hot Reload" : "Hot Restart"} → ${selectedDemo?.fileName}`
        );
      } else {
        appendLog(`RX | [INFO] ack cmd=${text}`);
      }
    }
  };

  const handleSendSerial = async (event: FormEvent) => {
    event.preventDefault();
    if (!txInput) return;
    const text = txInput;
    setTxInput("");
    await sendCommandText(text);
  };

  const handleDownloadLog = () => {
    if (consoleLines.length === 0) return;
    const blob = new Blob([`${consoleLines.join("\n")}\n`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tinyblood-serial-${boardKey.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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
          ? `当前浏览器烧录器通过 esptool-js 支持 ESP8266 / ESP32 系列；${selectedBoard.name} 请使用下方实时串口监视器调试，或通过 CLI --hardware 模式烧录。`
          : `Browser flashing uses esptool-js for ESP8266 / ESP32 chips; for ${selectedBoard.name}, use the live Serial Monitor or CLI --hardware mode.`
      );
      setStatusKind("error");
      return;
    }

    let firmwareBytes: Uint8Array | null = null;
    if (localBinary) {
      firmwareBytes = localBinary.bytes;
    } else if (matchedReleaseAsset) {
      const sourceLabel = matchedReleaseAsset.downloadUrl.startsWith("./firmware/")
        ? "CI ESP-IDF Bundle"
        : `GitHub Release (${matchedReleaseAsset.tag})`;
      appendLog(
        locale === "zh"
          ? `正在下载原生 ESP-IDF 合并固件 ${matchedReleaseAsset.name} (${sourceLabel})...`
          : `Downloading native ESP-IDF merged firmware ${matchedReleaseAsset.name} (${sourceLabel})...`
      );
      try {
        const cacheTag = matchedReleaseAsset.sha256 ? matchedReleaseAsset.sha256.slice(0, 16) : String(Date.now());
        const sep = matchedReleaseAsset.downloadUrl.includes("?") ? "&" : "?";
        const fetchUrl = `${matchedReleaseAsset.downloadUrl}${sep}v=${encodeURIComponent(cacheTag)}`;
        const res = await fetch(fetchUrl, { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        firmwareBytes = new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        appendLog(
          locale === "zh"
            ? `下载固件失败（${reason}），可点击“选择本地 .bin”直接烧录。`
            : `Failed to fetch firmware binary (${reason}). Select a local .bin file to flash directly.`
        );
        setStatusKind("error");
        return;
      }
    } else {
      appendLog(
        locale === "zh"
          ? `CI 尚未部署 ${selectedDemo.binaryFileName}；请等待 main 分支 Deploy Docs / Release 流水线完成 ESP-IDF 编译，或点击“选择本地 .bin”直接烧录。`
          : `${selectedDemo.binaryFileName} has not been deployed by CI yet. Push main to run the ESP-IDF firmware pipeline, or load a local .bin file.`
      );
      setStatusKind("error");
      return;
    }

    const digestHex = await computeSha256Hex(firmwareBytes);
    if (!localBinary && matchedReleaseAsset?.sha256) {
      if (!digestHex || digestHex !== matchedReleaseAsset.sha256) {
        appendLog(
          locale === "zh"
            ? `固件 SHA-256 校验失败，已中止烧录（期望 ${matchedReleaseAsset.sha256.slice(0, 12)}...）。`
            : `Firmware SHA-256 verification failed; flashing aborted (expected ${matchedReleaseAsset.sha256.slice(0, 12)}...).`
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

    const targetPort = port ?? (await handlePickAndAutoDetect(true));
    if (!targetPort) return;

    setFlashing(true);
    setProgress(0);
    setStatusKind("idle");

    try {
      await stopMonitorStream(targetPort);
      appendLog(
        locale === "zh"
          ? `正在通过 esptool-js 连接 ${selectedBoard.name} 引导程序并写入 ${formatBytesHuman(firmwareBytes.byteLength)} @ 0x${effectiveFlashAddress.toString(16)}...`
          : `Connecting to ${selectedBoard.name} ROM bootloader via esptool-js (${formatBytesHuman(firmwareBytes.byteLength)} @ 0x${effectiveFlashAddress.toString(16)})...`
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

      if (chipName) {
        const baseHw =
          detected ?? identifyUsbDevice(targetPort.getInfo(), "usb-selected");
        setDetected(upgradeWithEspSiliconProbe(baseHw, chipName));
      }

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

  const uiCount = DEMO_FIRMWARES.filter((d) => d.uiMode === "ui").length;
  const headlessCount = DEMO_FIRMWARES.length - uiCount;
  const canSendCommands = monitorOpen || detected?.source === "preview";

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg">
      <CardHeader className="border-b border-border/80 bg-muted/35 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">
                {locale === "zh"
                  ? "即插即识别 Web Flasher 与实时串口工作台"
                  : "Auto-Detect Web Flasher & Live Serial Workbench"}
              </CardTitle>
              <Badge variant={webSerialAvailable ? "success" : "warning"}>
                {webSerialAvailable
                  ? "Web Serial · Auto-Detect"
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
                ? "插入 USB 开发板即自动识别 VID:PID 与主控芯片，自动筛选适配的 /demo 固件（含 LILYGO T-Deck 与 M5Stack C1），一键烧录并实时解析串口遥测。"
                : "Plug in any USB board to auto-fingerprint its VID:PID and silicon chip, filter matching /demo firmwares (including LILYGO T-Deck & M5Stack C1), flash in one click, and inspect parsed live telemetry."}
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
              onClick={() => void handlePickAndAutoDetect()}
              disabled={!webSerialAvailable || flashing || probingChip}
            >
              <Radar className="size-3.5" />
              {port
                ? locale === "zh"
                  ? "重新识别 USB 设备"
                  : "Re-Detect USB"
                : locale === "zh"
                  ? "连接并自动识别设备"
                  : "Plug & Auto-Detect"}
            </Button>
            {webSerialAvailable &&
              (port || detected?.supportsEspProbe || detected?.supportsAvrProbe) && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => void handleDeepSiliconProbe()}
                disabled={flashing || probingChip}
              >
                <SearchCheck className="size-3.5" />
                {probingChip
                  ? locale === "zh"
                    ? "探测芯片中..."
                    : "Probing..."
                  : locale === "zh"
                    ? "深度读取芯片"
                    : "Deep Chip Probe"}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-muted/40 via-card to-primary/[0.04] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex size-9 items-center justify-center rounded-xl border ${
                  detected
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "border-primary/35 bg-primary/10 text-primary"
                }`}
              >
                <Radar className={`size-4 ${detected ? "" : "animate-pulse"}`} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {detected
                      ? locale === "zh"
                        ? detected.deviceLabelZh
                        : detected.deviceLabelEn
                      : locale === "zh"
                        ? "USB 自动识别雷达就绪（插入已授权设备自动感知）"
                        : "USB Auto-Detect Radar Ready (Watches Hot-Plug Events)"}
                  </span>
                  {detected && (
                    <Badge
                      variant={
                        detected.confidence === "silicon" ||
                        detected.confidence === "exact"
                          ? "success"
                          : "warning"
                      }
                      className="font-mono text-[10px]"
                    >
                      {detected.source === "preview"
                        ? locale === "zh"
                          ? "模拟插拔预览"
                          : "Preview"
                        : detected.confidence === "silicon"
                          ? locale === "zh"
                            ? "芯片已校验"
                            : "Silicon Verified"
                          : detected.confidence === "exact"
                            ? locale === "zh"
                              ? "VID:PID 精准匹配"
                              : "Exact VID:PID"
                            : locale === "zh"
                              ? "串口桥推测"
                              : "Bridge Inferred"}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {detected
                    ? `${detected.usbBridge} · ${detected.vidHex}:${detected.pidHex} · ${
                        locale === "zh" ? detected.likelyBoardsZh : detected.likelyBoardsEn
                      }`
                    : locale === "zh"
                      ? "支持 Espressif 原生 USB（ESP32-S3 / T-Deck / C3 / C6）、CH343 / CH340 / CH9102 / CP2102 / FTDI（自动握手 ESP ROM 与 Arduino STK500v1 签名）、Pico、STM32、Feather、Teensy 与 ATtiny85。"
                      : "Auto-detects Espressif Native USB (ESP32-S3 / T-Deck / C3 / C6), CH343 / CH340 / CH9102 / CP2102 / FTDI (auto-probes ESP ROM & Arduino STK500v1 silicon signatures), Pico, STM32, Feather, Teensy & ATtiny85."}
                </p>
              </div>
            </div>

            {detected && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                <Badge variant="outline">.{detected.boardKey}</Badge>
                {detected.chipName && (
                  <Badge variant="secondary">{detected.chipName}</Badge>
                )}
                {detected.macAddress && (
                  <Badge variant="outline">MAC {detected.macAddress}</Badge>
                )}
                {detected.flashSize && (
                  <Badge variant="outline">Flash {detected.flashSize}</Badge>
                )}
                <Badge variant="outline">
                  {formatVoltageV(selectedBoard.logicVoltageMv)}
                </Badge>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground mr-1">
              <Sparkles className="size-3 text-primary" />
              {locale === "zh"
                ? "无硬件模拟插拔测试："
                : "Test Auto-Detect (No Cable):"}
            </span>
            {VIRTUAL_PLUG_PRESETS.map((preset) => {
              const active =
                detected?.source === "preview" &&
                detected.boardKey === preset.overrideBoardKey &&
                detected.recommendedDemoIds[0] === preset.recommendedDemoIds[0];
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSimulatePlugIn(preset)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/80 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <Usb className="size-3 text-primary" />
                  <span>{locale === "zh" ? preset.labelZh : preset.labelEn}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {preset.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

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
            {(
              [
                {
                  id: "All" as DemoFilterKey,
                  label: locale === "zh" ? "全部" : "All",
                  count: DEMO_FIRMWARES.length,
                },
                ...(detected
                  ? [
                      {
                        id: "Matched" as DemoFilterKey,
                        label:
                          locale === "zh"
                            ? `适配本板 (.${detected.boardKey})`
                            : `Matched (.${detected.boardKey})`,
                        count: matchedDemos.length,
                      },
                    ]
                  : []),
                {
                  id: "UI" as DemoFilterKey,
                  label: locale === "zh" ? "带屏幕 UI" : "Screen UI",
                  count: uiCount,
                },
                {
                  id: "Headless" as DemoFilterKey,
                  label: locale === "zh" ? "无界面 / 纯日志" : "Log Only",
                  count: headlessCount,
                },
                ...BOARD_FAMILIES.map((family) => ({
                  id: family as DemoFilterKey,
                  label: family,
                  count: DEMO_FIRMWARES.filter((d) => d.family === family).length,
                })),
              ] as Array<{ id: DemoFilterKey; label: string; count: number }>
            ).map((tab) => {
              const active = filterKey === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterKey(tab.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="grid max-h-[360px] gap-3 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-3">
            {visibleDemos.map((demo) => {
              const active = demo.id === selectedDemo.id;
              const asset = releaseAssets[demo.binaryFileName];
              const isRec = recommendedSet.has(demo.id);
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleSelectDemo(demo.id)}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? "border-primary bg-primary/10 shadow-sm"
                      : isRec
                        ? "border-emerald-500/45 bg-emerald-500/[0.04] hover:border-primary/60"
                        : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex w-full flex-wrap items-start justify-between gap-2">
                    <span className="font-semibold text-sm leading-snug">
                      {locale === "zh" ? demo.titleZh : demo.titleEn}
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {isRec && (
                        <Badge variant="success" className="text-[10px]">
                          {locale === "zh" ? "适配本机" : "Matched"}
                        </Badge>
                      )}
                      {demo.deviceTag && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {demo.deviceTag}
                        </Badge>
                      )}
                      <Badge
                        variant={demo.uiMode === "ui" ? "default" : "secondary"}
                        className="gap-1 text-[10px]"
                      >
                        {demo.uiMode === "ui" ? (
                          <MonitorSmartphone className="size-2.5" />
                        ) : (
                          <Terminal className="size-2.5" />
                        )}
                        {demo.uiMode === "ui"
                          ? locale === "zh"
                            ? "屏幕 UI"
                            : "UI"
                          : locale === "zh"
                            ? "纯日志"
                            : "Log Only"}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {locale === "zh" ? demo.descZh : demo.descEn}
                  </p>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-muted-foreground">
                    <span className="rounded bg-muted px-2 py-0.5 text-foreground">
                      {demo.path}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span>.{demo.boardKey}</span>
                      <span>·</span>
                      <span
                        className={
                          asset
                            ? "font-semibold text-emerald-600 dark:text-emerald-400"
                            : undefined
                        }
                      >
                        {asset
                          ? locale === "zh"
                            ? "可直接烧录 .bin"
                            : "Ready .bin"
                          : `0x${demo.flashAddress.toString(16)}`}
                      </span>
                    </div>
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

        {chipMismatch && detected && (
          <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-4 shrink-0" />
              <span>
                {locale === "zh"
                  ? `芯片差异提示：当前识别到 .${detected.boardKey}（${detected.chipName ?? detected.usbBridge}），但所选示例默认面向 .${selectedDemo.boardKey}。`
                  : `Chip mismatch notice: detected .${detected.boardKey} (${detected.chipName ?? detected.usbBridge}), while selected demo targets .${selectedDemo.boardKey}.`}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFilterKey("Matched")}
            >
              {locale === "zh" ? "查看适配固件" : "Show Matching Demos"}
            </Button>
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

          <div className="space-y-1.5 lg:col-span-3">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Usb className="size-3.5" />
              {locale === "zh" ? "烧录器 / USB 芯片" : "Programmer / Bridge"}
            </label>
            <select
              aria-label={
                locale === "zh"
                  ? "选择 USB 串口烧录器芯片"
                  : "Select USB programmer or UART bridge"
              }
              value={programmerId}
              onChange={(e) => {
                const nextId = e.target.value as ProgrammerId;
                setProgrammerId(nextId);
                const opt = PROGRAMMER_OPTIONS.find((item) => item.id === nextId);
                if (opt) {
                  setBaudRate(opt.defaultBaud);
                }
              }}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {PROGRAMMER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {locale === "zh" ? opt.labelZh : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <label className="text-xs font-medium text-muted-foreground">
              {locale === "zh" ? "宿主系统与端口格式" : "Host OS & Port Format"}
            </label>
            <select
              aria-label={
                locale === "zh"
                  ? "选择宿主操作系统端口格式"
                  : "Select host OS serial port convention"
              }
              value={hostOs}
              onChange={(e) => setHostOs(e.target.value as HostOsId)}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground outline-none focus:border-primary cursor-pointer"
            >
              {HOST_OS_PROFILES.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {locale === "zh" ? prof.labelZh : prof.labelEn} ({prof.defaultPort})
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 lg:col-span-12">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={eraseAll}
                  onChange={(e) => setEraseAll(e.target.checked)}
                  className="size-3.5 rounded border-border accent-primary"
                />
                <span>{locale === "zh" ? "烧录前清空 Flash" : "Erase all flash"}</span>
              </label>
              <span className="font-mono text-[11px] text-muted-foreground">
                {locale === "zh" ? "端口规范：" : "Port:"} {activeHostProfile.portPattern}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
            {isEspBoard ? (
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
            ) : matchedReleaseAsset?.downloads &&
              matchedReleaseAsset.downloads.length > 0 ? (
              matchedReleaseAsset.downloads.map((dl) => (
                <Button key={dl.format} asChild variant="default">
                  <a href={dl.url} download={dl.file}>
                    <Download className="size-4" />
                    {locale === "zh"
                      ? `下载 .${dl.format}`
                      : `Download .${dl.format}`}
                  </a>
                </Button>
              ))
            ) : (
              <Button
                onClick={() => void handleInstallAndFlash()}
                disabled={flashing || budgetBlocked || !webSerialAvailable}
              >
                <HardDriveUpload className="size-4" />
                {locale === "zh" ? "安装并烧录固件" : "Install & Flash"}
              </Button>
            )}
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
        </div>

        {!isEspBoard && matchedReleaseAsset?.flashCmd && (
          <div className="rounded-xl border border-border/80 bg-muted/30 px-4 py-3 text-xs space-y-1">
            <div className="font-semibold text-foreground">
              {locale === "zh"
                ? `${selectedBoard.name} 原生烧录方式（${matchedReleaseAsset.flashMethod ?? "CLI"} · ${activeHostProfile.labelZh}）`
                : `Native Flash Command for ${selectedBoard.name} (${matchedReleaseAsset.flashMethod ?? "CLI"} · ${activeHostProfile.labelEn})`}
            </div>
            <div className="font-mono text-[11px] text-primary break-all">
              {matchedReleaseAsset.flashCmd
                .replace(/\/dev\/cu\.usb[a-zA-Z0-9_-]*/g, activeHostProfile.defaultPort)
                .replace(/\/dev\/tty(?:USB|ACM)\d+/g, activeHostProfile.defaultPort)}
              {programmerId !== "auto" ? ` --programmer ${programmerId}` : ""}
            </div>
          </div>
        )}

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

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-border/80 bg-card/80 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Activity className="size-3 text-primary" />
              <span>{locale === "zh" ? "实时 SRAM 占用" : "Live SRAM Load"}</span>
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-foreground">
              {telemetry.sramPct !== null
                ? `${telemetry.sramPct}%`
                : `${Math.min(100, Math.round((selectedDemo.sramBytes * 100) / selectedBoard.sramBytes))}%`}
            </div>
          </div>
          <div className="rounded-xl border border-border/80 bg-card/80 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Wifi className="size-3 text-primary" />
              <span>{locale === "zh" ? "WiFi 扫描 / 峰值" : "WiFi APs / Peak"}</span>
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-foreground">
              {telemetry.wifiAps !== null
                ? `${telemetry.wifiAps} AP · ${telemetry.peakRssiDbm ?? "--"} dBm`
                : "--"}
            </div>
          </div>
          <div className="rounded-xl border border-border/80 bg-card/80 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Terminal className="size-3 text-primary" />
              <span>{locale === "zh" ? "HTTP 请求日志" : "HTTP Log Hits"}</span>
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-foreground">
              {telemetry.httpHits > 0
                ? `${telemetry.httpHits} req`
                : selectedDemo.uiMode === "ui"
                  ? "UI Mode"
                  : "Log Ready"}
            </div>
          </div>
          <div className="rounded-xl border border-border/80 bg-card/80 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldAlert className="size-3 text-primary" />
              <span>{locale === "zh" ? "电气耐压守卫" : "Voltage Guard"}</span>
            </div>
            <div
              className={`mt-1 font-mono text-sm font-bold ${
                telemetry.overVoltageAlert
                  ? "text-red-500"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {telemetry.overVoltageAlert
                ? "OVER-V!"
                : `${formatVoltageV(selectedBoard.logicVoltageMv)} OK`}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-zinc-50 font-mono text-xs text-zinc-800 overflow-hidden dark:border-zinc-800 dark:bg-[#0c0e14] dark:text-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-zinc-100/90 px-4 py-2 text-zinc-600 dark:border-zinc-800 dark:bg-[#12151f] dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <span
                className={`size-2 rounded-full ${
                  monitorOpen
                    ? "bg-emerald-500 dark:bg-emerald-400"
                    : flashing
                      ? "bg-amber-500 dark:bg-amber-400"
                      : detected?.source === "preview"
                        ? "bg-sky-500 dark:bg-sky-400"
                        : "bg-zinc-400 dark:bg-zinc-600"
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
                <>
                  <button
                    type="button"
                    onClick={handleDownloadLog}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-zinc-200/80 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Download className="size-3" />
                    {locale === "zh" ? "导出日志" : "Export"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsoleLines([])}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    <Trash2 className="size-3" />
                    {locale === "zh" ? "清空" : "Clear"}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-b border-border/70 bg-zinc-100/50 px-3 py-1.5 dark:border-zinc-800/80 dark:bg-[#0f121a]">
            <span className="text-[10px] text-zinc-500 mr-1">
              {locale === "zh" ? "快捷串口指令：" : "Quick Commands:"}
            </span>
            {QUICK_SERIAL_COMMANDS.map((cmd) => (
              <button
                key={cmd.key}
                type="button"
                disabled={!canSendCommands}
                onClick={() => void sendCommandText(cmd.key)}
                className="rounded border border-border bg-background px-2 py-0.5 text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-45 cursor-pointer"
              >
                {locale === "zh" ? cmd.labelZh : cmd.labelEn}
              </button>
            ))}
          </div>

          <div className="h-[240px] overflow-y-auto p-3.5 space-y-1">
            {consoleLines.length === 0 ? (
              <div className="text-zinc-500">
                {locale === "zh"
                  ? "插入 USB 开发板点击“连接并自动识别设备”，或点击上方“无硬件模拟插拔测试”（如 LILYGO T-Deck / M5Stack C1）即可体验自动识别、固件筛选与实时串口遥测。"
                  : "Plug in a USB board and click Plug & Auto-Detect—or click any Test Auto-Detect preset (such as LILYGO T-Deck or M5Stack C1) above—to preview hardware fingerprinting, demo matching, and live serial telemetry."}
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
              disabled={!canSendCommands}
              placeholder={
                canSendCommands
                  ? locale === "zh"
                    ? "输入串口指令发送给设备（回车发送）..."
                    : "Type a serial command to send to device (Enter)..."
                  : locale === "zh"
                    ? "打开串口监视器或模拟插拔后可直接向设备发送指令"
                    : "Open Serial Monitor or pick a preview board to send commands"
              }
              className="h-8 flex-1 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600"
            />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              disabled={!canSendCommands || txInput.length === 0}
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
