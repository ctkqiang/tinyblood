import { WIFI_NETWORKS, type Locale, type PinTelemetryRow, type WifiAp } from "@/data/content";

export type SandboxBoardKey =
  | "Esp8266"
  | "Esp32"
  | "Esp32C3"
  | "ArduinoUno"
  | "AdafruitFeather";

export interface SandboxBoardLimit {
  key: SandboxBoardKey;
  name: string;
  arch: string;
  sramBytes: number;
  flashBytes: number;
  logicVoltageMv: number;
  maxCurrentMa: number;
}

export const SANDBOX_BOARDS: Record<SandboxBoardKey, SandboxBoardLimit> = {
  Esp8266: {
    key: "Esp8266",
    name: "ESP8266",
    arch: "xtensa32",
    sramBytes: 81920,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 12,
  },
  Esp32: {
    key: "Esp32",
    name: "ESP32",
    arch: "xtensa32",
    sramBytes: 532480,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
  },
  Esp32C3: {
    key: "Esp32C3",
    name: "ESP32-C3",
    arch: "riscv32",
    sramBytes: 409600,
    flashBytes: 4194304,
    logicVoltageMv: 3300,
    maxCurrentMa: 40,
  },
  ArduinoUno: {
    key: "ArduinoUno",
    name: "Arduino Uno",
    arch: "avr",
    sramBytes: 2048,
    flashBytes: 32256,
    logicVoltageMv: 5000,
    maxCurrentMa: 40,
  },
  AdafruitFeather: {
    key: "AdafruitFeather",
    name: "Adafruit Feather M4",
    arch: "thumbv7em",
    sramBytes: 196608,
    flashBytes: 524288,
    logicVoltageMv: 3300,
    maxCurrentMa: 20,
  },
};

