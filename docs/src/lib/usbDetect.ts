import type { SandboxBoardKey } from "@/data/content";
import type { WebSerialPortInfo } from "@/lib/webserial";

export type DetectionConfidence = "silicon" | "exact" | "bridge" | "unknown";

export type DetectionSource =
  | "usb-hotplug"
  | "usb-selected"
  | "esp-silicon"
  | "avr-silicon"
  | "serial-banner"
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
  supportsAvrProbe: boolean;
  needsAutoProbe: boolean;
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
  supportsAvrProbe: boolean;
  needsAutoProbe: boolean;
}

const USB_SIGNATURE_RULES: UsbSignatureRule[] = [
  {
    vid: 0x303a,
    pid: 0x1001,
    confidence: "bridge",
    usbBridge: "Espressif USB JTAG/Serial",
    deviceLabelZh: "Espressif 原生 USB（ESP32-S3 / LILYGO T-Deck / C3 / C6）",
    deviceLabelEn: "Espressif Native USB (ESP32-S3 / LILYGO T-Deck / C3 / C6)",
    likelyBoardsZh: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · ESP32-C3 · ESP32-C6",
    likelyBoardsEn: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · ESP32-C3 · ESP32-C6",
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
    supportsAvrProbe: false,
    needsAutoProbe: true,
  },
  {
    vid: 0x303a,
    pid: 0x0009,
    confidence: "exact",
    usbBridge: "Espressif ESP32-S3 USB-OTG ROM",
    deviceLabelZh: "ESP32-S3 原生 USB-OTG 下载模式",
    deviceLabelEn: "ESP32-S3 Native USB-OTG ROM",
    likelyBoardsZh: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · T-Display-S3",
    likelyBoardsEn: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · T-Display-S3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3"],
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
      "esp32_s3_camera_edge_infer",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: false,
    needsAutoProbe: true,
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
    supportsAvrProbe: false,
    needsAutoProbe: true,
  },
  {
    vid: 0x303a,
    pid: 0x4001,
    confidence: "bridge",
    usbBridge: "Espressif TinyUSB CDC",
    deviceLabelZh: "Espressif TinyUSB 串口设备（ESP32-S3 / S2）",
    deviceLabelEn: "Espressif TinyUSB CDC (ESP32-S3 / S2)",
    likelyBoardsZh: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · Feather ESP32-S3",
    likelyBoardsEn: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · Feather ESP32-S3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3", "Esp32"],
    recommendedDemoIds: [
      "lilygo_tdeck_wifi_analyzer_ui",
      "lilygo_tdeck_webserver_log",
      "esp32_s3_material_hud",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: false,
    needsAutoProbe: true,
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
    supportsAvrProbe: false,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x55d3,
    confidence: "bridge",
    usbBridge: "WCH CH343 USB-UART",
    deviceLabelZh: "WCH CH343 高速串口桥（ESP32-S3 DevKitC-1 / C3 / C6 / ESP32）",
    deviceLabelEn: "WCH CH343 USB-UART (ESP32-S3 DevKitC-1 / C3 / C6 / ESP32)",
    likelyBoardsZh: "ESP32-S3 DevKitC-1 · ESP32-C3 · ESP32-C6 · ESP32",
    likelyBoardsEn: "ESP32-S3 DevKitC-1 · ESP32-C3 · ESP32-C6 · ESP32",
    boardKey: "Esp32S3",
    candidateBoardKeys: [
      "Esp32S3",
      "Esp32",
      "Esp32C3",
      "Esp32C6",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
    ],
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "esp32_s3_i2s_voice_wake",
      "esp32_s3_material_hud",
      "lilygo_tdeck_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x55d2,
    confidence: "bridge",
    usbBridge: "WCH CH342 Dual USB-UART",
    deviceLabelZh: "WCH CH342 双串口桥（ESP32-S3 / ESP32）",
    deviceLabelEn: "WCH CH342 Dual USB-UART (ESP32-S3 / ESP32)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP32-C3",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP32-C3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3", "Esp32", "Esp32C3", "Esp32C6"],
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "esp32_s3_i2s_voice_wake",
      "m5stack_c1_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x55d4,
    confidence: "bridge",
    usbBridge: "WCH CH9102F USB-UART",
    deviceLabelZh: "WCH CH9102F（常见于 M5Stack C1 / Core2 / LILYGO / ESP32-S3）",
    deviceLabelEn: "WCH CH9102F (M5Stack C1 / Core2 / LILYGO / ESP32-S3)",
    likelyBoardsZh: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 / ESP32-S3",
    likelyBoardsEn: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 / ESP32-S3",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp32S3", "Esp32C3", "Esp8266"],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "esp32_ble_beacon_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x55d8,
    confidence: "bridge",
    usbBridge: "WCH CH9101 USB-UART",
    deviceLabelZh: "WCH CH9101 串口桥（ESP32 / ESP32-S3 / Arduino）",
    deviceLabelEn: "WCH CH9101 USB-UART (ESP32 / ESP32-S3 / Arduino)",
    likelyBoardsZh: "ESP32 · ESP32-S3 · ESP8266 · Arduino",
    likelyBoardsEn: "ESP32 · ESP32-S3 · ESP8266 · Arduino",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp32S3", "Esp8266", "ArduinoUno", "ArduinoNano"],
    recommendedDemoIds: [
      "m5stack_c1_webserver_log",
      "esp32_s3_camera_edge_infer",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x7523,
    confidence: "bridge",
    usbBridge: "WCH CH340 / CH341",
    deviceLabelZh: "WCH CH340 串口桥（ESP32-S3 / ESP32 / ESP8266 / Arduino）",
    deviceLabelEn: "WCH CH340 USB-UART (ESP32-S3 / ESP32 / ESP8266 / Arduino)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP8266 · Arduino Uno/Nano/Mega",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP8266 · Arduino Uno/Nano/Mega",
    boardKey: "Esp32",
    candidateBoardKeys: [
      "Esp32",
      "Esp32S3",
      "Esp32C3",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
      "ArduinoMega",
    ],
    recommendedDemoIds: [
      "m5stack_c1_webserver_log",
      "esp32_s3_camera_edge_infer",
      "esp8266_wifi_scanner",
      "arduino_uno_blink_relay",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    pid: 0x7522,
    confidence: "bridge",
    usbBridge: "WCH CH340K USB-UART",
    deviceLabelZh: "WCH CH340K 串口桥（ESP32-S3 / ESP32 / ESP8266 / Arduino）",
    deviceLabelEn: "WCH CH340K USB-UART (ESP32-S3 / ESP32 / ESP8266 / Arduino)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP8266 · Arduino Uno/Nano",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP8266 · Arduino Uno/Nano",
    boardKey: "Esp32",
    candidateBoardKeys: [
      "Esp32",
      "Esp32S3",
      "Esp32C3",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
    ],
    recommendedDemoIds: [
      "m5stack_c1_webserver_log",
      "esp32_s3_camera_edge_infer",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x1a86,
    confidence: "bridge",
    usbBridge: "WCH QinHeng USB-UART",
    deviceLabelZh: "WCH 沁恒 USB 串口桥（自动识别 ESP / Arduino 芯片）",
    deviceLabelEn: "WCH QinHeng USB-UART (Auto-Probing ESP / Arduino Silicon)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP32-C3 · ESP8266 · Arduino",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP32-C3 · ESP8266 · Arduino",
    boardKey: "Esp32S3",
    candidateBoardKeys: [
      "Esp32S3",
      "Esp32",
      "Esp32C3",
      "Esp32C6",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
    ],
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "m5stack_c1_webserver_log",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x10c4,
    pid: 0xea60,
    confidence: "bridge",
    usbBridge: "Silicon Labs CP2102 / CP2102N / CP2104",
    deviceLabelZh: "CP210x 串口桥（ESP32-S3 DevKitC-1 / ESP32 / M5Stack / ESP8266）",
    deviceLabelEn: "CP210x USB-UART (ESP32-S3 DevKitC-1 / ESP32 / M5Stack / ESP8266)",
    likelyBoardsZh: "ESP32-S3 DevKitC-1 · ESP32 DevKit · M5Stack C1 · ESP8266",
    likelyBoardsEn: "ESP32-S3 DevKitC-1 · ESP32 DevKit · M5Stack C1 · ESP8266",
    boardKey: "Esp32",
    candidateBoardKeys: [
      "Esp32",
      "Esp32S3",
      "Esp32C3",
      "Esp32C6",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
    ],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "esp32_s3_camera_edge_infer",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x10c4,
    confidence: "bridge",
    usbBridge: "Silicon Labs CP210x USB-UART",
    deviceLabelZh: "Silicon Labs CP210x 串口桥（ESP32-S3 / ESP32 / ESP8266）",
    deviceLabelEn: "Silicon Labs CP210x USB-UART (ESP32-S3 / ESP32 / ESP8266)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP32-C3 · ESP8266",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP32-C3 · ESP8266",
    boardKey: "Esp32",
    candidateBoardKeys: ["Esp32", "Esp32S3", "Esp32C3", "Esp8266"],
    recommendedDemoIds: [
      "m5stack_c1_webserver_log",
      "esp32_s3_camera_edge_infer",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x0403,
    confidence: "bridge",
    usbBridge: "FTDI FT232R / FT2232 / FT231X",
    deviceLabelZh: "FTDI USB-UART（M5Stack / ESP32 / ESP32-S3 / Arduino Nano）",
    deviceLabelEn: "FTDI USB-UART (M5Stack / ESP32 / ESP32-S3 / Arduino Nano)",
    likelyBoardsZh: "M5Stack C1 · ESP32 · ESP32-S3 · Arduino Nano / Uno",
    likelyBoardsEn: "M5Stack C1 · ESP32 · ESP32-S3 · Arduino Nano / Uno",
    boardKey: "Esp32",
    candidateBoardKeys: [
      "Esp32",
      "Esp32S3",
      "ArduinoNano",
      "ArduinoUno",
      "Esp8266",
    ],
    recommendedDemoIds: [
      "m5stack_c1_wifi_analyzer_ui",
      "m5stack_c1_webserver_log",
      "arduino_nano_ultrasonic_radar",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x067b,
    confidence: "bridge",
    usbBridge: "Prolific PL2303 USB-UART",
    deviceLabelZh: "Prolific PL2303 串口桥（ESP / Arduino / STM32）",
    deviceLabelEn: "Prolific PL2303 USB-UART (ESP / Arduino / STM32)",
    likelyBoardsZh: "ESP32 · ESP32-S3 · ESP8266 · Arduino · STM32",
    likelyBoardsEn: "ESP32 · ESP32-S3 · ESP8266 · Arduino · STM32",
    boardKey: "Esp32",
    candidateBoardKeys: [
      "Esp32",
      "Esp32S3",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
      "Stm32F103",
    ],
    recommendedDemoIds: [
      "m5stack_c1_webserver_log",
      "arduino_uno_blink_relay",
      "esp8266_wifi_scanner",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x2e8a,
    pid: 0x000a,
    confidence: "exact",
    usbBridge: "Raspberry Pi Pico SDK USB CDC",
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2e8a,
    confidence: "exact",
    usbBridge: "Raspberry Pi RP2040 / RP2350 USB",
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x0483,
    confidence: "exact",
    usbBridge: "STMicroelectronics USB VCP / ST-Link",
    deviceLabelZh: "STM32 微控制器（Black Pill / Blue Pill / ST-Link）",
    deviceLabelEn: "STMicroelectronics STM32 (Black Pill / Blue Pill / ST-Link)",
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x1eaf,
    confidence: "exact",
    usbBridge: "LeafLabs Maple STM32 USB",
    deviceLabelZh: "STM32F103 Blue Pill (Maple USB Serial)",
    deviceLabelEn: "STM32F103 Blue Pill (Maple USB Serial)",
    likelyBoardsZh: "STM32F103 Blue Pill · STM32F411 Black Pill",
    likelyBoardsEn: "STM32F103 Blue Pill · STM32F411 Black Pill",
    boardKey: "Stm32F103",
    candidateBoardKeys: ["Stm32F103", "Stm32F411"],
    recommendedDemoIds: [
      "stm32f103_can_bus_sniffer",
      "stm32f411_imu_flight_filter",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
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
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0001,
    confidence: "exact",
    usbBridge: "Arduino Uno ATmega8U2",
    deviceLabelZh: "Arduino Uno (ATmega328P)",
    deviceLabelEn: "Arduino Uno (ATmega328P)",
    likelyBoardsZh: "Arduino Uno",
    likelyBoardsEn: "Arduino Uno",
    boardKey: "ArduinoUno",
    candidateBoardKeys: ["ArduinoUno"],
    recommendedDemoIds: [
      "arduino_uno_blink_relay",
      "arduino_uno_modbus_rs485",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: false,
  },
  {
    vid: 0x2a03,
    pid: 0x0043,
    confidence: "exact",
    usbBridge: "Arduino.org ATmega16U2",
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
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: false,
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
    supportsAvrProbe: true,
    needsAutoProbe: false,
  },
  {
    vid: 0x2a03,
    pid: 0x0042,
    confidence: "exact",
    usbBridge: "Arduino.org Mega 2560 USB",
    deviceLabelZh: "Arduino Mega 2560",
    deviceLabelEn: "Arduino Mega 2560",
    likelyBoardsZh: "Arduino Mega 2560",
    likelyBoardsEn: "Arduino Mega 2560",
    boardKey: "ArduinoMega",
    candidateBoardKeys: ["ArduinoMega"],
    recommendedDemoIds: ["arduino_mega_cnc_stepper"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: false,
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0036,
    confidence: "exact",
    usbBridge: "Arduino Leonardo Bootloader",
    deviceLabelZh: "Arduino Leonardo Bootloader (ATmega32u4)",
    deviceLabelEn: "Arduino Leonardo Bootloader (ATmega32u4)",
    likelyBoardsZh: "Arduino Leonardo",
    likelyBoardsEn: "Arduino Leonardo",
    boardKey: "ArduinoLeonardo",
    candidateBoardKeys: ["ArduinoLeonardo"],
    recommendedDemoIds: ["arduino_leonardo_usb_macropad"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x8037,
    confidence: "exact",
    usbBridge: "Arduino Micro USB-HID",
    deviceLabelZh: "Arduino Micro / Leonardo (ATmega32u4)",
    deviceLabelEn: "Arduino Micro / Leonardo (ATmega32u4)",
    likelyBoardsZh: "Arduino Leonardo · Micro",
    likelyBoardsEn: "Arduino Leonardo · Micro",
    boardKey: "ArduinoLeonardo",
    candidateBoardKeys: ["ArduinoLeonardo"],
    recommendedDemoIds: ["arduino_leonardo_usb_macropad"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x003d,
    confidence: "exact",
    usbBridge: "Arduino Due Programming Port",
    deviceLabelZh: "Arduino Due (SAM3X8E 编程口)",
    deviceLabelEn: "Arduino Due (SAM3X8E Programming Port)",
    likelyBoardsZh: "Arduino Due",
    likelyBoardsEn: "Arduino Due",
    boardKey: "ArduinoDue",
    candidateBoardKeys: ["ArduinoDue"],
    recommendedDemoIds: ["arduino_due_dac_waveform"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x003e,
    confidence: "exact",
    usbBridge: "Arduino Due Native USB",
    deviceLabelZh: "Arduino Due (SAM3X8E 原生 USB)",
    deviceLabelEn: "Arduino Due (SAM3X8E Native USB)",
    likelyBoardsZh: "Arduino Due",
    likelyBoardsEn: "Arduino Due",
    boardKey: "ArduinoDue",
    candidateBoardKeys: ["ArduinoDue"],
    recommendedDemoIds: ["arduino_due_dac_waveform"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x1002,
    confidence: "exact",
    usbBridge: "Arduino Uno R4 WiFi RA4M1",
    deviceLabelZh: "Arduino Uno R4 WiFi (RA4M1)",
    deviceLabelEn: "Arduino Uno R4 WiFi (RA4M1)",
    likelyBoardsZh: "Arduino Uno R4 WiFi",
    likelyBoardsEn: "Arduino Uno R4 WiFi",
    boardKey: "ArduinoUnoR4",
    candidateBoardKeys: ["ArduinoUnoR4"],
    recommendedDemoIds: ["arduino_uno_r4_led_matrix"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0069,
    confidence: "exact",
    usbBridge: "Arduino Uno R4 Minima RA4M1",
    deviceLabelZh: "Arduino Uno R4 Minima (RA4M1)",
    deviceLabelEn: "Arduino Uno R4 Minima (RA4M1)",
    likelyBoardsZh: "Arduino Uno R4 Minima",
    likelyBoardsEn: "Arduino Uno R4 Minima",
    boardKey: "ArduinoUnoR4",
    candidateBoardKeys: ["ArduinoUnoR4"],
    recommendedDemoIds: ["arduino_uno_r4_led_matrix"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    pid: 0x0070,
    confidence: "exact",
    usbBridge: "Arduino Nano ESP32 (ESP32-S3)",
    deviceLabelZh: "Arduino Nano ESP32 (ESP32-S3)",
    deviceLabelEn: "Arduino Nano ESP32 (ESP32-S3)",
    likelyBoardsZh: "Arduino Nano ESP32 · ESP32-S3",
    likelyBoardsEn: "Arduino Nano ESP32 · ESP32-S3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3"],
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "esp32_s3_i2s_voice_wake",
      "lilygo_tdeck_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: false,
    needsAutoProbe: true,
  },
  {
    vid: 0x2341,
    pid: 0x0058,
    confidence: "exact",
    usbBridge: "Arduino Nano Every",
    deviceLabelZh: "Arduino Nano Every",
    deviceLabelEn: "Arduino Nano Every",
    likelyBoardsZh: "Arduino Nano",
    likelyBoardsEn: "Arduino Nano",
    boardKey: "ArduinoNano",
    candidateBoardKeys: ["ArduinoNano"],
    recommendedDemoIds: ["arduino_nano_ultrasonic_radar"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x2341,
    confidence: "bridge",
    usbBridge: "Official Arduino USB",
    deviceLabelZh: "官方 Arduino 系列开发板",
    deviceLabelEn: "Official Arduino Board",
    likelyBoardsZh: "Arduino Uno / Mega / Nano / Leonardo / Due / R4",
    likelyBoardsEn: "Arduino Uno / Mega / Nano / Leonardo / Due / R4",
    boardKey: "ArduinoUno",
    candidateBoardKeys: [
      "ArduinoUno",
      "ArduinoNano",
      "ArduinoMega",
      "ArduinoLeonardo",
      "ArduinoDue",
      "ArduinoUnoR4",
    ],
    recommendedDemoIds: [
      "arduino_uno_blink_relay",
      "arduino_uno_r4_led_matrix",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x2a03,
    confidence: "bridge",
    usbBridge: "Arduino.org USB",
    deviceLabelZh: "Arduino.org 官方开发板",
    deviceLabelEn: "Arduino.org Board",
    likelyBoardsZh: "Arduino Uno / Mega / Leonardo",
    likelyBoardsEn: "Arduino Uno / Mega / Leonardo",
    boardKey: "ArduinoUno",
    candidateBoardKeys: ["ArduinoUno", "ArduinoMega", "ArduinoLeonardo"],
    recommendedDemoIds: ["arduino_uno_blink_relay", "arduino_mega_cnc_stepper"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: true,
  },
  {
    vid: 0x239a,
    pid: 0x8029,
    confidence: "exact",
    usbBridge: "Adafruit Feather nRF52840 USB",
    deviceLabelZh: "Adafruit Feather nRF52840 Express",
    deviceLabelEn: "Adafruit Feather nRF52840 Express",
    likelyBoardsZh: "Adafruit Feather nRF52840",
    likelyBoardsEn: "Adafruit Feather nRF52840",
    boardKey: "AdafruitFeatherNrf52840",
    candidateBoardKeys: ["AdafruitFeatherNrf52840"],
    recommendedDemoIds: ["adafruit_feather_nrf52840_ble_hr"],
    recommendedBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x239a,
    pid: 0x8117,
    confidence: "exact",
    usbBridge: "Adafruit Feather ESP32-S3 USB",
    deviceLabelZh: "Adafruit Feather ESP32-S3",
    deviceLabelEn: "Adafruit Feather ESP32-S3",
    likelyBoardsZh: "Adafruit Feather ESP32-S3 · ESP32-S3",
    likelyBoardsEn: "Adafruit Feather ESP32-S3 · ESP32-S3",
    boardKey: "Esp32S3",
    candidateBoardKeys: ["Esp32S3"],
    recommendedDemoIds: [
      "esp32_s3_material_hud",
      "esp32_s3_camera_edge_infer",
      "lilygo_tdeck_webserver_log",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: false,
    needsAutoProbe: true,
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x16c0,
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
    supportsAvrProbe: false,
    needsAutoProbe: false,
  },
  {
    vid: 0x16d0,
    pid: 0x0753,
    confidence: "exact",
    usbBridge: "Digispark Micronucleus USB",
    deviceLabelZh: "ATtiny85 Digispark (AVR 8-bit)",
    deviceLabelEn: "ATtiny85 Digispark (AVR 8-bit)",
    likelyBoardsZh: "ATtiny85",
    likelyBoardsEn: "ATtiny85",
    boardKey: "Attiny85",
    candidateBoardKeys: ["Attiny85"],
    recommendedDemoIds: ["attiny85_sleep_thermometer"],
    recommendedBaud: 9600,
    supportsEspProbe: false,
    supportsAvrProbe: false,
    needsAutoProbe: false,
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
      supportsAvrProbe: matched.supportsAvrProbe,
      needsAutoProbe: matched.needsAutoProbe,
    };
  }

  return {
    source,
    confidence: "unknown",
    vidHex: hex4(vid),
    pidHex: hex4(pid),
    usbBridge: "Generic USB-UART",
    deviceLabelZh: "通用 USB 串口设备（正在自动探测主控芯片）",
    deviceLabelEn: "Generic USB Serial Device (Auto-Probing Silicon)",
    likelyBoardsZh: "ESP32-S3 · ESP32 · ESP8266 · Arduino · STM32",
    likelyBoardsEn: "ESP32-S3 · ESP32 · ESP8266 · Arduino · STM32",
    boardKey: "Esp32S3",
    candidateBoardKeys: [
      "Esp32S3",
      "Esp32",
      "Esp32C3",
      "Esp32C6",
      "Esp8266",
      "ArduinoUno",
      "ArduinoNano",
    ],
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "m5stack_c1_webserver_log",
      "lilygo_tdeck_webserver_log",
      "arduino_uno_blink_relay",
    ],
    recommendedBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
    needsAutoProbe: true,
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

function boardMetadataForSilicon(boardKey: SandboxBoardKey): {
  recommendedDemoIds: string[];
  likelyZh: string;
  likelyEn: string;
  candidateBoardKeys: SandboxBoardKey[];
  recommendedBaud: number;
} {
  switch (boardKey) {
    case "Esp32S3":
      return {
        recommendedDemoIds: [
          "lilygo_tdeck_wifi_analyzer_ui",
          "lilygo_tdeck_rickroll_meme_ui",
          "lilygo_tdeck_webserver_log",
          "esp32_s3_material_hud",
          "esp32_s3_camera_edge_infer",
          "esp32_s3_i2s_voice_wake",
        ],
        likelyZh: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · LILYGO T-Display-S3",
        likelyEn: "ESP32-S3 DevKitC-1 · LILYGO T-Deck · LILYGO T-Display-S3",
        candidateBoardKeys: ["Esp32S3"],
        recommendedBaud: 115200,
      };
    case "Esp32":
      return {
        recommendedDemoIds: [
          "m5stack_c1_wifi_analyzer_ui",
          "m5stack_c1_ussr_anthem_ui",
          "m5stack_c1_webserver_log",
          "esp32_ble_beacon_scanner",
          "esp32_lora_mesh_node",
        ],
        likelyZh: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 DevKit",
        likelyEn: "M5Stack C1 · M5StickC · M5Stack Core2 · ESP32 DevKit",
        candidateBoardKeys: ["Esp32"],
        recommendedBaud: 115200,
      };
    case "Esp8266":
      return {
        recommendedDemoIds: ["esp8266_wifi_scanner", "esp8266_ir_ac_blaster"],
        likelyZh: "NodeMCU / Wemos D1 Mini (ESP8266)",
        likelyEn: "NodeMCU / Wemos D1 Mini (ESP8266)",
        candidateBoardKeys: ["Esp8266"],
        recommendedBaud: 115200,
      };
    case "Esp32C3":
      return {
        recommendedDemoIds: [
          "esp32_c3_pwm_motor_pid",
          "esp32_c3_oled_i2c_weather",
        ],
        likelyZh: "ESP32-C3 RISC-V SuperMini / DevKit",
        likelyEn: "ESP32-C3 RISC-V SuperMini / DevKit",
        candidateBoardKeys: ["Esp32C3"],
        recommendedBaud: 115200,
      };
    case "Esp32C6":
      return {
        recommendedDemoIds: [
          "esp32_c6_zigbee_smart_plug",
          "esp32_c6_matter_thermostat",
        ],
        likelyZh: "ESP32-C6 Wi-Fi 6 / Zigbee / Thread",
        likelyEn: "ESP32-C6 Wi-Fi 6 / Zigbee / Thread",
        candidateBoardKeys: ["Esp32C6"],
        recommendedBaud: 115200,
      };
    case "ArduinoUno":
      return {
        recommendedDemoIds: [
          "arduino_uno_blink_relay",
          "arduino_uno_modbus_rs485",
          "arduino_nano_ultrasonic_radar",
        ],
        likelyZh: "Arduino Uno R3 / Nano (ATmega328P Optiboot)",
        likelyEn: "Arduino Uno R3 / Nano (ATmega328P Optiboot)",
        candidateBoardKeys: ["ArduinoUno", "ArduinoNano"],
        recommendedBaud: 115200,
      };
    case "ArduinoNano":
      return {
        recommendedDemoIds: [
          "arduino_nano_ultrasonic_radar",
          "arduino_uno_blink_relay",
        ],
        likelyZh: "Arduino Nano (ATmega328P)",
        likelyEn: "Arduino Nano (ATmega328P)",
        candidateBoardKeys: ["ArduinoNano", "ArduinoUno"],
        recommendedBaud: 115200,
      };
    case "ArduinoMega":
      return {
        recommendedDemoIds: ["arduino_mega_cnc_stepper"],
        likelyZh: "Arduino Mega 2560 (ATmega2560)",
        likelyEn: "Arduino Mega 2560 (ATmega2560)",
        candidateBoardKeys: ["ArduinoMega"],
        recommendedBaud: 115200,
      };
    case "ArduinoLeonardo":
      return {
        recommendedDemoIds: ["arduino_leonardo_usb_macropad"],
        likelyZh: "Arduino Leonardo / Micro (ATmega32U4)",
        likelyEn: "Arduino Leonardo / Micro (ATmega32U4)",
        candidateBoardKeys: ["ArduinoLeonardo"],
        recommendedBaud: 115200,
      };
    case "Attiny85":
      return {
        recommendedDemoIds: ["attiny85_sleep_thermometer"],
        likelyZh: "ATtiny85 (AVR 8-bit · 512B SRAM)",
        likelyEn: "ATtiny85 (AVR 8-bit · 512B SRAM)",
        candidateBoardKeys: ["Attiny85"],
        recommendedBaud: 9600,
      };
    case "RaspberryPiPicoW":
      return {
        recommendedDemoIds: [
          "raspberry_pi_pico_w_http_telemetry",
          "raspberry_pi_pico_pio_neopixel",
        ],
        likelyZh: "Raspberry Pi Pico W (RP2040)",
        likelyEn: "Raspberry Pi Pico W (RP2040)",
        candidateBoardKeys: ["RaspberryPiPicoW", "RaspberryPiPico"],
        recommendedBaud: 115200,
      };
    case "Stm32F411":
      return {
        recommendedDemoIds: [
          "stm32f411_imu_flight_filter",
          "stm32f411_bms_cell_balancer",
        ],
        likelyZh: "STM32F411 Black Pill (Cortex-M4)",
        likelyEn: "STM32F411 Black Pill (Cortex-M4)",
        candidateBoardKeys: ["Stm32F411", "Stm32F103"],
        recommendedBaud: 115200,
      };
    case "Stm32F103":
      return {
        recommendedDemoIds: ["stm32f103_can_bus_sniffer"],
        likelyZh: "STM32F103 Blue Pill (Cortex-M3)",
        likelyEn: "STM32F103 Blue Pill (Cortex-M3)",
        candidateBoardKeys: ["Stm32F103"],
        recommendedBaud: 115200,
      };
    default:
      return {
        recommendedDemoIds: ["esp32_s3_camera_edge_infer"],
        likelyZh: boardKey,
        likelyEn: boardKey,
        candidateBoardKeys: [boardKey],
        recommendedBaud: 115200,
      };
  }
}

export function upgradeWithEspSiliconProbe(
  base: DetectedHardware,
  chipName: string,
  macAddress?: string,
  flashSize?: string,
): DetectedHardware {
  const mappedKey = mapEspChipNameToBoardKey(chipName) ?? base.boardKey;
  const meta = boardMetadataForSilicon(mappedKey);
  return {
    ...base,
    source: "esp-silicon",
    confidence: "silicon",
    boardKey: mappedKey,
    candidateBoardKeys: meta.candidateBoardKeys,
    recommendedDemoIds: meta.recommendedDemoIds,
    recommendedBaud: meta.recommendedBaud,
    deviceLabelZh: `已校验芯片：${chipName}`,
    deviceLabelEn: `Verified Silicon: ${chipName}`,
    likelyBoardsZh: meta.likelyZh,
    likelyBoardsEn: meta.likelyEn,
    needsAutoProbe: false,
    chipName,
    macAddress,
    flashSize,
  };
}

export function upgradeWithAvrSiliconProbe(
  base: DetectedHardware,
  boardKey: SandboxBoardKey,
  chipName: string,
  signatureHex: string,
  bootloaderBaud: number,
): DetectedHardware {
  const meta = boardMetadataForSilicon(boardKey);
  return {
    ...base,
    source: "avr-silicon",
    confidence: "silicon",
    boardKey,
    candidateBoardKeys: meta.candidateBoardKeys,
    recommendedDemoIds: meta.recommendedDemoIds,
    recommendedBaud: bootloaderBaud,
    deviceLabelZh: `已校验 AVR 芯片：${chipName} (${signatureHex})`,
    deviceLabelEn: `Verified AVR Silicon: ${chipName} (${signatureHex})`,
    likelyBoardsZh: meta.likelyZh,
    likelyBoardsEn: meta.likelyEn,
    supportsEspProbe: false,
    supportsAvrProbe: true,
    needsAutoProbe: false,
    chipName: `${chipName} · STK500 @ ${bootloaderBaud}`,
  };
}

export function detectSiliconFromSerialBanner(
  line: string,
): { boardKey: SandboxBoardKey; chipName: string } | null {
  if (/ESP-ROM:esp32s3/i.test(line) || /\bESP32-S3\b/i.test(line) || /LILYGO T-Deck/i.test(line)) {
    return { boardKey: "Esp32S3", chipName: "ESP32-S3 (ROM Banner)" };
  }
  if (/ESP-ROM:esp32c6/i.test(line) || /\bESP32-C6\b/i.test(line)) {
    return { boardKey: "Esp32C6", chipName: "ESP32-C6 (ROM Banner)" };
  }
  if (/ESP-ROM:esp32c3/i.test(line) || /\bESP32-C3\b/i.test(line)) {
    return { boardKey: "Esp32C3", chipName: "ESP32-C3 (ROM Banner)" };
  }
  if (/ets\s+(?:Jun\s+8\s+2016|Jul\s+29\s+2019)/i.test(line) || /M5StickC|M5Stack C1|ESP32-PICO/i.test(line)) {
    return { boardKey: "Esp32", chipName: "ESP32 (ROM Banner)" };
  }
  if (/ets\s+Jan\s+8\s+2013/i.test(line) || /\bESP8266EX?\b/i.test(line)) {
    return { boardKey: "Esp8266", chipName: "ESP8266 (ROM Banner)" };
  }
  if (/\bRP2040\b|Pico W/i.test(line)) {
    return { boardKey: "RaspberryPiPicoW", chipName: "RP2040 (Serial Banner)" };
  }
  if (/\bSTM32F411\b/i.test(line)) {
    return { boardKey: "Stm32F411", chipName: "STM32F411 (Serial Banner)" };
  }
  if (/\bSTM32F103\b/i.test(line)) {
    return { boardKey: "Stm32F103", chipName: "STM32F103 (Serial Banner)" };
  }
  return null;
}

export function upgradeWithSerialBanner(
  base: DetectedHardware,
  boardKey: SandboxBoardKey,
  chipName: string,
): DetectedHardware {
  const meta = boardMetadataForSilicon(boardKey);
  return {
    ...base,
    source: "serial-banner",
    confidence: "silicon",
    boardKey,
    candidateBoardKeys: meta.candidateBoardKeys,
    recommendedDemoIds: meta.recommendedDemoIds,
    deviceLabelZh: `串口引导识别：${chipName}`,
    deviceLabelEn: `Serial Banner Verified: ${chipName}`,
    likelyBoardsZh: meta.likelyZh,
    likelyBoardsEn: meta.likelyEn,
    needsAutoProbe: false,
    chipName,
  };
}

export const VIRTUAL_PLUG_PRESETS: VirtualPlugPreset[] = [
  {
    id: "preview-esp32s3-devkit",
    labelZh: "ESP32-S3 DevKitC-1",
    labelEn: "ESP32-S3 DevKitC-1",
    badge: "CH343 · 16MB",
    info: { usbVendorId: 0x1a86, usbProductId: 0x55d3 },
    overrideBoardKey: "Esp32S3",
    chipName: "ESP32-S3 (QFN56) rev v0.2",
    macAddress: "DC:54:75:C2:18:90",
    flashSize: "16MB",
    recommendedDemoIds: [
      "esp32_s3_camera_edge_infer",
      "esp32_s3_i2s_voice_wake",
      "esp32_s3_material_hud",
      "lilygo_tdeck_webserver_log",
    ],
    sampleSerialLines: [
      "RX | ESP-ROM:esp32s3-20210327",
      "RX | [INFO] [SRAM: 64KB/512KB (12%) +10KB] ESP32-S3 DevKitC-1 edge loop active flash=16MB",
    ],
  },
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
    chipName: "ATmega328P · STK500 @ 115200",
    recommendedDemoIds: ["arduino_uno_blink_relay", "arduino_uno_modbus_rs485"],
    sampleSerialLines: [
      "RX | [INFO] [SRAM: 896B/2048B (43%) +16B] D13=HIGH D7_RELAY=CLOSED 5.00V 14mA OK",
    ],
  },
];

export type ProgrammerId =
  | "auto"
  | "ch340"
  | "ch343"
  | "ch9102"
  | "cp2102"
  | "ftdi"
  | "esp-jtag"
  | "stk500"
  | "stlink"
  | "uf2"
  | "pl2303";

export interface ProgrammerOption {
  id: ProgrammerId;
  labelZh: string;
  labelEn: string;
  vidPidHint: string;
  defaultBaud: number;
  supportsEspProbe: boolean;
  supportsAvrProbe: boolean;
}

export const PROGRAMMER_OPTIONS: ProgrammerOption[] = [
  {
    id: "auto",
    labelZh: "自动识别 (Auto-Detect)",
    labelEn: "Auto-Detect (VID:PID + Silicon)",
    vidPidHint: "Auto",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "ch340",
    labelZh: "WCH CH340 / CH341 (最常见)",
    labelEn: "WCH CH340 / CH341 (Most Common)",
    vidPidHint: "0x1A86:0x7523",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "ch343",
    labelZh: "WCH CH343 (ESP32-S3 DevKitC-1)",
    labelEn: "WCH CH343 (ESP32-S3 DevKitC-1)",
    vidPidHint: "0x1A86:0x55D3",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "ch9102",
    labelZh: "WCH CH9102F (M5Stack / LILYGO)",
    labelEn: "WCH CH9102F (M5Stack / LILYGO)",
    vidPidHint: "0x1A86:0x55D4",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "cp2102",
    labelZh: "Silicon Labs CP2102 / CP2104",
    labelEn: "Silicon Labs CP2102 / CP2104",
    vidPidHint: "0x10C4:0xEA60",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "ftdi",
    labelZh: "FTDI FT232R / FT2232 / FT231X",
    labelEn: "FTDI FT232R / FT2232 / FT231X",
    vidPidHint: "0x0403:0x6001",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
  {
    id: "esp-jtag",
    labelZh: "Espressif 原生 USB-JTAG (S3/C3/C6)",
    labelEn: "Espressif Native USB-JTAG (S3/C3/C6)",
    vidPidHint: "0x303A:0x1001",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: false,
  },
  {
    id: "stk500",
    labelZh: "Arduino STK500 / ATmega16U2",
    labelEn: "Arduino STK500 / ATmega16U2",
    vidPidHint: "0x2341:0x0043",
    defaultBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: true,
  },
  {
    id: "stlink",
    labelZh: "ST-Link / STM32 USB VCP",
    labelEn: "ST-Link / STM32 USB VCP",
    vidPidHint: "0x0483:0x5740",
    defaultBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
  },
  {
    id: "uf2",
    labelZh: "RP2040 / Feather UF2 USB",
    labelEn: "RP2040 / Feather UF2 USB",
    vidPidHint: "0x2E8A / 0x239A",
    defaultBaud: 115200,
    supportsEspProbe: false,
    supportsAvrProbe: false,
  },
  {
    id: "pl2303",
    labelZh: "Prolific PL2303 USB-UART",
    labelEn: "Prolific PL2303 USB-UART",
    vidPidHint: "0x067B:0x2303",
    defaultBaud: 115200,
    supportsEspProbe: true,
    supportsAvrProbe: true,
  },
];

export type HostOsId = "macos" | "windows" | "linux" | "termux";

export interface HostOsProfile {
  id: HostOsId;
  labelZh: string;
  labelEn: string;
  defaultPort: string;
  portPattern: string;
}

export const HOST_OS_PROFILES: HostOsProfile[] = [
  {
    id: "macos",
    labelZh: "macOS",
    labelEn: "macOS",
    defaultPort: "/dev/cu.usbmodem101",
    portPattern: "/dev/cu.usbserial-* · /dev/cu.usbmodem*",
  },
  {
    id: "windows",
    labelZh: "Windows (COM)",
    labelEn: "Windows (COM)",
    defaultPort: "COM3",
    portPattern: "COM1 · COM3 · COM4",
  },
  {
    id: "linux",
    labelZh: "Linux",
    labelEn: "Linux",
    defaultPort: "/dev/ttyUSB0",
    portPattern: "/dev/ttyUSB0 · /dev/ttyACM0",
  },
  {
    id: "termux",
    labelZh: "Android / Termux",
    labelEn: "Android / Termux",
    defaultPort: "fd://3",
    portPattern: "termux-usb (fd://3) · /dev/ttyUSB0",
  },
];

export function detectBrowserHostOs(): HostOsId {
  if (typeof navigator === "undefined") return "linux";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "termux";
  if (ua.includes("windows")) return "windows";
  if (ua.includes("mac os") || ua.includes("macintosh")) return "macos";
  return "linux";
}

export function inferProgrammerId(info: WebSerialPortInfo): ProgrammerId {
  const vid = info.usbVendorId;
  const pid = info.usbProductId;
  if (vid === 0x1a86) {
    if (pid === 0x55d3 || pid === 0x55d2) return "ch343";
    if (pid === 0x55d4 || pid === 0x55d8) return "ch9102";
    return "ch340";
  }
  if (vid === 0x10c4) return "cp2102";
  if (vid === 0x0403) return "ftdi";
  if (vid === 0x303a) return "esp-jtag";
  if (vid === 0x2341 || vid === 0x2a03) return "stk500";
  if (vid === 0x0483 || vid === 0x1eaf) return "stlink";
  if (vid === 0x2e8a || vid === 0x239a) return "uf2";
  if (vid === 0x067b) return "pl2303";
  return "auto";
}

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
