import type { SandboxBoardKey } from "@/data/content";
import type { WebSerialPortInfo } from "@/lib/webserial";

export type DetectionConfidence = "silicon" | "exact" | "bridge" | "unknown";

export type DetectionSource =
  | "usb-hotplug"
  | "usb-selected"
  | "esp-silicon"
  | "preview";

export interface DetectedHardware {
  source: DetectionSource;
  confidence: DetectionConfidence;
  vidHex: string;
  pidHex: string;
  usbBridge: string;
  deviceLabelZh: string;
  deviceLabelEn: string;
  likelyBoardsZh: string;
  likelyBoardsEn: string;
  boardKey: SandboxBoardKey;
  candidateBoardKeys: SandboxBoardKey[];
  recommendedDemoIds: string[];
  recommendedBaud: number;
  supportsEspProbe: boolean;
  chipName?: string;
  macAddress?: string;
  flashSize?: string;
}

export interface VirtualPlugPreset {
  id: string;
  labelZh: string;
  labelEn: string;
  badge: string;
  info: WebSerialPortInfo;
  overrideBoardKey: SandboxBoardKey;
  chipName?: string;
  macAddress?: string;
  flashSize?: string;
  recommendedDemoIds: string[];
  sampleSerialLines: string[];
}

export interface ParsedSerialTelemetry {
  sramPct: number | null;
  wifiAps: number | null;
  peakRssiDbm: number | null;
  httpHits: number;
  overVoltageAlert: boolean;
  lastMode: "ui" | "headless" | null;
}

interface UsbSignatureRule {
  vid: number;
  pid?: number;
  confidence: DetectionConfidence;
  usbBridge: string;
  deviceLabelZh: string;
  deviceLabelEn: string;
  likelyBoardsZh: string;
  likelyBoardsEn: string;
  boardKey: SandboxBoardKey;
  candidateBoardKeys: SandboxBoardKey[];
  recommendedDemoIds: string[];
  recommendedBaud: number;
  supportsEspProbe: boolean;
}

