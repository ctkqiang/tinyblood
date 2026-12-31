import { ESPLoader, Transport } from "esptool-js";
import type { SandboxBoardKey } from "@/data/content";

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

export interface EspProbeOptions {
  attempts?: number;
}

export async function probeEspChip(
  port: WebSerialPort,
  baudrate: number,
  onLog: (line: string) => void,
  options: EspProbeOptions = {},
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
    const attempts = options.attempts ?? 3;
    await loader.detectChip("default_reset", attempts);
    if (!loader.chip) {
      throw new Error("No ESP ROM bootloader response");
    }

    let chipName = loader.chip.CHIP_NAME;
    if (!loader.secureDownloadMode && typeof loader.chip.getChipDescription === "function") {
      try {
        chipName = await loader.chip.getChipDescription(loader);
      } catch {
        chipName = loader.chip.CHIP_NAME;
      }
    }

    let macAddress: string | undefined;
    if (!loader.secureDownloadMode && typeof loader.chip.readMac === "function") {
      try {
        macAddress = await loader.chip.readMac(loader);
      } catch {
        macAddress = undefined;
      }
    }

    let flashSize: string | undefined;
    if (!loader.secureDownloadMode) {
      try {
        if (loader.chip.CHIP_NAME !== "ESP8266") {
          await loader.flashSpiAttach(0);
        }
        flashSize = await loader.detectFlashSize();
      } catch {
        flashSize = undefined;
      }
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

export interface AvrProbeResult {
  boardKey: SandboxBoardKey;
  chipName: string;
  signatureHex: string;
  bootloaderBaud: number;
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function mapAvrSignature(
  b0: number,
  b1: number,
  b2: number,
  baudRate: number,
): { boardKey: SandboxBoardKey; chipName: string } | null {
  if (b0 !== 0x1e) return null;
  if (b1 === 0x95 && b2 === 0x0f) {
    return baudRate === 57600
      ? { boardKey: "ArduinoNano", chipName: "ATmega328P (Old Bootloader)" }
      : { boardKey: "ArduinoUno", chipName: "ATmega328P" };
  }
  if (b1 === 0x95 && b2 === 0x16) {
    return { boardKey: "ArduinoUno", chipName: "ATmega328PB" };
  }
  if (b1 === 0x94 && b2 === 0x06) {
    return { boardKey: "ArduinoNano", chipName: "ATmega168" };
  }
  if (b1 === 0x98 && b2 === 0x01) {
    return { boardKey: "ArduinoMega", chipName: "ATmega2560" };
  }
  if (b1 === 0x95 && b2 === 0x87) {
    return { boardKey: "ArduinoLeonardo", chipName: "ATmega32U4" };
  }
  if (b1 === 0x93 && b2 === 0x0b) {
    return { boardKey: "Attiny85", chipName: "ATtiny85" };
  }
  return null;
}

async function probeAvrAtBaud(
  port: WebSerialPort,
  baudRate: number,
): Promise<AvrProbeResult | null> {
  await port.open({ baudRate });
  if (!port.readable || !port.writable) {
    await port.close();
    return null;
  }

  const reader = port.readable.getReader();
  const writer = port.writable.getWriter();
  const rxQueue: number[] = [];
  let pumpStopped = false;

  const pump = (async () => {
    try {
      while (!pumpStopped) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          for (let i = 0; i < value.length; i += 1) {
            rxQueue.push(value[i]);
          }
        }
      }
    } catch {
      return;
    }
  })();

  const waitForBytes = async (count: number, timeoutMs: number): Promise<number[] | null> => {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (rxQueue.length >= count) {
        return rxQueue.splice(0, count);
      }
      await sleepMs(15);
    }
    return null;
  };

  try {
    try {
      await port.setSignals({ dataTerminalReady: false, requestToSend: false });
      await sleepMs(60);
      await port.setSignals({ dataTerminalReady: true, requestToSend: true });
      await sleepMs(260);
    } catch {
      await sleepMs(120);
    }

    rxQueue.length = 0;
    let synced = false;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      rxQueue.length = 0;
      await writer.write(new Uint8Array([0x30, 0x20]));
      const reply = await waitForBytes(2, 180);
      if (reply && reply[0] === 0x14 && reply[1] === 0x10) {
        synced = true;
        break;
      }
    }
    if (!synced) return null;

    rxQueue.length = 0;
    await writer.write(new Uint8Array([0x75, 0x20]));
    const sig = await waitForBytes(5, 250);
    await writer.write(new Uint8Array([0x51, 0x20])).catch(() => {});
    await sleepMs(40);

    if (!sig || sig[0] !== 0x14 || sig[4] !== 0x10) {
      return null;
    }
    const mapped = mapAvrSignature(sig[1], sig[2], sig[3], baudRate);
    if (!mapped) return null;

    const hex = [sig[1], sig[2], sig[3]]
      .map((v) => v.toString(16).toUpperCase().padStart(2, "0"))
      .join(":");
    return {
      boardKey: mapped.boardKey,
      chipName: mapped.chipName,
      signatureHex: hex,
      bootloaderBaud: baudRate,
    };
  } finally {
    pumpStopped = true;
    try {
      await reader.cancel();
    } catch {
      pumpStopped = true;
    }
    await pump;
    try {
      reader.releaseLock();
    } catch {
      pumpStopped = true;
    }
    try {
      writer.releaseLock();
    } catch {
      pumpStopped = true;
    }
    try {
      await port.close();
    } catch {
      pumpStopped = true;
    }
  }
}

export async function probeAvrChip(
  port: WebSerialPort,
): Promise<AvrProbeResult | null> {
  for (const baud of [115200, 57600]) {
    try {
      const res = await probeAvrAtBaud(port, baud);
      if (res) return res;
    } catch {
      continue;
    }
  }
  return null;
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
