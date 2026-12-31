import { BOARD_SPECS, type BoardFamily, type SandboxBoardKey } from "@/data/content";
import { REPO_NAME, REPO_OWNER } from "@/lib/release";

export interface DemoFirmwareEntry {
  id: string;
  path: string;
  fileName: string;
  binaryFileName: string;
  imageKind: "merged" | "app";
  flashAddress: number;
  uiMode: "ui" | "headless";
  deviceTag?: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  boardKey: SandboxBoardKey;
  family: BoardFamily;
  sramBytes: number;
  flashBytes: number;
  defaultBaud: number;
  source: string;
}

export interface FirmwareDownloadOption {
  format: string;
  file: string;
  url: string;
  sizeBytes: number;
}

export interface ReleaseAssetMatch {
  name: string;
  downloadUrl: string;
  sizeBytes: number;
  tag: string;
  sha256?: string;
  flashAddress?: number;
  flashMethod?: string;
  flashCmd?: string;
  downloads?: FirmwareDownloadOption[];
}

const RAW_DEMO_MODULES = import.meta.glob("../../../demo/*.blood", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const VALID_BOARD_KEYS = new Set<string>(BOARD_SPECS.map((b) => b.key));

interface DemoMetaCopy {
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  deviceTag?: string;
}

const DEMO_META_MAP: Record<string, DemoMetaCopy> = {
  "arduino_uno_blink_relay.blood": {
    titleZh: "Arduino Uno 交通灯与继电器控制",
    titleEn: "Arduino Uno Traffic LED & Relay",
    descZh: "在 2KB SRAM 约束下驱动 D13 指示灯与 D7 继电器，实时监控 5V 引脚电流与内存增量。",
    descEn: "Drives D13 LED and D7 relay within 2KB SRAM with 5V current and byte-delta telemetry.",
  },
  "arduino_mega_cnc_stepper.blood": {
    titleZh: "Arduino Mega 2560 四轴 CNC 步进控制器",
    titleEn: "Arduino Mega 4-Axis CNC Stepper",
    descZh: "四轴步进脉冲调度与 Z 轴限位开关中断监测，适合多路 GPIO 工业控制。",
    descEn: "4-axis stepper planner with Z-axis endstop interrupt monitoring across Mega timers.",
  },
  "arduino_nano_ultrasonic_radar.blood": {
    titleZh: "Arduino Nano 超声波测距雷达",
    titleEn: "Arduino Nano Ultrasonic Radar",
    descZh: "HC-SR04 脉冲触发、回波计时与 2.4kHz 蜂鸣器近距告警。",
    descEn: "HC-SR04 trigger/echo timing sweep with 2.4kHz proximity alert buzzer.",
  },
  "arduino_leonardo_usb_macropad.blood": {
    titleZh: "Arduino Leonardo 原生 USB-HID 宏键盘",
    titleEn: "Arduino Leonardo USB-HID Macropad",
    descZh: "基于 ATmega32u4 原生 USB HID 端点，扫描按键矩阵发送编译/烧录快捷键。",
    descEn: "Native ATmega32u4 USB-HID keypad scanning row matrix for build/flash macros.",
  },
  "arduino_due_dac_waveform.blood": {
    titleZh: "Arduino Due 双路 12 位 DAC 波形发生器",
    titleEn: "Arduino Due Dual 12-Bit DAC Synth",
    descZh: "利用 SAM3X8E 硬件 DACC 双通道输出 1kHz 正弦与余弦模拟波形。",
    descEn: "Outputs 1kHz sine/cosine analog waveforms from SAM3X8E dual 12-bit DAC channels.",
  },
  "arduino_uno_r4_led_matrix.blood": {
    titleZh: "Arduino Uno R4 12×8 LED 点阵与 CAN 总线",
    titleEn: "Arduino Uno R4 12x8 LED Matrix & CAN",
    descZh: "驱动板载 96 颗 LED 点阵动画并通过 RA4M1 CAN0 发布帧状态。",
    descEn: "Renders 60fps glyphs on the onboard 12x8 LED matrix while publishing CAN0 frames.",
  },
  "arduino_mkr_wifi1010_mqtt_env.blood": {
    titleZh: "Arduino MKR WiFi 1010 环境监测 MQTT 节点",
    titleEn: "Arduino MKR WiFi 1010 MQTT Env Node",
    descZh: "通过 I2C 读取 BME280 温湿度与锂电池电压，经 NINA-W10 WiFi 上报 MQTT。",
    descEn: "Reads I2C BME280 telemetry and LiPo voltage and publishes over NINA-W10 MQTT.",
  },
  "esp32_ble_beacon_scanner.blood": {
    titleZh: "ESP32 BLE 蓝牙信标扫描器",
    titleEn: "ESP32 BLE Beacon Scanner",
    descZh: "扫描 BLE 4.2 广播信道 37-39，记录信标 MAC、RSSI、Major/Minor 与射频功耗。",
    descEn: "Scans BLE 4.2 advertising channels 37-39 with MAC, RSSI, Major/Minor, and RF current.",
  },
  "esp32_c3_pwm_motor_pid.blood": {
    titleZh: "ESP32-C3 RISC-V 闭环 PID 电机调速",
    titleEn: "ESP32-C3 RISC-V Motor PID Loop",
    descZh: "20kHz LEDC PWM 驱动与霍尔编码器转速闭环控制，实时跟踪占空比与 RPM。",
    descEn: "20kHz LEDC PWM drive paired with Hall encoder RPM feedback in a closed PID loop.",
  },
  "esp32_s3_camera_edge_infer.blood": {
    titleZh: "ESP32-S3 DVP 摄像头与边缘推理",
    titleEn: "ESP32-S3 Camera & Edge Inference",
    descZh: "QVGA DVP DMA 采集结合 INT8 边缘视觉检测，监控大帧缓冲内存占用。",
    descEn: "QVGA DVP DMA capture paired with INT8 edge PCB inspection and frame buffer profiling.",
  },
  "esp32_c6_zigbee_smart_plug.blood": {
    titleZh: "ESP32-C6 Zigbee 智能计量插座",
    titleEn: "ESP32-C6 Zigbee Smart Power Plug",
    descZh: "基于 IEEE 802.15.4 射频汇报实时功率负载并控制继电器通断。",
    descEn: "Reports real-time wattage and controls relay state over IEEE 802.15.4 Zigbee mesh.",
  },
  "esp8266_wifi_scanner.blood": {
    titleZh: "ESP8266 2.4GHz WiFi 扫描器",
    titleEn: "ESP8266 2.4GHz WiFi Scanner",
    descZh: "扫描周围 2.4GHz 热点并按 RSSI 排序，实时输出加密方式、信道与 80KB SRAM 增量。",
    descEn: "Scans nearby 2.4GHz APs sorted by RSSI with auth mode, channel, and 80KB SRAM deltas.",
  },
  "raspberry_pi_pico_pio_neopixel.blood": {
    titleZh: "Raspberry Pi Pico PIO WS2812 灯带驱动",
    titleEn: "Raspberry Pi Pico PIO NeoPixel Driver",
    descZh: "使用 RP2040 PIO0 状态机以 800kHz 精准时序驱动 WS2812 RGB 灯珠。",
    descEn: "Drives WS2812 RGB LEDs at 800kHz via RP2040 PIO0 state machine with zero CPU bit-banging.",
  },
  "raspberry_pi_pico_w_http_telemetry.blood": {
    titleZh: "Raspberry Pi Pico W HTTP 传感上报站",
    titleEn: "Raspberry Pi Pico W HTTP Telemetry",
    descZh: "采集片上温度传感器 ADC4 数据，通过 CYW43 WiFi POST 到后端 API。",
    descEn: "Samples RP2040 die temperature on ADC4 and posts telemetry over CYW43 WiFi.",
  },
  "stm32f103_can_bus_sniffer.blood": {
    titleZh: "STM32F103 (Blue Pill) 车载 CAN 总线嗅探器",
    titleEn: "STM32F103 Blue Pill CAN Sniffer",
    descZh: "在 20KB SRAM 下使用 bxCAN1 以 500kbps 抓取并解码发动机转速与水温帧。",
    descEn: "Captures and decodes 500kbps OBD-II bxCAN1 frames within Blue Pill's 20KB SRAM.",
  },
  "stm32f411_imu_flight_filter.blood": {
    titleZh: "STM32F411 (Black Pill) 250Hz 飞控姿态滤波",
    titleEn: "STM32F411 Black Pill IMU Flight Filter",
    descZh: "10MHz SPI DMA 读取 MPU-6050 并在 250Hz 周期下输出滚转/俯仰角与 DShot 混控。",
    descEn: "Reads MPU-6050 over 10MHz SPI DMA and computes 250Hz attitude + DShot ESC mix.",
  },
  "adafruit_feather_m4_audio_synth.blood": {
    titleZh: "Adafruit Feather M4 硬件 DAC 音频合成器",
    titleEn: "Adafruit Feather M4 Audio Synth",
    descZh: "SAMD51 硬件 DAC 以 44.1kHz 输出和弦音频并同步驱动板载 NeoPixel 电平表。",
    descEn: "Streams 44.1kHz chord PCM through SAMD51 DAC0 synced with onboard NeoPixel VU meter.",
  },
  "adafruit_feather_nrf52840_ble_hr.blood": {
    titleZh: "Adafruit Feather nRF52840 BLE 5.0 心率监测",
    titleEn: "Adafruit Feather nRF52840 BLE HR",
    descZh: "广播标准 BLE GATT 心率服务 (0x180D) 并通过 SAADC 采样锂电池电量。",
    descEn: "Notifies BLE 5.0 GATT Heart Rate (0x180D) with SAADC LiPo battery monitoring.",
  },
  "teensy41_dsp_audio_fft.blood": {
    titleZh: "Teensy 4.1 实时 1024 点音频 FFT 频谱仪",
    titleEn: "Teensy 4.1 1024-Point Audio FFT DSP",
    descZh: "利用 600MHz i.MX RT1062 与 1MB SRAM 经 I2S DMA 实现 0.42ms 实时频谱分析。",
    descEn: "Runs 0.42ms 1024-point FFT on 44.1kHz I2S DMA audio inside Teensy 4.1's 1MB SRAM.",
  },
  "attiny85_sleep_thermometer.blood": {
    titleZh: "ATtiny85 超低功耗看门狗休眠温度计",
    titleEn: "ATtiny85 Ultra-Low-Power Sleep Probe",
    descZh: "极限压缩至 192B SRAM / 2.5KB Flash，每 8 秒看门狗唤醒采样 NTC 温度。",
    descEn: "Fits in 192B SRAM / 2.5KB Flash, waking via 8s watchdog timer to sample NTC temperature.",
  },
  "esp32_lora_mesh_node.blood": {
    titleZh: "ESP32 SX1262 LoRa 915MHz Mesh 中继节点",
    titleEn: "ESP32 SX1262 LoRa 915MHz Mesh Node",
    descZh: "通过 SPI2 驱动 SX1262 射频收发器与 DIO1 中断，实时监控 SNR、RSSI 与多跳路由。",
    descEn: "Drives an SX1262 LoRa transceiver over SPI2 with DIO1 IRQ, logging SNR, RSSI, and mesh hops.",
  },
  "esp32_s3_i2s_voice_wake.blood": {
    titleZh: "ESP32-S3 I2S 麦克风离线语音唤醒",
    titleEn: "ESP32-S3 I2S Offline Voice Wake",
    descZh: "以 16kHz I2S DMA 采集 INMP441 麦克风音频并联动 RMT WS2812 状态灯实时输出唤醒置信度。",
    descEn: "Streams 16kHz PCM from an INMP441 MEMS mic over I2S DMA with RMT WS2812 wake-word feedback.",
  },
  "esp32_c3_oled_i2c_weather.blood": {
    titleZh: "ESP32-C3 I2C OLED 气象与电池监测站",
    titleEn: "ESP32-C3 I2C OLED Weather & Battery",
    descZh: "在 400kHz I2C0 上同步刷新 SSD1306 128×64 屏幕与 BME280 温湿气压，并经 ADC1 监测锂电池。",
    descEn: "Refreshes a 128x64 SSD1306 OLED with BME280 readings over 400kHz I2C0 plus ADC1 LiPo voltage.",
  },
  "esp32_c6_matter_thermostat.blood": {
    titleZh: "ESP32-C6 Thread/Matter 智能温控器",
    titleEn: "ESP32-C6 Thread/Matter Thermostat",
    descZh: "采集 10K NTC 温度并驱动 HVAC 继电器回差控制，通过 IEEE 802.15.4 Thread 路由同步状态。",
    descEn: "Samples a 10K NTC thermistor with hysteresis HVAC relay control over an IEEE 802.15.4 Thread mesh.",
  },
  "esp8266_ir_ac_blaster.blood": {
    titleZh: "ESP8266 38kHz 红外空调遥控网关",
    titleEn: "ESP8266 38kHz Infrared AC Blaster",
    descZh: "在 80KB SRAM 与 12mA 单脚电流上限内以 38kHz PWM 发射 NEC 红外编码并监听 VS1838B 接收。",
    descEn: "Transmits 38kHz NEC infrared frames within ESP8266's 80KB SRAM and 12mA pin budget.",
  },
  "arduino_uno_modbus_rs485.blood": {
    titleZh: "Arduino Uno 工业 Modbus RTU RS-485 节点",
    titleEn: "Arduino Uno Modbus RTU RS-485 Node",
    descZh: "在 2KB SRAM 内控制 MAX485 半双工收发方向并轮询 9600bps 工业电压电流保持寄存器。",
    descEn: "Controls MAX485 half-duplex direction within 2KB SRAM to poll 9600bps Modbus RTU registers.",
  },
  "raspberry_pi_pico_rotary_hid_deck.blood": {
    titleZh: "Raspberry Pi Pico PIO 旋钮与 USB HID 控台",
    titleEn: "Raspberry Pi Pico PIO Rotary HID Deck",
    descZh: "利用 PIO0 硬件四倍频解码旋转编码器并经 PIO1 同步灯环色相，输出 USB HID 媒体与时间轴控制。",
    descEn: "Decodes 4x quadrature rotary steps in PIO0 while updating a PIO1 LED ring and USB HID media reports.",
  },
  "stm32f411_bms_cell_balancer.blood": {
    titleZh: "STM32F411 4S 磷酸铁锂 BMS 电芯均衡器",
    titleEn: "STM32F411 4S LiFePO4 BMS Balancer",
    descZh: "通过 ADC1 监测 4 串电芯毫伏电压并由 TIM3 PWM 驱动泄放均衡管，实时跟踪电芯压差。",
    descEn: "Monitors 4-series cell voltages on ADC1 and drives TIM3 bleed MOSFET PWM to balance cell delta-mV.",
  },
  "esp32_s3_material_hud.blood": {
    titleZh: "ESP32-S3 Material 屏幕 HUD（自动浅深色与调暗）",
    titleEn: "ESP32-S3 Material Screen HUD (Auto Theme & Dimmer)",
    descZh: "面向 LILYGO T-Display-S3 / M5Stack 的原生 tinyblood.ui 声明式屏幕固件，内置 16 行条带缓冲、环境光自动浅深色切换与空闲 PWM 调暗。",
    descEn: "Native tinyblood.ui declarative screen HUD for LILYGO T-Display-S3 / M5Stack with 16-line strip rendering, auto lux light/dark theme, and idle PWM dimming.",
    deviceTag: "LILYGO T-Display-S3",
  },
  "lilygo_tdeck_webserver_log.blood": {
    titleZh: "LILYGO T-Deck 无界面 WebServer（纯串口日志）",
    titleEn: "LILYGO T-Deck Headless WebServer (Log Only)",
    descZh: "关闭 ST7789 屏幕背光实现超低内存 HTTP 服务（/health、/api/telemetry、/api/lora/tx、/metrics），逐行输出请求耗时与 SRAM 增量日志。",
    descEn: "Headless HTTP server on LILYGO T-Deck with display off (no UI), logging /health, /api/telemetry, /api/lora/tx, and /metrics requests with exact SRAM byte deltas.",
    deviceTag: "LILYGO T-Deck",
  },
  "lilygo_tdeck_wifi_analyzer_ui.blood": {
    titleZh: "LILYGO T-Deck WiFi 频谱分析扫描器（带屏幕 UI）",
    titleEn: "LILYGO T-Deck WiFi Analyzer Scanner (With UI)",
    descZh: "在 320×240 ST7789 屏幕与 I2C QWERTY/轨迹球上运行 tinyblood.ui 声明式 WiFi 扫描器，支持 AP 列表、信道拥塞进度条、开放热点告警与自动调暗。",
    descEn: "Full tinyblood.ui 2.4GHz WiFi analyzer for LILYGO T-Deck (320x240 ST7789 + I2C QWERTY/trackball) with AP list, channel congestion bars, open-AP alerts, and auto dimming.",
    deviceTag: "LILYGO T-Deck",
  },
  "m5stack_c1_webserver_log.blood": {
    titleZh: "M5Stack C1 无界面 WebServer（纯串口日志）",
    titleEn: "M5Stack C1 Headless WebServer (Log Only)",
    descZh: "通过 AXP192 关闭屏幕电源轨运行的纯串口 HTTP 服务（/、/api/pmic、/api/led、/api/imu），适合 M5Stack C1 / M5StickC 无头边缘节点。",
    descEn: "Headless HTTP server on M5Stack C1 / M5StickC with AXP192 LCD rail off (no UI), streaming /api/pmic, /api/led, and /api/imu access logs over serial.",
    deviceTag: "M5Stack C1",
  },
  "m5stack_c1_wifi_analyzer_ui.blood": {
    titleZh: "M5Stack C1 WiFi 频谱分析扫描器（带屏幕 UI）",
    titleEn: "M5Stack C1 WiFi Analyzer Scanner (With UI)",
    descZh: "专为 M5Stack C1 160×80 ST7735S 紧凑彩屏定制的 tinyblood.ui WiFi 扫描器（仅 5KB 条带缓冲），按键切换 AP 列表与信道拥塞视图。",
    descEn: "Compact tinyblood.ui WiFi analyzer tailored to M5Stack C1's 160x80 ST7735S screen (5KB strip buffer) with button-driven AP/channel views and open-AP SnackBar alerts.",
    deviceTag: "M5Stack C1",
  },
  "m5stack_c1_ussr_anthem_ui.blood": {
    titleZh: "M5Stack C1 红旗整活与蜂鸣器国歌（带屏幕 UI + GPIO2 蜂鸣器）",
    titleEn: "M5Stack C1 USSR Flag & Buzzer Anthem Meme (UI + GPIO2 Buzzer)",
    descZh: "全屏高饱和红金国旗条带渲染（五星与镰刀锤子像素徽章 + 飘动波纹），同步驱动 M5StickC Plus 板载 GPIO2 无源蜂鸣器 LEDC PWM 演奏完整主题旋律，串口按 m 静音 / r 重播。",
    descEn: "Full-screen crimson & gold waving USSR flag pixel-art strip UI synced with real M5StickC Plus onboard GPIO2 LEDC PWM passive buzzer playing the anthem melody; press m to mute or r to replay.",
    deviceTag: "M5Stack C1 · Meme",
  },
  "lilygo_tdeck_rickroll_meme_ui.blood": {
    titleZh: "LILYGO T-Deck 彩虹 Rickroll / Doge 整活模式（带屏幕 UI + 音序器）",
    titleEn: "LILYGO T-Deck Rainbow Rickroll & Doge Meme Mode (UI + Synth)",
    descZh: "在 320×240 ST7789 屏幕上渲染 6 色滚动霓虹彩虹条纹、像素墨镜与 10 柱跳动频谱，配合 114 BPM 经典副歌 PWM 合成旋律与同步滚动歌词。",
    descEn: "Renders scrolling 6-band neon rainbow stripes, bouncing Deal-With-It pixel shades, live 10-bar equalizer, and synced chorus lyrics at 114 BPM with LEDC PWM synth audio on LILYGO T-Deck.",
    deviceTag: "LILYGO T-Deck · Meme",
  },
};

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

function formatDemoMeta(fileName: string): DemoMetaCopy {
  const mapped = DEMO_META_MAP[fileName];
  if (mapped) return mapped;
  const stem = fileName.replace(/\.blood$/, "").replace(/_/g, " ");
  const titled = stem.replace(/\b\w/g, (ch) => ch.toUpperCase());
  return {
    titleZh: `${titled} 固件示例`,
    titleEn: `${titled} Firmware`,
    descZh: `来自 /demo/${fileName} 的官方示例固件。`,
    descEn: `Official firmware demo from /demo/${fileName}.`,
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
      imageKind: board.badge === "STM32" ? "app" : "merged",
      flashAddress: board.badge === "STM32" ? 0x08000000 : board.badge === "Raspberry Pi" ? 0x10000000 : 0x0,
      uiMode: source.includes("tinyblood.ui.") ? "ui" : "headless",
      deviceTag: meta.deviceTag,
      titleZh: meta.titleZh,
      titleEn: meta.titleEn,
      descZh: meta.descZh,
      descEn: meta.descEn,
      boardKey,
      family: board.badge,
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
  digest?: string | null;
}

interface GithubReleaseWithAssets {
  tag_name?: string;
  assets?: GithubAssetResponse[];
}

interface HostedFirmwareManifest {
  toolchain?: string;
  toolchains?: string[];
  binaries?: Array<{
    id?: string;
    binary?: string;
    url?: string;
    chip?: string;
    flash_address?: string;
    flash_method?: string;
    flash_cmd?: string;
    size_bytes?: number;
    sha256?: string;
    downloads?: Array<{
      format?: string;
      file?: string;
      url?: string;
      size_bytes?: number;
    }>;
  }>;
}

export async function fetchReleaseFirmwareAssets(): Promise<{
  tag: string | null;
  assets: Record<string, ReleaseAssetMatch>;
}> {
  const map: Record<string, ReleaseAssetMatch> = {};
  let tag: string | null = null;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (res.ok) {
      const data = (await res.json()) as GithubReleaseWithAssets;
      tag = typeof data.tag_name === "string" ? data.tag_name : null;
      if (Array.isArray(data.assets) && tag) {
        for (const asset of data.assets) {
          if (
            typeof asset.name === "string" &&
            typeof asset.browser_download_url === "string"
          ) {
            const sha256 =
              typeof asset.digest === "string" && asset.digest.startsWith("sha256:")
                ? asset.digest.slice("sha256:".length).toLowerCase()
                : undefined;
            map[asset.name] = {
              name: asset.name,
              downloadUrl: asset.browser_download_url,
              sizeBytes: typeof asset.size === "number" ? asset.size : 0,
              tag,
              sha256,
            };
          }
        }
      }
    }
  } catch {
    tag = null;
  }

  try {
    const localRes = await fetch(`./firmware/firmware-manifest.json?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (localRes.ok) {
      const hosted = (await localRes.json()) as HostedFirmwareManifest;
      for (const item of hosted.binaries ?? []) {
        if (typeof item.binary !== "string" || typeof item.url !== "string") {
          continue;
        }
        const parsedAddr =
          typeof item.flash_address === "string"
            ? Number.parseInt(item.flash_address, 16)
            : 0;
        const downloads: FirmwareDownloadOption[] = (item.downloads ?? [])
          .filter(
            (d): d is { format: string; file: string; url: string; size_bytes?: number } =>
              typeof d.format === "string" &&
              typeof d.file === "string" &&
              typeof d.url === "string"
          )
          .map((d) => ({
            format: d.format,
            file: d.file,
            url: d.url,
            sizeBytes: typeof d.size_bytes === "number" ? d.size_bytes : 0,
          }));
        map[item.binary] = {
          name: item.binary,
          downloadUrl: item.url,
          sizeBytes: typeof item.size_bytes === "number" ? item.size_bytes : 0,
          tag: tag ?? "CI",
          sha256:
            typeof item.sha256 === "string" && item.sha256.length === 64
              ? item.sha256.toLowerCase()
              : undefined,
          flashAddress: Number.isNaN(parsedAddr) ? 0 : parsedAddr,
          flashMethod: item.flash_method,
          flashCmd: item.flash_cmd,
          downloads,
        };
      }
    }
  } catch {
    return { tag, assets: map };
  }

  return { tag, assets: map };
}