const USB_SIGNATURE_RULES: UsbSignatureRule[] = [
  {
    vid: 0x303a,
    pid: 0x1001,
    confidence: "exact",
    usbBridge: "Espressif USB JTAG/Serial",
    deviceLabelZh: "Espressif 原生 USB（LILYGO T-Deck / ESP32-S3 / C3 / C6）",
    deviceLabelEn: "Espressif Native USB (LILYGO T-Deck / ESP32-S3 / C3 / C6)",
    likelyBoardsZh: "LILYGO T-Deck · T-Display-S3 · Cardputer · ESP32-S3/C3/C6",
    likelyBoardsEn: "LILYGO T-Deck · T-Display-S3 · Cardputer · ESP32-S3/C3/C6",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3", "Esp32C3", "Esp32C6"],
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
      "esp32_s3_camera_edge_infer",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x303a,
    pid: 0x80d1,
    confidence: "exact",
    usbBridge: "Espressif ESP32-S3 CDC",
    deviceLabelZh: "ESP32-S3 原生 USB CDC 设备",
    deviceLabelEn: "ESP32-S3 Native USB CDC",
    likelyBoardsZh: "LILYGO T-Deck · LILYGO T-Display-S3 · ESP32-S3",
    likelyBoardsEn: "LILYGO T-Deck · LILYGO T-Display-S3 · ESP32-S3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3"],
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x303a,
    confidence: "bridge",
    usbBridge: "Espressif USB Serial",
    deviceLabelZh: "乐鑫 Espressif 原生 USB 开发板",
    deviceLabelEn: "Espressif Native USB Board",
    likelyBoardsZh: "ESP32-S3 · ESP32-C3 · ESP32-C6",
    likelyBoardsEn: "ESP32-S3 · ESP32-C3 · ESP32-C6",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3", "Esp32C3", "Esp32C6"],
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_c3_pwm_motor_pid",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x55d4,
    confidence: "bridge",
    usbBridge: "WCH CH9102F USB-UART",
    deviceLabelZh: "WCH CH9102F（常见于 M5Stack C1 / Core2 / LILYGO ESP32）",
    deviceLabelEn: "WCH CH9102F (M5Stack C1 / Core2 / LILYGO ESP32)",
    likelyBoardsZh: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32",
    likelyBoardsEn: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp32S3", "Esp32C3"],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "esp32_ble_beacon_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x10c4,
    pid: 0xea60,
    confidence: "bridge",
    usbBridge: "Silicon Labs CP2102 / CP2104",
    deviceLabelZh: "CP210x 串口桥（ESP32 / M5Stack C1 / NodeMCU ESP8266）",
    deviceLabelEn: "CP210x USB-UART (ESP32 / M5Stack C1 / NodeMCU ESP8266)",
    likelyBoardsZh: "ESP32 DevKit · M5Stack C1 · NodeMCU ESP8266",
    likelyBoardsEn: "ESP32 DevKit · M5Stack C1 · NodeMCU ESP8266",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp8266", "Esp32S3"],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x7523,
    confidence: "bridge",
    usbBridge: "WCH CH340 / CH341",
    deviceLabelZh: "CH340 串口桥（ESP8266 / ESP32 / Arduino 兼容板）",
    deviceLabelEn: "WCH CH340 USB-UART (ESP8266 / ESP32 / Arduino)",
    likelyBoardsZh: "ESP8266 · ESP32 · Arduino Uno/Nano",
    likelyBoardsEn: "ESP8266 · ESP32 · Arduino Uno/Nano",
    boardKey: "Esp8266",
    candidateBoardKeys: ["Esp8266", "Esp32", "ArduinoUno", "ArduinoNano"],
    recommendedDemoIds: [
      "esp8266_wifi_scanner",
      "esp8266_ir_ac_blaster",
      "m5stack_c1_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x0403,
    confidence: "bridge",
    usbBridge: "FTDI FT232R / FT2232",
    deviceLabelZh: "FTDI USB-UART（M5Stack / ESP32 / Arduino）",
    deviceLabelEn: "FTDI USB-UART (M5Stack / ESP32 / Arduino)",
    likelyBoardsZh: "M5Stack C1 · ESP32 · Arduino Nano",
    likelyBoardsEn: "M5Stack C1 · ESP32 · Arduino Nano",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "ArduinoNano", "ArduinoUno"],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "arduino_nano_ultrasonic_radar",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  },
  {
    vid: 0x2e8a,
    confidence: "exact",
    usbBridge: "Raspberry Pi RP2040 USB CDC",
    deviceLabelZh: "Raspberry Pi Pico / Pico W (RP2040)",
    deviceLabelEn: "Raspberry Pi Pico / Pico W (RP2040)",
    likelyBoardsZh: "Raspberry Pi Pico · Pico W",
    likelyBoardsEn: "Raspberry Pi Pico · Pico W",
    boardKey: "RaspberryPiPicoW",
    candidateBoardKeys: ["RaspberryPiPicoW", "RaspberryPiPico"],
    recommendedDemoIds: [
      "raspberry_pi_pico_w_http_telemetry",
      "raspberry_pi_pico_pio_neopixel",
      "raspberry_pi_pico_rotary_hid_deck",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x0483,
    confidence: "exact",
    usbBridge: "STMicroelectronics USB VCP / ST-Link",
    deviceLabelZh: "STM32 微控制器（Black Pill / Blue Pill）",
    deviceLabelEn: "STMicroelectronics STM32 (Black Pill / Blue Pill)",
    likelyBoardsZh: "STM32F411 Black Pill · STM32F103 Blue Pill",
    likelyBoardsEn: "STM32F411 Black Pill · STM32F103 Blue Pill",
    boardKey: "Stm32F411",
    candidateBoardKeys: ["Stm32F411", "Stm32F103"],
    recommendedDemoIds: [
      "stm32f411_imu_flight_filter",
      "stm32f411_bms_cell_balancer",
      "stm32f103_can_bus_sniffer",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0043,
    confidence: "exact",
    usbBridge: "Arduino ATmega16U2",
    deviceLabelZh: "Arduino Uno R3 (ATmega328P)",
    deviceLabelEn: "Arduino Uno R3 (ATmega328P)",
    likelyBoardsZh: "Arduino Uno R3",
    likelyBoardsEn: "Arduino Uno R3",
    boardKey: "ArduinoUno",
    candidateBoardKeys: ["ArduinoUno"],
    recommendedDemoIds: [
      "arduino_uno_blink_relay",
      "arduino_uno_modbus_rs485",
    ],
    recommendedBaud: 9600,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0042,
    confidence: "exact",
    usbBridge: "Arduino Mega 2560 USB",
    deviceLabelZh: "Arduino Mega 2560",
    deviceLabelEn: "Arduino Mega 2560",
    likelyBoardsZh: "Arduino Mega 2560",
    likelyBoardsEn: "Arduino Mega 2560",
    boardKey: "ArduinoMega",
    candidateBoardKeys: ["ArduinoMega"],
    recommendedDemoIds: ["arduino_mega_cnc_stepper"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x8036,
    confidence: "exact",
    usbBridge: "Arduino Leonardo USB-HID",
    deviceLabelZh: "Arduino Leonardo (ATmega32u4)",
    deviceLabelEn: "Arduino Leonardo (ATmega32u4)",
    likelyBoardsZh: "Arduino Leonardo",
    likelyBoardsEn: "Arduino Leonardo",
    boardKey: "ArduinoLeonardo",
    candidateBoardKeys: ["ArduinoLeonardo"],
    recommendedDemoIds: ["arduino_leonardo_usb_macropad"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x1002,
    confidence: "exact",
    usbBridge: "Arduino Uno R4 RA4M1",
    deviceLabelZh: "Arduino Uno R4 (RA4M1)",
    deviceLabelEn: "Arduino Uno R4 (RA4M1)",
    likelyBoardsZh: "Arduino Uno R4 Minima / WiFi",
    likelyBoardsEn: "Arduino Uno R4 Minima / WiFi",
    boardKey: "ArduinoUnoR4",
    candidateBoardKeys: ["ArduinoUnoR4"],
    recommendedDemoIds: ["arduino_uno_r4_led_matrix"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x8054,
    confidence: "exact",
    usbBridge: "Arduino MKR WiFi 1010",
    deviceLabelZh: "Arduino MKR WiFi 1010 (SAMD21)",
    deviceLabelEn: "Arduino MKR WiFi 1010 (SAMD21)",
    likelyBoardsZh: "Arduino MKR WiFi 1010",
    likelyBoardsEn: "Arduino MKR WiFi 1010",
    boardKey: "ArduinoMkrWifi1010",
    candidateBoardKeys: ["ArduinoMkrWifi1010"],
    recommendedDemoIds: ["arduino_mkr_wifi1010_mqtt_env"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x2341,
    confidence: "bridge",
    usbBridge: "Official Arduino USB",
    deviceLabelZh: "官方 Arduino 系列开发板",
    deviceLabelEn: "Official Arduino Board",
    likelyBoardsZh: "Arduino Uno / Mega / Leonardo / R4",
    likelyBoardsEn: "Arduino Uno / Mega / Leonardo / R4",
    boardKey: "ArduinoUno",
    candidateBoardKeys: [
      "ArduinoUno",
      "ArduinoMega",
      "ArduinoLeonardo",
      "ArduinoUnoR4",
    ],
    recommendedDemoIds: [
      "arduino_uno_blink_relay",
      "arduino_uno_r4_led_matrix",
    ],
    recommendedBaud: 9600,
    supportsEspProbe: false,
  },
  {
    vid: 0x239a,
    confidence: "exact",
    usbBridge: "Adafruit Native USB",
    deviceLabelZh: "Adafruit Feather (M4 / nRF52840)",
    deviceLabelEn: "Adafruit Feather (M4 / nRF52840)",
    likelyBoardsZh: "Adafruit Feather M4 · nRF52840",
    likelyBoardsEn: "Adafruit Feather M4 · nRF52840",
    boardKey: "AdafruitFeather",
    candidateBoardKeys: ["AdafruitFeather", "AdafruitFeatherNrf52840"],
    recommendedDemoIds: [
      "adafruit_feather_m4_audio_synth",
      "adafruit_feather_nrf52840_ble_hr",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
  {
    vid: 0x16c0,
    pid: 0x0483,
    confidence: "exact",
    usbBridge: "PJRC Teensy USB Serial",
    deviceLabelZh: "Teensy 4.1 (ARM Cortex-M7 600MHz)",
    deviceLabelEn: "Teensy 4.1 (ARM Cortex-M7 600MHz)",
    likelyBoardsZh: "Teensy 4.1",
    likelyBoardsEn: "Teensy 4.1",
    boardKey: "Teensy41",
    candidateBoardKeys: ["Teensy41"],
    recommendedDemoIds: ["teensy41_dsp_audio_fft"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
  },
];

function hex4(val?: number): string {
  if (val === undefined) return "----";
  return `0x${val.toString(16).toUpperCase().padStart(4, "0")}`;
}

export function identifyUsbDevice(
  info: WebSerialPortInfo,
  source: DetectionSource = "usb-selected",
): DetectedHardware {
  const vid = info.usbVendorId;
  const pid = info.usbProductId;

  let matched: UsbSignatureRule | undefined;
  if (vid !== undefined) {
    matched =
      USB_SIGNATURE_RULES.find((r) => r.vid === vid && r.pid === pid) ??
      USB_SIGNATURE_RULES.find((r) => r.vid === vid && r.pid === undefined);
  }

  if (matched) {
    return {
      source,
      confidence: matched.confidence,
      vidHex: hex4(vid),
      pidHex: hex4(pid),
      usbBridge: matched.usbBridge,
      deviceLabelZh: matched.deviceLabelZh,
      deviceLabelEn: matched.deviceLabelEn,
      likelyBoardsZh: matched.likelyBoardsZh,
      likelyBoardsEn: matched.likelyBoardsEn,
      boardKey: matched.boardKey,
      candidateBoardKeys: matched.candidateBoardKeys,
      recommendedDemoIds: matched.recommendedDemoIds,
      recommendedBaud: matched.recommendedBaud,
      supportsEspProbe: matched.supportsEspProbe,
    };
  }

  return {
    source,
    confidence: "unknown",
    vidHex: hex4(vid),
    pidHex: hex4(pid),
    usbBridge: "Generic USB-UART",
    deviceLabelZh: "通用 USB 串口设备（可尝试深度读取 ESP 芯片 ID）",
    deviceLabelEn: "Generic USB Serial Device (Try Deep ESP Chip Probe)",
    likelyBoardsZh: "任意串口微控制器",
    likelyBoardsEn: "Any UART Microcontroller",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp32S3", "Esp8266"],
    recommendedDemoIds: [
      "esp8266_wifi_scanner",
      "m5stack_c1_webserver_log",
      "lilygo_tdeck_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
  };
}

export function mapEspChipNameToBoardKey(chipName: string): SandboxBoardKey | null {
  const upper = chipName.toUpperCase();
  if (upper.includes("ESP32-S3") || upper.includes("ESP32S3")) return "Esp32S3";
  if (upper.includes("ESP32-C6") || upper.includes("ESP32C6")) return "Esp32C6";
  if (upper.includes("ESP32-C3") || upper.includes("ESP32C3")) return "Esp32C3";
  if (upper.includes("ESP8266")) return "Esp8266";
  if (upper.includes("ESP32")) return "Esp32";
  return null;
}

export function upgradeWithEspSiliconProbe(
  base: DetectedHardware,
  chipName: string,
  macAddress?: string,
  flashSize?: string,
): DetectedHardware {
  const mappedKey = mapEspChipNameToBoardKey(chipName) ?? base.boardKey;
  let recommendedDemoIds = base.recommendedDemoIds;
  let likelyZh = base.likelyBoardsZh;
  let likelyEn = base.likelyBoardsEn;

  if (mappedKey === "Esp32S3") {
    recommendedDemoIds = [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
      "esp32_s3_camera_edge_infer",
    ];
    likelyZh = "LILYGO T-Deck · LILYGO T-Display-S3 · ESP32-S3";
    likelyEn = "LILYGO T-Deck · LILYGO T-Display-S3 · ESP32-S3";
  } else if (mappedKey === "Esp32") {
    recommendedDemoIds = [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "esp32_ble_beacon_scanner",
      "esp32_lora_mesh_node",
    ];
    likelyZh = "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 DevKit";
    likelyEn = "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 DevKit";
  } else if (mappedKey === "Esp8266") {
    recommendedDemoIds = ["esp8266_wifi_scanner", "esp8266_ir_ac_blaster"];
    likelyZh = "NodeMCU / Wemos D1 Mini (ESP8266)";
    likelyEn = "NodeMCU / Wemos D1 Mini (ESP8266)";
  } else if (mappedKey === "Esp32C3") {
    recommendedDemoIds = [
      "esp32_c3_pwm_motor_pid",
      "esp32_c3_oled_i2c_weather",
    ];
    likelyZh = "ESP32-C3 RISC-V SuperMini / DevKit";
    likelyEn = "ESP32-C3 RISC-V SuperMini / DevKit";
  } else if (mappedKey === "Esp32C6") {
    recommendedDemoIds = [
      "esp32_c6_zigbee_smart_plug",
      "esp32_c6_matter_thermostat",
    ];
    likelyZh = "ESP32-C6 Wi-Fi 6 / Zigbee / Thread";
    likelyEn = "ESP32-C6 Wi-Fi 6 / Zigbee / Thread";
  }

  return {
    ...base,
    source: "esp-silicon",
    confidence: "silicon",
    boardKey: mappedKey,
    candidateBoardKeys: [mappedKey],
    recommendedDemoIds,
    deviceLabelZh: `已校验芯片：${chipName}`,
    deviceLabelEn: `Verified Silicon: ${chipName}`,
    likelyBoardsZh: likelyZh,
    likelyBoardsEn: likelyEn,
    chipName,
    macAddress,
    flashSize,
  };
}

export const VIRTUAL_PLUG_PRESETS: VirtualPlugPreset[] = [
  {
    id: "preview-lilygo-tdeck",
    labelZh: "LILYGO T-Deck",
    labelEn: "LILYGO T-Deck",
    badge: "ESP32-S3 · 320×240",
    info: { usbVendorId: 0x303a, usbProductId: 0x1001 },
    overrideBoardKey: "Esp32S3",
    chipName: "ESP32-S3 (QFN56) rev v0.2",
    macAddress: "A4:CF:12:8B:31:04",
    flashSize: "16MB",
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
    ],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 72KB/512KB (14%) +14KB] T-Deck WiFi UI active aps=4 peak=NezhaLab-2.4G(-41dBm) cmds=29 ui_sram=14320B",
      "RX | [INFO] [SRAM: 38KB/512KB (7%) +640B] HTTP GET /api/telemetry -> 200 ip=192.168.4.12 bytes=640B latency=810us mode=headless_log_only ui=disabled",
      "RX | [WARN] T-Deck WiFi UI alert=OPEN_AP ssid=Guest-Open-AP ch=6 rssi=-63dBm best_channel=11",
    ],
  },
  {
    id: "preview-m5stack-c1",
    labelZh: "M5Stack C1",
    labelEn: "M5Stack C1",
    badge: "ESP32 · 160×80",
    info: { usbVendorId: 0x1a86, usbProductId: 0x55d4 },
    overrideBoardKey: "Esp32",
    chipName: "ESP32-PICO-D4 rev v3.0",
    macAddress: "24:6F:28:11:9A:C0",
    flashSize: "4MB",
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "esp32_ble_beacon_scanner",
    ],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 57KB/520KB (11%) +8KB] M5Stack C1 WiFi UI active aps=3 peak=M5-Bench-2.4G(-45dBm) cmds=19 ui_sram=8144B",
      "RX | [INFO] [SRAM: 35KB/520KB (7%) +312B] HTTP GET /api/pmic -> 200 ip=192.168.1.44 bytes=312B latency=620us mode=headless_log_only ui=disabled",
      "RX | [WARN] M5Stack C1 WiFi UI alert=OPEN_AP ssid=Lab-Open-Net ch=6 rssi=-59dBm",
    ],
  },
  {
    id: "preview-esp8266",
    labelZh: "ESP8266 NodeMCU",
    labelEn: "ESP8266 NodeMCU",
    badge: "ESP8266 · 80KB",
    info: { usbVendorId: 0x10c4, usbProductId: 0xea60 },
    overrideBoardKey: "Esp8266",
    chipName: "ESP8266EX",
    macAddress: "5C:CF:7F:90:E1:72",
    flashSize: "4MB",
    recommendedDemoIds: ["esp8266_wifi_scanner", "esp8266_ir_ac_blaster"],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 41KB/80KB (51%) +240B] Scan complete aps=4 peak=Lab-ESP-2.4G(-42dBm) ch=6",
    ],
  },
  {
    id: "preview-pico-w",
    labelZh: "Raspberry Pi Pico W",
    labelEn: "Raspberry Pi Pico W",
    badge: "RP2040 · 264KB",
    info: { usbVendorId: 0x2e8a, usbProductId: 0x0005 },
    overrideBoardKey: "RaspberryPiPicoW",
    recommendedDemoIds: [
      "raspberry_pi_pico_w_http_telemetry",
      "raspberry_pi_pico_pio_neopixel",
    ],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 48KB/264KB (18%) +128B] HTTP POST /telemetry -> 200 die_temp=31.4C",
    ],
  },
  {
    id: "preview-stm32",
    labelZh: "STM32F411 Black Pill",
    labelEn: "STM32F411 Black Pill",
    badge: "Cortex-M4 · 128KB",
    info: { usbVendorId: 0x0483, usbProductId: 0x5740 },
    overrideBoardKey: "Stm32F411",
    recommendedDemoIds: [
      "stm32f411_imu_flight_filter",
      "stm32f411_bms_cell_balancer",
    ],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 26KB/128KB (20%) +64B] IMU 250Hz roll=0.4deg pitch=-1.2deg VBAT=13.28V OK",
    ],
  },
  {
    id: "preview-uno",
    labelZh: "Arduino Uno R3",
    labelEn: "Arduino Uno R3",
    badge: "AVR · 2KB SRAM",
    info: { usbVendorId: 0x2341, usbProductId: 0x0043 },
    overrideBoardKey: "ArduinoUno",
    recommendedDemoIds: ["arduino_uno_blink_relay", "arduino_uno_modbus_rs485"],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 896B/2048B (43%) +16B] D13=HIGH D7_RELAY=CLOSED 5.00V 14mA OK",
    ],
  },
];

