import { ESPLoader, Transport } from "esptool-js";

export interface WebSerialPortInfo {
  usbVendorId?: number;
  usbProductId?: number;
}

export interface WebSerialSignals {
  dataTerminalReady?: boolean;
  requestToSend?: boolean;
  break?: boolean;
}

export interface WebSerialPort {
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  setSignals: (signals: WebSerialSignals) => Promise<void>;
  getInfo: () => WebSerialPortInfo;
}

export interface WebSerialConnectionEvent extends Event {
  target: EventTarget | null;
  port?: WebSerialPort;
}

export interface WebSerialApi {
  requestPort: () => Promise<WebSerialPort>;
  getPorts: () => Promise<WebSerialPort[]>;
  addEventListener?: (
    type: "connect" | "disconnect",
    listener: (event: WebSerialConnectionEvent) => void,
  ) => void;
  removeEventListener?: (
    type: "connect" | "disconnect",
    listener: (event: WebSerialConnectionEvent) => void,
  ) => void;
}

export interface NavigatorWithSerial extends Navigator {
  serial?: WebSerialApi;
}

export function getWebSerialApi(): WebSerialApi | null {
  if (typeof navigator === "undefined") return null;
  return (navigator as NavigatorWithSerial).serial ?? null;
}

export function isWebSerialSupported(): boolean {
  return getWebSerialApi() !== null;
}

export function formatUsbInfo(info: WebSerialPortInfo): string {
  if (info.usbVendorId === undefined && info.usbProductId === undefined) {
    return "USB Serial";
  }
  const vid = (info.usbVendorId ?? 0).toString(16).toUpperCase().padStart(4, "0");
  const pid = (info.usbProductId ?? 0).toString(16).toUpperCase().padStart(4, "0");
  return `VID:0x${vid} PID:0x${pid}`;
}

export async function getAuthorizedWebSerialPorts(): Promise<WebSerialPort[]> {
  const api = getWebSerialApi();
  if (!api) return [];
  try {
    return await api.getPorts();
  } catch {
    return [];
  }
}

export async function requestWebSerialPort(): Promise<WebSerialPort> {
  const api = getWebSerialApi();
  if (!api) {
    throw new Error("Web Serial API is not supported in this browser");
  }
  return api.requestPort();
}

export interface EspProbeResult {
  chipName: string;
  macAddress?: string;
  flashSize?: string;
}

export async function probeEspChip(
  port: WebSerialPort,
  baudrate: number,
  onLog: (line: string) => void,
): Promise<EspProbeResult> {
  const transport = new Transport(
    port as unknown as ConstructorParameters<typeof Transport>[0],
    false,
  );
  const terminal = {
    clean: () => {},
    writeLine: (line: string) => {
      const clean = line.trim();
      if (clean.length > 0) onLog(clean);
    },
    write: (chunk: string) => {
      const clean = chunk.trim();
      if (clean.length > 0) onLog(clean);
    },
  };

  try {
    const loader = new ESPLoader({
      transport,
      baudrate,
      romBaudrate: 115200,
      terminal,
    });
    const chipName = await loader.main();
    let macAddress: string | undefined;
    let flashSize: string | undefined;
    try {
      const chip = (loader as unknown as {
        chip?: { readMac?: (l: ESPLoader) => Promise<string> };
      }).chip;
      if (chip?.readMac) {
        macAddress = await chip.readMac(loader);
      }
    } catch {
      macAddress = undefined;
    }
    try {
      const getSize = (loader as unknown as { getFlashSize?: () => Promise<number> })
        .getFlashSize;
      if (getSize) {
        const kb = await getSize.call(loader);
        if (typeof kb === "number" && kb > 0) {
          flashSize = kb >= 1024 ? `${Math.round(kb / 1024)}MB` : `${kb}KB`;
        }
      }
    } catch {
      flashSize = undefined;
    }
    try {
      await loader.after("hard_reset");
    } catch {
      onLog("Probe complete");
    }
    return { chipName, macAddress, flashSize };
  } finally {
    try {
      await transport.disconnect();
    } catch {
      onLog("USB probe transport released");
    }
  }
}

export interface EspFlashParams {
  port: WebSerialPort;
  baudrate: number;
  firmware: Uint8Array;
  address: number;
  eraseAll: boolean;
  onLog: (line: string) => void;
  onProgress: (percent: number, written: number, total: number) => void;
}

export async function flashEspFirmware(params: EspFlashParams): Promise<string> {
  const transport = new Transport(
    params.port as unknown as ConstructorParameters<typeof Transport>[0],
    false,
  );
  const terminal = {
    clean: () => {},
    writeLine: (line: string) => {
      const clean = line.trim();
      if (clean.length > 0) params.onLog(clean);
    },
    write: (chunk: string) => {
      const clean = chunk.trim();
      if (clean.length > 0) params.onLog(clean);
    },
  };

  try {
    const loader = new ESPLoader({
      transport,
      baudrate: params.baudrate,
      romBaudrate: 115200,
      terminal,
    });

    const chipName = await loader.main();
    params.onLog(`Chip detected: ${chipName}`);

    await loader.writeFlash({
      fileArray: [{ data: params.firmware, address: params.address }],
      flashMode: "keep",
      flashFreq: "keep",
      flashSize: "keep",
      eraseAll: params.eraseAll,
      compress: true,
      reportProgress: (_fileIndex, written, total) => {
        const pct = total > 0 ? Math.min(100, Math.round((written / total) * 100)) : 0;
        params.onProgress(pct, written, total);
      },
    });

    await loader.after("hard_reset");
    return chipName;
  } finally {
    try {
      await transport.disconnect();
    } catch {
      return "";
    }
  }
}
