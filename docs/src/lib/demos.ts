import { BOARD_SPECS, type SandboxBoardKey } from "@/data/content";

export interface DemoFirmwareEntry {
  id: string;
  path: string;
  fileName: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  boardKey: SandboxBoardKey;
  sramBytes: number;
  flashBytes: number;
  defaultBaud: number;
  source: string;
}

const RAW_DEMO_MODULES = import.meta.glob("../../demo/*.blood", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const VALID_BOARD_KEYS = new Set<string>(BOARD_SPECS.map((b) => b.key));

function detectBoardKey(source: string): SandboxBoardKey {
  const match = source.match(/MonitorSession\.new\([\s\S]*?\.([A-Za-z0-9_]+)/);
  if (match && VALID_BOARD_KEYS.has(match[1])) {
    return match[1] as SandboxBoardKey;
  }
  return "Esp8266";
}

function detectStagedMemory(source: string): { sramBytes: number; flashBytes: number } {
  const match = source.match(/stage_image\(\s*(\d+)\s*,\s*(\d+)/);
  if (match) {
    return {
      sramBytes: Number.parseInt(match[1], 10) || 32768,
      flashBytes: Number.parseInt(match[2], 10) || 262144,
    };
  }
  return { sramBytes: 32768, flashBytes: 262144 };
}

function formatDemoMeta(fileName: string): {
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
} {
  if (fileName === "esp8266_wifi_scanner.blood") {
    return {
      titleZh: "ESP8266 2.4GHz WiFi 扫描器",
      titleEn: "ESP8266 2.4GHz WiFi Scanner",
      descZh: "扫描周围 2.4GHz WiFi 热点、按 RSSI 排序输出信号强度，并附带逐行 SRAM 增量与 RF/UART 遥测。",
      descEn: "Scans nearby 2.4GHz access points sorted by RSSI with per-AP SRAM deltas and RF/UART telemetry.",
    };
  }
  const stem = fileName.replace(/\.blood$/, "").replace(/_/g, " ");
  const titled = stem.replace(/\b\w/g, (ch) => ch.toUpperCase());
  return {
    titleZh: `${titled} 固件示例`,
    titleEn: `${titled} Demo`,
    descZh: `来自 /demo/${fileName} 的可烧录 Blood 固件源码。`,
    descEn: `Flashable Blood firmware demo loaded from /demo/${fileName}.`,
  };
}

export const DEMO_FIRMWARES: DemoFirmwareEntry[] = Object.entries(RAW_DEMO_MODULES)
  .filter(([filePath]) => !filePath.endsWith("_tests.blood"))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([filePath, source]) => {
    const fileName = filePath.split("/").pop() ?? "demo.blood";
    const id = fileName.replace(/\.blood$/, "");
    const boardKey = detectBoardKey(source);
    const board = BOARD_SPECS.find((b) => b.key === boardKey) ?? BOARD_SPECS[0];
    const { sramBytes, flashBytes } = detectStagedMemory(source);
    const meta = formatDemoMeta(fileName);
    return {
      id,
      path: `/demo/${fileName}`,
      fileName,
      titleZh: meta.titleZh,
      titleEn: meta.titleEn,
      descZh: meta.descZh,
      descEn: meta.descEn,
      boardKey,
      sramBytes,
      flashBytes,
      defaultBaud: board.defaultBaud,
      source,
    };
  });