export function parseSerialTelemetry(lines: string[]): ParsedSerialTelemetry {
  let sramPct: number | null = null;
  let wifiAps: number | null = null;
  let peakRssiDbm: number | null = null;
  let httpHits = 0;
  let overVoltageAlert = false;
  let lastMode: "ui" | "headless" | null = null;

  for (const line of lines) {
    const sramMatch = line.match(/SRAM:[^()\n]*\((\d{1,3})%\)/);
    if (sramMatch) {
      sramPct = Number.parseInt(sramMatch[1], 10);
    }
    const apsMatch = line.match(/\baps=(\d+)/);
    if (apsMatch) {
      wifiAps = Number.parseInt(apsMatch[1], 10);
    }
    const rssiMatch = line.match(/(-\d{2,3})\s*dBm/i);
    if (rssiMatch) {
      const val = Number.parseInt(rssiMatch[1], 10);
      if (peakRssiDbm === null || val > peakRssiDbm) {
        peakRssiDbm = val;
      }
    }
    if (/\bHTTP\s+(?:GET|POST|PUT|DELETE)\b/.test(line)) {
      httpHits += 1;
    }
    if (/OVER-V!|OVER-VOLTAGE|4\.95V/i.test(line)) {
      overVoltageAlert = true;
    }
    if (line.includes("ui=disabled") || line.includes("headless_log_only")) {
      lastMode = "headless";
    } else if (line.includes("UI active") || line.includes("ui_sram=")) {
      lastMode = "ui";
    }
  }

  return {
    sramPct,
    wifiAps,
    peakRssiDbm,
    httpHits,
    overVoltageAlert,
    lastMode,
  };
}