export interface SandboxPreset {
  id: string;
  labelZh: string;
  labelEn: string;
  board: SandboxBoardKey;
  code: string;
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: "esp8266-wifi",
    labelZh: "ESP8266 WiFi 扫描器",
    labelEn: "ESP8266 WiFi Scanner",
    board: "Esp8266",
    code: `namespace sandbox.esp8266_wifi

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader, SimEsp8266Radio } {
        let session = tinyblood.monitor.MonitorSession.new("esp8266-wifi", .Esp8266, "/dev/cu.usbserial-8266")
        session.stage_image(30208, 327680, "wifi.blood", 6, "WifiRadio.scan_networks()")
        session.record_pin_telemetry("GPIO2", "LED_BUILTIN", 301, "OUTPUT", 3290, 6, "SCAN BLINK", 64, "wifi.blood", 7, "gpio.write(GPIO2, LOW)")
        session.record_pin_telemetry("TX0/IO1", "UART0_TX", 302, "UART", 3300, 8, "115200 8N1", 256, "wifi.blood", 8, "uart0.write(frame)")
        session.record_pin_telemetry("RF_2G4", "WIFI_STA", 303, "RF_RX", 3270, 72, "CH 1..13", 16384, "wifi.blood", 9, "wifi.scan_start(STA)")
        session.record_pin_telemetry("A0", "ADC0_VDD", 304, "ADC", 3280, 1, "VDD 3.28V", 32, "wifi.blood", 10, "adc.read_vdd()")
        session.ingest_line(.Info, "wifi.blood", 11, 28672, 327680, "ESP8266 WiFi STA mode ready")
        let _ = WifiRadio.scan_networks()
    }
}`,
  },
  {
    id: "esp32-sensor",
    labelZh: "ESP32-C3 电机与 ADC",
    labelEn: "ESP32-C3 PWM & ADC",
    board: "Esp32C3",
    code: `namespace sandbox.esp32_motor

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("esp32-motor", .Esp32C3, "/dev/cu.usbmodem101")
        session.stage_image(41264, 312400, "motor.blood", 6, "pwm.write(GPIO2, 75)")
        session.record_pin_telemetry("GPIO2", "PIO0/SM0", 101, "PWM", 3280, 18, "DUTY 75%", 128, "motor.blood", 7, "pwm.write(GPIO2, 75)")
        session.record_pin_telemetry("GPIO4", "ADC1/CH4", 102, "ADC", 1650, 2, "RAW 2048", 64, "motor.blood", 8, "adc.sample(GPIO4)")
        session.ingest_line(.Info, "motor.blood", 9, 41200, 312400, "PWM DUTY 75%")
        session.ingest_line(.Debug, "motor.blood", 10, 41264, 312400, "ADC 1.65V nominal")
    }
}`,
  },
  {
    id: "overflow-20mb",
    labelZh: "20MB 固件溢出拦截",
    labelEn: "20MB Overflow Guard",
    board: "Esp32",
    code: `namespace sandbox.overflow_guard

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("camera-fw", .Esp32, "/dev/cu.usbserial-1")
        session.stage_image(131072, 20971520, "model_weights.blood", 6, "pub const WEIGHTS: [u8; 20971520] = load_blob()")
        session.ingest_line(.Warn, "model_weights.blood", 7, 131072, 20971520, "Staging 20MB model weights to 4MB ESP32")
    }
}`,
  },
  {
    id: "overvoltage-alert",
    labelZh: "引脚过压硬件告警",
    labelEn: "Pin Over-Voltage Alert",
    board: "Esp32",
    code: `namespace sandbox.voltage_guard

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("power-test", .Esp32, "/dev/cu.usbserial-2")
        session.stage_image(36864, 290816, "power.blood", 6, "adc.read(GPIO5)")
        session.record_pin_telemetry("GPIO2", "PIO0/SM0", 201, "PWM", 3300, 15, "DUTY 50%", 96, "power.blood", 7, "pwm.set(GPIO2, 50)")
        session.record_pin_telemetry("GPIO5", "ADC1/CH5", 202, "ADC", 4950, 22, "SPIKE", 64, "power.blood", 8, "adc.read(GPIO5)")
        session.ingest_line(.Warn, "power.blood", 9, 36864, 290816, "Detected 4.95V input on 3.30V ESP32 GPIO5")
    }
}`,
  },
  {
    id: "arduino-uno",
    labelZh: "Arduino Uno 2KB SRAM",
    labelEn: "Arduino Uno 2KB SRAM",
    board: "ArduinoUno",
    code: `namespace sandbox.uno_blink

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("uno-blink", .ArduinoUno, "/dev/cu.usbmodem14101")
        session.stage_image(512, 4120, "blink.blood", 6, "gpio.write(D13, HIGH)")
        session.record_pin_telemetry("D13", "PORTB5", 10, "OUTPUT", 4980, 14, "HIGH", 32, "blink.blood", 7, "gpio.write(D13, HIGH)")
        session.ingest_line(.Info, "blink.blood", 8, 264, 4120, "GPIO13 configured OUTPUT")
        session.ingest_line(.Debug, "blink.blood", 9, 328, 4120, "LED HIGH")
        session.ingest_line(.Debug, "blink.blood", 10, 312, 4120, "LED LOW")
    }
}`,
  },
];

export interface SandboxLogRow {
  seq: number;
  ms: number;
  level: string;
  source: string;
  sram: number;
  sramDelta: number;
  flash: number;
  flashDelta: number;
  highMem: boolean;
  message: string;
}

export interface SandboxFault {
  kind: "FlashOverflow" | "SramOverflow" | "OverVoltage";
  line: number;
  file: string;
  sourceCode: string;
  usedLabel: string;
  limitLabel: string;
  excessLabel: string;
}

export interface SandboxExecutionResult {
  runId: string;
  board: SandboxBoardLimit;
  revision: number;
  logs: SandboxLogRow[];
  pins: PinTelemetryRow[];
  wifiNetworks: WifiAp[];
  faults: SandboxFault[];
  uploadBlocked: boolean;
  peakSram: number;
  peakFlash: number;
  heaviestLine: string;
}

export function generateRunId(): string {
  const value = Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, "0");
  return `tb-${value}`;
}

export function formatBytesHuman(bytes: number): string {
  const mb = 1048576;
  const kb = 1024;
  if (bytes >= mb) {
    return `${(bytes / mb).toFixed(2)} MB`;
  }
  if (bytes >= kb) {
    return `${(bytes / kb).toFixed(2)} KB`;
  }
  return `${bytes} B`;
}

export function formatVoltageV(mv: number): string {
  return `${(mv / 1000).toFixed(2)}V`;
}

