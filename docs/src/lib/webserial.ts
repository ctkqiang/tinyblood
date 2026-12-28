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

export interface NavigatorWithSerial extends Navigator {
  serial?: {
    requestPort: () => Promise<WebSerialPort>;
    getPorts: () => Promise<WebSerialPort[]>;
  };
}

export function isWebSerialSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  return Boolean((navigator as NavigatorWithSerial).serial);
}

export function formatUsbInfo(info: WebSerialPortInfo): string {
  if (info.usbVendorId === undefined && info.usbProductId === undefined) {
    return "USB Serial Device";
  }
  const vid = (info.usbVendorId ?? 0).toString(16).toUpperCase().padStart(4, "0");
  const pid = (info.usbProductId ?? 0).toString(16).toUpperCase().padStart(4, "0");
  return `VID:0x${vid} PID:0x${pid}`;
}

export function crc16Ccitt(bytes: Uint8Array): number {
  let crc = 0xffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

export function encodeTinyBloodFrame(
  opcode: number,
  seq: number,
  payload: Uint8Array
): Uint8Array {
  const headerLen = 12;
  const frame = new Uint8Array(headerLen + payload.length + 2);
  const view = new DataView(frame.buffer);
  view.setUint16(0, 0x5442, false);
  view.setUint8(2, 1);
  view.setUint8(3, opcode);
  view.setUint32(4, seq >>> 0, true);
  view.setUint16(8, 0, true);
  view.setUint16(10, payload.length, true);
  frame.set(payload, headerLen);
  const crc = crc16Ccitt(frame.subarray(0, headerLen + payload.length));
  view.setUint16(headerLen + payload.length, crc, true);
  return frame;
}

export function buildFirmwareFrames(
  firmwareId: string,
  boardKey: string,
  source: string,
  chunkSize = 256
): Uint8Array[] {
  const encoder = new TextEncoder();
  const manifestBytes = encoder.encode(`${firmwareId}|${boardKey}|${source.length}`);
  const sourceBytes = encoder.encode(source);
  const frames: Uint8Array[] = [];
  let seq = 1;

  frames.push(encodeTinyBloodFrame(0x01, seq++, manifestBytes));
  for (let offset = 0; offset < sourceBytes.length; offset += chunkSize) {
    const slice = sourceBytes.subarray(offset, Math.min(sourceBytes.length, offset + chunkSize));
    frames.push(encodeTinyBloodFrame(0x02, seq++, slice));
  }
  frames.push(encodeTinyBloodFrame(0x03, seq++, new Uint8Array(0)));
  return frames;
}
