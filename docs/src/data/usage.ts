import type { Locale } from "@/data/content";

export interface UsageRecipe {
  id: string;
  badge: string;
  namespace: string;
  fileLabel: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  code: string;
  outputZh: string;
  outputEn: string;
}

export interface ApiSymbolRow {
  namespace: string;
  symbol: string;
  descZh: string;
  descEn: string;
}

export const USAGE_RECIPES: UsageRecipe[] = [
  {
    id: "session-logging",
    badge: "Session & Memory",
    namespace: "tinyblood.monitor · tinyblood.logger",
    fileLabel: "sensor_monitor.blood",
    titleZh: "会话初始化与逐行内存日志",
    titleEn: "Session Setup & Per-Line Memory Logging",
    summaryZh:
      "创建 MonitorSession 并指定目标开发板与串口，设置 SRAM 告警阈值，每条日志自动记录源码位置、SRAM/Flash 占比与相对上一行的字节增量。",
    summaryEn:
      "Create a MonitorSession bound to a BoardTarget and serial port, set a custom SRAM threshold, and emit logs with source file/line, SRAM/Flash percentage, and per-line byte deltas.",
    code: `namespace app.sensor_monitor

pub fn run_sensor() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "env-node",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )
        session.logger.set_threshold(75)

        let l1 = session.ingest_line(
            .Info,
            "sensor.blood",
            18,
            24576,
            212992,
            "i2c bus ready",
        )
        let l2 = session.ingest_line(
            .Warn,
            "sensor.blood",
            34,
            327680,
            212992,
            "frame ring buffer allocated",
        )
        let summary = session.logger.format_report()
        std.sys.Stdio.write_out("\${l1}\\n\${l2}\\n\${summary}\\n")?
    }
}`,
    outputZh: `[#1 1735394400010ms][INFO][env-node sensor.blood:18][内存 24576/409600B (6%) +24576B | 闪存 212992/4194304B (5%) +212992B] i2c bus ready
[#2 1735394400018ms][WARN][env-node sensor.blood:34][内存 327680/409600B (80%) +303104B | 闪存 212992/4194304B (5%) +0B] [高内存告警] frame ring buffer allocated
=== 固件内存汇总 ===
日志总行数: 2
峰值 SRAM: 327680/409600B (80%)
峰值 Flash: 212992/4194304B (5%)
最高内存消耗行: env-node sensor.blood:34 (+303104B, 327680B)`,
    outputEn: `[#1 1735394400010ms][INFO][env-node sensor.blood:18][RAM 24576/409600B (6%) +24576B | FLASH 212992/4194304B (5%) +212992B] i2c bus ready
[#2 1735394400018ms][WARN][env-node sensor.blood:34][RAM 327680/409600B (80%) +303104B | FLASH 212992/4194304B (5%) +0B] [HIGH-MEM] frame ring buffer allocated
=== Firmware Memory Summary ===
Total lines: 2
Peak SRAM: 327680/409600B (80%)
Peak Flash: 212992/4194304B (5%)
Heaviest line: env-node sensor.blood:34 (+303104B, 327680B)`,
  },
  {
    id: "pin-telemetry",
    badge: "Hardware Table",
    namespace: "tinyblood.monitor · tinyblood.logger",
    fileLabel: "pin_telemetry.blood",
    titleZh: "硬件工程师引脚表格与过压防护",
    titleEn: "Hardware Pin Table & Over-Voltage Guard",
    summaryZh:
      "使用 record_pin_telemetry 上报每个引脚的 PIO 外设、PID、模式、毫伏电压与毫安电流。一旦超过目标板逻辑耐压（如 3.30V ESP 引脚输入 4.95V），立即返回精确到源码行的诊断告警。",
    summaryEn:
      "Report pin PIO peripheral, PID, mode, millivolt level, and current via record_pin_telemetry. Any reading exceeding the board's logic voltage returns an immediate source-line diagnostic.",
    code: `namespace app.pin_telemetry

pub fn inspect_pins() fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let session = tinyblood.monitor.MonitorSession.new(
            "motor-ctrl",
            .Esp32,
            "/dev/cu.usbserial-0",
        )

        let _ = session.record_pin_telemetry(
            "GPIO2",
            "PIO0/SM0",
            201,
            "PWM",
            3280,
            18,
            "DUTY 75%",
            128,
            "motor.blood",
            27,
            "pwm.write(GPIO2, 75)",
        )

        let alert = session.record_pin_telemetry(
            "GPIO5",
            "ADC1/CH5",
            202,
            "ADC",
            4950,
            22,
            "SPIKE",
            64,
            "power.blood",
            88,
            "adc.read_raw(GPIO5)",
        )

        std.sys.Stdio.write_out("\${session.hardware_table()}\\n")?
        if alert is .Some(diag) {
            std.sys.Stdio.write_out("\${diag}\\n")?
        }
    }
}`,
    outputZh: `=== 硬件实时状态表 [ESP32 @ 3.30V] ===
| 引脚     | PIO/外设    | PID    | 模式     | 电压     | 电流     | 信号       | 内存     | 源码位置           | 状态
| GPIO2    | PIO0/SM0    | 201    | PWM      | 3.28V    | 18mA     | DUTY 75%   | 128B     | motor.blood:27     | 正常
| GPIO5    | ADC1/CH5    | 202    | ADC      | 4.95V    | 22mA     | SPIKE      | 64B      | power.blood:88     | 过压告警

!!! 硬件告警: 引脚电压超过开发板逻辑电平上限
错误位置: motor-ctrl -> power.blood:88
  88 | adc.read_raw(GPIO5)
     | ^^^^^^^^^^^^^^^^^^^
用量/上限: 4.95V / 3.30V | 超出: +1.65V`,
    outputEn: `=== Hardware Live Table [ESP32 @ 3.30V] ===
| PIN      | PIO/PERIPH  | PID    | MODE     | VOLTAGE  | CURRENT  | SIGNAL     | RAM      | SOURCE             | STATUS
| GPIO2    | PIO0/SM0    | 201    | PWM      | 3.28V    | 18mA     | DUTY 75%   | 128B     | motor.blood:27     | OK
| GPIO5    | ADC1/CH5    | 202    | ADC      | 4.95V    | 22mA     | SPIKE      | 64B      | power.blood:88     | OVER-VOLT

!!! Hardware Alert: Pin Voltage Exceeds Board Logic Limit
Location: motor-ctrl -> power.blood:88
  88 | adc.read_raw(GPIO5)
     | ^^^^^^^^^^^^^^^^^^^
Usage/Limit: 4.95V / 3.30V | Excess: +1.65V`,
  },
  {
    id: "overflow-guard",
    badge: "Pre-Flash Guard",
    namespace: "tinyblood.monitor · tinyblood.logger",
    fileLabel: "budget_guard.blood",
    titleZh: "烧录前 Flash / SRAM 容量溢出拦截",
    titleEn: "Pre-Flash Flash & SRAM Overflow Guard",
    summaryZh:
      "在触发热重载或热重启前先用 stage_image 声明待烧录固件体积。若 20 MB 镜像准备写入 4 MB 的 ESP32，trigger_upload 会在真正烧录前自动拦截并标出罪魁祸首代码行。",
    summaryEn:
      "Call stage_image before triggering an upload. If a 20 MB firmware targets a 4 MB ESP32, trigger_upload blocks the flash before touching hardware and prints a caret diagnostic pointing to the offending line.",
    code: `namespace app.budget_guard

pub fn guard_flash() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "edge-vision",
            .Esp32,
            "/dev/cu.usbserial-0",
        )

        session.stage_image(
            98304,
            20971520,
            "model_weights.blood",
            42,
            "const WEIGHTS: [u8; 20971520] = include_bin(\"net.bin\")",
        )

        let upload_output = session.trigger_upload(.HotRestart)
        std.sys.Stdio.write_out("\${upload_output}\\n")?
    }
}`,
    outputZh: `[烧录已拦截：固件超出设备硬件容量上限]
!!! 硬件危险: 固件体积超出设备 Flash 容量上限
错误位置: edge-vision -> model_weights.blood:42
  42 | const WEIGHTS: [u8; 20971520] = include_bin("net.bin")
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
用量/上限: 20.00 MB / 4.00 MB | 超出: +16.00 MB
设备将发生溢出或无法正常工作，已自动拦截本次烧录。`,
    outputEn: `[Flash blocked: firmware exceeds device hardware memory limit]
!!! Hardware Danger: Firmware Exceeds Device Flash Capacity
Location: edge-vision -> model_weights.blood:42
  42 | const WEIGHTS: [u8; 20971520] = include_bin("net.bin")
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Usage/Limit: 20.00 MB / 4.00 MB | Excess: +16.00 MB
Device will overflow or fail to boot; upload has been blocked automatically.`,
  },
  {
    id: "interactive-repl",
    badge: "Live Monitor",
    namespace: "tinyblood.monitor",
    fileLabel: "interactive_cli.blood",
    titleZh: "交互式串口监视器与事件溯源循环",
    titleEn: "Interactive Serial Monitor Loop & Event Sourcing",
    summaryZh:
      "通过 handle_input 响应 r 热重载、R 热重启、t 硬件表、m 内存报告、l 双语切换与 q 退出。每次操作都会追加为不可变 MonitorEvent，便于回放与调试。",
    summaryEn:
      "Route terminal input through handle_input for r hot reload, R hot restart, t hardware table, m memory summary, l locale toggle, and q quit. Every action appends to session.events.",
    code: `namespace app.interactive_cli

priv fn read_chunk() -> Option<str> needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {
    let buf = std.bytes.Bytes.new()
    let n = std.sys.Stdio.read_in(mut buf)?
    if n == 0 {
        .None
    } else {
        .Some(buf.to_str()?)
    }
}

pub fn main() fails { std.sys.IoError, std.Malformed } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "wifi-scanner",
            .Esp8266,
            "/dev/cu.usbserial-1410",
        )
        session.stage_image(30208, 327680, "wifi.blood", 12, "scan_start()")
        std.sys.Stdio.write_out("\${session.banner()}\\n")?

        while session.running {
            let prompt = tinyblood.i18n.text(session.locale(), .PromptLabel)
            std.sys.Stdio.write_out(prompt)?
            match read_chunk()? {
                .None => {
                    session.running = false
                },
                .Some(chunk) => {
                    for line in chunk.lines() {
                        let cmd = line.trim()
                        if !cmd.is_empty() && session.running {
                            let step = session.handle_input(cmd)
                            std.sys.Stdio.write_out("\${step.output}\\n")?
                            if step.should_exit {
                                session.running = false
                            }
                        }
                    }
                },
            }
        }
    }
}`,
    outputZh: `============================================================
TinyBlood 嵌入式串口监视器 [zh]
开发板: ESP8266 (xtensa32, 3.30V, 4.00 MB Flash) | 端口: /dev/cu.usbserial-1410 | 波特率: 115200 | 版本: #1
------------------------------------------------------------
  r  热重载（增量更新固件，保留串口日志上下文）
  R  热重启（重新烧录固件并重置运行状态）
  t  硬件工程师表格视图（电压 / PIO / PID / 信号）
  m  查看固件内存汇总（峰值 SRAM / 最耗内存代码行）
  l  切换语言（中文 / English）
============================================================`,
    outputEn: `============================================================
TinyBlood Embedded Serial Monitor [en]
Board: ESP8266 (xtensa32, 3.30V, 4.00 MB Flash) | Port: /dev/cu.usbserial-1410 | Baud: 115200 | Rev: #1
------------------------------------------------------------
  r  Hot reload (incremental firmware update, keep log context)
  R  Hot restart (re-upload firmware and reset runtime state)
  t  Hardware engineer table view (Voltage / PIO / PID / Signal)
  m  Show firmware memory summary (Peak SRAM / heaviest line)
  l  Toggle language (Chinese / English)
============================================================`,
  },
  {
    id: "custom-uploader",
    badge: "Custom Layer",
    namespace: "tinyblood.monitor.Uploader",
    fileLabel: "custom_uploader.blood",
    titleZh: "实现自定义硬件烧录层 (service / layer)",
    titleEn: "Implement a Custom Hardware Uploader Layer",
    summaryZh:
      "TinyBlood 使用 Blood 原生 service/layer 依赖注入架构。实现 tinyblood.monitor.Uploader 即可无缝接入自定义 esptool、avrdude、probe-rs 或厂商 C/C++ 工具链，无需改动上层固件逻辑。",
    summaryEn:
      "TinyBlood decouples transport via Blood's native service/layer DI. Implement tinyblood.monitor.Uploader to plug in esptool, avrdude, probe-rs, or a custom C/C++ sidecar without touching firmware logic.",
    code: `namespace app.custom_uploader

pub layer BenchUploader: tinyblood.monitor.Uploader {
    fn upload(
        _firmware: str,
        board: tinyblood.monitor.BoardTarget,
        port: str,
        mode: tinyblood.monitor.UploadMode,
        revision: u64,
    ) -> tinyblood.monitor.UploadReceipt fails { tinyblood.monitor.MonitorError } {
        if port.is_empty() {
            fail tinyblood.monitor.MonitorError.PortUnavailable { port: port.clone() }
        }
        let spec = board.spec()
        let preserved = match mode {
            .HotReload => true,
            .HotRestart => false,
        }
        tinyblood.monitor.UploadReceipt {
            mode,
            revision,
            duration_ms: 140,
            sram_used_bytes: spec.sram_bytes / 6,
            flash_used_bytes: spec.flash_bytes / 8,
            preserved_state: preserved,
        }
    }
}

pub fn flash_with_bench() fails { std.sys.IoError } {
    provide { std.sys.Host, BenchUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "bench-fw",
            .Stm32F411,
            "/dev/cu.usbmodem203",
        )
        let out = session.trigger_upload(.HotReload)
        std.sys.Stdio.write_out("\${out}\\n")?
    }
}`,
    outputZh: `正在执行热重载...
[#1 1735394400140ms][INFO][bench-fw uploader.blood:1][内存 21845/131072B (16%) +21845B | 闪存 65536/524288B (12%) +65536B] 热重载完成 (#2, 140ms)`,
    outputEn: `Hot reload in progress...
[#1 1735394400140ms][INFO][bench-fw uploader.blood:1][RAM 21845/131072B (16%) +21845B | FLASH 65536/524288B (12%) +65536B] Hot reload complete (#2, 140ms)`,
  },
  {
    id: "standalone-i18n",
    badge: "Logger & i18n",
    namespace: "tinyblood.logger · tinyblood.i18n",
    fileLabel: "standalone_logger.blood",
    titleZh: "独立使用日志器、板卡规格与双语模块",
    titleEn: "Standalone Logger, Board Specs & Bilingual i18n",
    summaryZh:
      "不需要完整串口会话时，可直接调用 BoardTarget.spec() 查询 20 款开发板参数，使用 FirmwareLogger 记录内存快照，或通过 tinyblood.i18n 在默认中文与英文之间自由切换。",
    summaryEn:
      "Use BoardTarget.spec(), MemorySnapshot, FirmwareLogger, and tinyblood.i18n directly whenever you need lightweight telemetry or bilingual formatting without a full MonitorSession.",
    code: `namespace app.standalone

pub fn inspect_board_and_log() fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let board = tinyblood.monitor.BoardTarget.RaspberryPiPicoW
        let spec = board.spec()

        let logger = tinyblood.logger.FirmwareLogger.default()
        let src = tinyblood.logger.SourceLoc.new("pico-http", "net.blood", 52)
        let snap = board.make_memory(48128, 393216)
        let entry = logger.record(250, .Info, src, snap, "socket connected")
        let zh_line = logger.format_entry(entry)

        logger.set_locale(tinyblood.i18n.toggle_locale(logger.locale))
        let en_line = logger.format_entry(entry)

        let title = tinyblood.i18n.text(.Zh, .HwTableTitle)
        std.sys.Stdio.write_out("\${spec.name} (\${spec.arch})\\n\${title}\\n\${zh_line}\\n\${en_line}\\n")?
    }
}`,
    outputZh: `Raspberry Pi Pico W (thumbv6m)
硬件实时状态表
[#1 250ms][INFO][pico-http net.blood:52][内存 48128/270336B (17%) +48128B | 闪存 393216/2097152B (18%) +393216B] socket connected
[#1 250ms][INFO][pico-http net.blood:52][RAM 48128/270336B (17%) +48128B | FLASH 393216/2097152B (18%) +393216B] socket connected`,
    outputEn: `Raspberry Pi Pico W (thumbv6m)
硬件实时状态表
[#1 250ms][INFO][pico-http net.blood:52][内存 48128/270336B (17%) +48128B | 闪存 393216/2097152B (18%) +393216B] socket connected
[#1 250ms][INFO][pico-http net.blood:52][RAM 48128/270336B (17%) +48128B | FLASH 393216/2097152B (18%) +393216B] socket connected`,
  },
  {
    id: "deterministic-testing",
    badge: "Unit Tests",
    namespace: "test/ · SimUploader · FailingUploader",
    fileLabel: "test/firmware_tests.blood",
    titleZh: "零硬件确定性单元测试（放在 test/ 目录）",
    titleEn: "Hardware-Free Deterministic Unit Tests (in test/)",
    summaryZh:
      "在 test/ 目录编写测试，利用内置 SimUploader 与 FailingUploader 模拟热更新成功、串口断开失败、Flash 溢出拦截与过压告警，随时用 blood test 秒级回归。",
    summaryEn:
      "Place unit tests inside test/ and inject SimUploader or FailingUploader to verify hot reload, port errors, overflow blocks, and over-voltage alerts deterministically with blood test.",
    code: `namespace app.firmware_tests

test "blocks 20MB firmware on 4MB ESP32 before upload" {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "camera-fw",
            .Esp32,
            "/dev/cu.usbserial-0",
        )
        session.stage_image(65536, 20971520, "blob.blood", 12, "embed_20mb()")
        let step = session.handle_input("R")

        assert !step.should_exit
        assert session.revision == 1
        assert step.output.contains("20.00 MB")
        assert step.output.contains("blob.blood:12")
    }
}

test "surfaces port error cleanly with FailingUploader" {
    provide { std.sys.Host, tinyblood.monitor.FailingUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "relay-fw",
            .ArduinoUno,
            "/dev/cu.missing",
        )
        let out = session.trigger_upload(.HotReload)
        assert out.contains("port unavailable")
        assert session.revision == 1
    }
}`,
    outputZh: `$ blood test
ok: 2 passed, 0 failed (0.04s)`,
    outputEn: `$ blood test
ok: 2 passed, 0 failed (0.04s)`,
  },
];