function splitArgs(raw: string): string[] {
  const args: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '"' && raw[i - 1] !== "\\") {
      inQuotes = !inQuotes;
      current += ch;
    } else if (ch === "," && !inQuotes) {
      args.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) {
    args.push(current.trim());
  }
  return args;
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseIntArg(value: string, fallback = 0): number {
  const cleaned = value.replace(/_/g, "").trim();
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function executeSandboxCode(
  code: string,
  boardKey: SandboxBoardKey,
  revision: number,
  locale: Locale,
  runId: string,
  uploadAction?: "reload" | "restart"
): SandboxExecutionResult {
  const board = SANDBOX_BOARDS[boardKey];
  const lines = code.split("\n");
  const logs: SandboxLogRow[] = [];
  const pins: PinTelemetryRow[] = [];
  const faults: SandboxFault[] = [];
  let wifiNetworks: WifiAp[] = [];
  let stagedSram = 0;
  let stagedFlash = 0;
  let stagedLine = 1;
  let stagedFile = "main.blood";
  let stagedCode = "";
  let lastSram = 0;
  let lastFlash = 0;
  let seq = 1;
  let clockMs = 10;

  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;
    const trimmed = rawLine.trim();

    const stageMatch = trimmed.match(/stage_image\((.*)\)/);
    if (stageMatch) {
      const args = splitArgs(stageMatch[1]);
      stagedSram = parseIntArg(args[0] ?? "0");
      stagedFlash = parseIntArg(args[1] ?? "0");
      stagedFile = stripQuotes(args[2] ?? "main.blood");
      stagedLine = parseIntArg(args[3] ?? String(lineNum), lineNum);
      stagedCode = stripQuotes(args[4] ?? trimmed);
    }

    const pinMatch = trimmed.match(/record_pin_telemetry\((.*)\)/);
    if (pinMatch) {
      const args = splitArgs(pinMatch[1]);
      const pin = stripQuotes(args[0] ?? "GPIO0");
      const pio = stripQuotes(args[1] ?? "GPIO");
      const pid = parseIntArg(args[2] ?? "100", 100);
      const mode = stripQuotes(args[3] ?? "OUTPUT");
      const voltageMv = parseIntArg(args[4] ?? "3300", 3300);
      const currentMa = parseIntArg(args[5] ?? "10", 10);
      const signal = stripQuotes(args[6] ?? "HIGH");
      const ramBytes = parseIntArg(args[7] ?? "64", 64);
      const file = stripQuotes(args[8] ?? "main.blood");
      const srcLine = parseIntArg(args[9] ?? String(lineNum), lineNum);
      const srcCode = stripQuotes(args[10] ?? trimmed);
      const overVoltage = voltageMv > board.logicVoltageMv;

      const row: PinTelemetryRow = {
        pin,
        pio,
        pid,
        mode,
        voltageV: formatVoltageV(voltageMv),
        currentMa,
        signal,
        ramBytes,
        source: `${file}:${srcLine}`,
        overVoltage,
      };
      const existingIdx = pins.findIndex((p) => p.pin === pin);
      if (existingIdx >= 0) {
        pins[existingIdx] = row;
      } else {
        pins.push(row);
      }

      if (overVoltage) {
        faults.push({
          kind: "OverVoltage",
          line: srcLine,
          file,
          sourceCode: srcCode,
          usedLabel: formatVoltageV(voltageMv),
          limitLabel: formatVoltageV(board.logicVoltageMv),
          excessLabel: `+${formatVoltageV(voltageMv - board.logicVoltageMv)}`,
        });
      }
    }

    const logMatch = trimmed.match(/ingest_line\((.*)\)/);
    if (logMatch) {
      const args = splitArgs(logMatch[1]);
      const levelRaw = (args[0] ?? ".Info").replace(".", "").toUpperCase();
      const file = stripQuotes(args[1] ?? "main.blood");
      const srcLine = parseIntArg(args[2] ?? String(lineNum), lineNum);
      const sram = parseIntArg(args[3] ?? "0");
      const flash = parseIntArg(args[4] ?? "0");
      const message = stripQuotes(args[5] ?? "");
      const sramDelta = sram - lastSram;
      const flashDelta = flash - lastFlash;
      lastSram = sram;
      lastFlash = flash;
      logs.push({
        seq: seq++,
        ms: clockMs,
        level: levelRaw,
        source: `${file}:${srcLine}`,
        sram,
        sramDelta,
        flash,
        flashDelta,
        highMem: board.sramBytes > 0 && (sram * 100) / board.sramBytes >= 80,
        message,
      });
      clockMs += 14;
    }

    if (trimmed.includes("WifiRadio.scan_networks()")) {
      wifiNetworks = WIFI_NETWORKS;
      let ramCursor = lastSram > 0 ? lastSram : Math.floor(board.sramBytes * 0.35);
      const flashCursor = lastFlash > 0 ? lastFlash : 327680;
      for (const ap of WIFI_NETWORKS) {
        ramCursor += 384;
        const apName = ap.hidden ? "<hidden>" : ap.ssid;
        logs.push({
          seq: seq++,
          ms: clockMs,
          level: "DEBUG",
          source: `wifi.blood:${lineNum}`,
          sram: ramCursor,
          sramDelta: 384,
          flash: flashCursor,
          flashDelta: 0,
          highMem: (ramCursor * 100) / board.sramBytes >= 80,
          message: `AP ${apName} (${ap.bssid}) ch=${ap.channel} rssi=${ap.rssi}dBm ${ap.auth}`,
        });
        lastSram = ramCursor;
        lastFlash = flashCursor;
        clockMs += 6;
      }
    }
  });

  let uploadBlocked = false;
  if (stagedFlash > board.flashBytes) {
    uploadBlocked = true;
    faults.unshift({
      kind: "FlashOverflow",
      line: stagedLine,
      file: stagedFile,
      sourceCode: stagedCode,
      usedLabel: formatBytesHuman(stagedFlash),
      limitLabel: formatBytesHuman(board.flashBytes),
      excessLabel: `+${formatBytesHuman(stagedFlash - board.flashBytes)}`,
    });
  } else if (stagedSram > board.sramBytes) {
    uploadBlocked = true;
    faults.unshift({
      kind: "SramOverflow",
      line: stagedLine,
      file: stagedFile,
      sourceCode: stagedCode,
      usedLabel: formatBytesHuman(stagedSram),
      limitLabel: formatBytesHuman(board.sramBytes),
      excessLabel: `+${formatBytesHuman(stagedSram - board.sramBytes)}`,
    });
  }

  if (uploadAction && !uploadBlocked) {
    const duration = uploadAction === "reload" ? 85 : 420;
    const msg =
      uploadAction === "reload"
        ? locale === "zh"
          ? `热重载完成 (#${revision}, ${duration}ms)`
          : `Hot reload completed (#${revision}, ${duration}ms)`
        : locale === "zh"
          ? `热重启并烧录完成 (#${revision}, ${duration}ms)`
          : `Hot restart and upload completed (#${revision}, ${duration}ms)`;
    const nextSram = Math.min(board.sramBytes, (lastSram || Math.floor(board.sramBytes / 8)) + (uploadAction === "reload" ? 64 : 0));
    const nextFlash = (lastFlash || Math.floor(board.flashBytes / 10)) + 128;
    const row: SandboxLogRow = {
      seq: uploadAction === "restart" ? 1 : seq++,
      ms: clockMs + duration,
      level: "INFO",
      source: "uploader.blood:1",
      sram: nextSram,
      sramDelta: uploadAction === "restart" ? nextSram : 64,
      flash: nextFlash,
      flashDelta: uploadAction === "restart" ? nextFlash : 128,
      highMem: (nextSram * 100) / board.sramBytes >= 80,
      message: msg,
    };
    if (uploadAction === "restart") {
      logs.splice(0, logs.length, row);
    } else {
      logs.push(row);
    }
  }

  let peakSram = 0;
  let peakFlash = 0;
  let heaviestScore = -1;
  let heaviestLine = "-";

  for (const row of logs) {
    if (row.sram > peakSram) peakSram = row.sram;
    if (row.flash > peakFlash) peakFlash = row.flash;
    if (row.sramDelta > heaviestScore) {
      heaviestScore = row.sramDelta;
      heaviestLine = `${row.source} (+${row.sramDelta}B, ${row.sram}B)`;
    }
  }

  return {
    runId,
    board,
    revision,
    logs,
    pins,
    wifiNetworks,
    faults,
    uploadBlocked,
    peakSram,
    peakFlash,
    heaviestLine,
  };
}
