import { BOARD_SPECS, type SandboxBoardKey } from "@/data/content";
import { REPO_NAME, REPO_OWNER } from "@/lib/release";

export interface DemoFirmwareEntry {
  id: string;
  path: string;
  fileName: string;
  binaryFileName: string;
  flashAddress: number;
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

export interface ReleaseAssetMatch {
  name: string;
  downloadUrl: string;
  sizeBytes: number;
  tag: string;
}

const RAW_DEMO_MODULES = import.meta.glob("../../../demo/*.blood", {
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
      descZh: "烧录到 ESP8266 后立即扫描周围 2.4GHz 热点，通过串口实时输出信号强度、信道、加密方式与内存遥测。",
      descEn: "Flash onto an ESP8266 to scan nearby 2.4GHz networks and stream RSSI, channel, auth mode, and memory telemetry over serial.",
    };
  }
  const stem = fileName.replace(/\.blood$/, "").replace(/_/g, " ");
  const titled = stem.replace(/\b\w/g, (ch) => ch.toUpperCase());
  return {
    titleZh: `${titled} 固件示例`,
    titleEn: `${titled} Firmware`,
    descZh: `来自 /demo/${fileName} 的官方示例固件，发布后可通过 GitHub Release 二进制一键烧录。`,
    descEn: `Official firmware demo from /demo/${fileName}, installable directly from GitHub Releases.`,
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
      binaryFileName: `${id}.bin`,
      flashAddress: 0x0,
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

interface GithubAssetResponse {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GithubReleaseWithAssets {
  tag_name?: string;
  assets?: GithubAssetResponse[];
}

export async function fetchReleaseFirmwareAssets(): Promise<{
  tag: string | null;
  assets: Record<string, ReleaseAssetMatch>;
}> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!res.ok) {
      return { tag: null, assets: {} };
    }
    const data = (await res.json()) as GithubReleaseWithAssets;
    const tag = typeof data.tag_name === "string" ? data.tag_name : null;
    const map: Record<string, ReleaseAssetMatch> = {};
    if (Array.isArray(data.assets) && tag) {
      for (const asset of data.assets) {
        if (
          typeof asset.name === "string" &&
          typeof asset.browser_download_url === "string"
        ) {
          map[asset.name] = {
            name: asset.name,
            downloadUrl: asset.browser_download_url,
            sizeBytes: typeof asset.size === "number" ? asset.size : 0,
            tag,
          };
        }
      }
    }
    return { tag, assets: map };
  } catch {
    return { tag: null, assets: {} };
  }
}