export const API_SYMBOLS: ApiSymbolRow[] = [
  {
    namespace: "tinyblood.monitor",
    symbol: "MonitorSession.new(firmware, board, port)",
    descZh: "创建绑定目标板规格与事件日志的串口监视会话",
    descEn: "Create an event-sourced monitor session bound to a BoardTarget and serial port",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "session.stage_image(sram, flash, file, line, source_code)",
    descZh: "声明待烧录固件的 SRAM/Flash 体积用于烧录前安全拦截",
    descEn: "Stage firmware SRAM/Flash footprint for pre-flash overflow validation",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "session.record_pin_telemetry(pin, pio, pid, mode, mv, ma, sig, ram, file, line, code)",
    descZh: "记录硬件引脚实时状态并在超压时返回源码行诊断",
    descEn: "Record live pin state and return a source-line diagnostic on over-voltage",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "session.ingest_line(level, file, line, sram, flash, msg)",
    descZh: "写入结构化固件日志并计算相对上一行的内存字节增量",
    descEn: "Emit a structured log line with per-line SRAM/Flash usage and byte delta",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "session.handle_input(raw) / session.trigger_upload(mode)",
    descZh: "处理交互快捷键（r/R/t/m/l/c/h/q）并触发热重载或热重启",
    descEn: "Dispatch interactive monitor keys (r/R/t/m/l/c/h/q) and hot reload/restart",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "BoardTarget.<Board>.spec() / .make_memory(sram, flash)",
    descZh: "读取内置 20 款开发板规格参数并构造 MemorySnapshot",
    descEn: "Inspect specs for all 20 built-in boards and construct MemorySnapshot values",
  },
  {
    namespace: "tinyblood.monitor",
    symbol: "service Uploader / service SerialPort / SimUploader / FailingUploader",
    descZh: "可扩展的硬件烧录与串口服务抽象，支持无缝替换真实或模拟层",
    descEn: "Swappable Uploader and SerialPort service interfaces with built-in test layers",
  },
  {
    namespace: "tinyblood.logger",
    symbol: "FirmwareLogger · MemoryReport · check_memory_budget · check_pin_voltage",
    descZh: "独立的逐行内存分析器、热点行报告、容量与电压诊断函数",
    descEn: "Standalone per-line memory profiler, hotspot reporting, and hardware diagnostics",
  },
  {
    namespace: "tinyblood.i18n",
    symbol: "Locale (.Zh / .En) · text(locale, key) · toggle_locale(locale)",
    descZh: "默认中文、辅助英文的双语消息字典与即时语言切换",
    descEn: "Chinese-default, English-secondary message catalog and live locale switcher",
  },
];

export const USAGE_COPY: Record<
  Locale,
  {
    outputLabel: string;
    apiTableTitle: string;
    apiTableDesc: string;
    colNamespace: string;
    colSymbol: string;
    colPurpose: string;
  }
> = {
  zh: {
    outputLabel: "示例输出",
    apiTableTitle: "核心 API 速查表",
    apiTableDesc:
      "Blood 无 import 语句，直接在任意文件中通过命名空间点路径调用以下公开接口：",
    colNamespace: "命名空间",
    colSymbol: "接口 / 类型",
    colPurpose: "用途说明",
  },
  en: {
    outputLabel: "Sample Output",
    apiTableTitle: "Core API Quick Reference",
    apiTableDesc:
      "Blood has no import statements—call any public symbol directly using its dotted namespace path:",
    colNamespace: "Namespace",
    colSymbol: "Symbol / Signature",
    colPurpose: "Purpose",
  },
};
