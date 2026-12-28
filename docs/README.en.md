# TinyBlood 安装文档与在线沙盒演练场

> 默认文档：**English**（[README.md](./README.md)）｜ 当前语言：**简体中文**

本目录包含 TinyBlood 的使用文档、虚拟硬件沙盒与 WebSerial 固件烧录工具。

## 1. 安装 TinyBlood

### 前置条件

仅需安装 Blood CLI（开始编写和测试无需手动安装 LLVM、Arduino IDE 或 PlatformIO）：

```bash
blood --help
```

### 在你的 Blood 项目中添加依赖

从 [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) 获取最新的 GitHub Actions 发布版本号（文档站点会自动同步最新 `@version`）：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

或直接克隆本仓库并在本地验证：

```bash
blood check
blood test
blood lint
```

## 2. 包用法代码参考

Blood 无需 `import` 语句，直接通过点路径调用 `tinyblood.*`。以下为可直接复制到项目中的核心示例：

### 会话初始化与逐行内存日志

```blood
namespace app.sensor_monitor

pub fn run_sensor() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new(
            "env-node",
            .Esp32C3,
            "/dev/cu.usbmodem101",
        )
        session.logger.set_threshold(75)

        let l1 = session.ingest_line(.Info, "sensor.blood", 18, 24576, 212992, "i2c bus ready")
        let l2 = session.ingest_line(.Warn, "sensor.blood", 34, 327680, 212992, "frame ring buffer allocated")
        let summary = session.logger.format_report()
        std.sys.Stdio.write_out("${l1}\n${l2}\n${summary}\n")?
    }
}
```

### 硬件工程师引脚表格与过压防护

```blood
namespace app.pin_telemetry

pub fn inspect_pins() fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let session = tinyblood.monitor.MonitorSession.new("motor-ctrl", .Esp32, "/dev/cu.usbserial-0")
        let _ = session.record_pin_telemetry(
            "GPIO2", "PIO0/SM0", 201, "PWM", 3280, 18, "DUTY 75%", 128,
            "motor.blood", 27, "pwm.write(GPIO2, 75)",
        )
        let alert = session.record_pin_telemetry(
            "GPIO5", "ADC1/CH5", 202, "ADC", 4950, 22, "SPIKE", 64,
            "power.blood", 88, "adc.read_raw(GPIO5)",
        )
        std.sys.Stdio.write_out("${session.hardware_table()}\n")?
        if alert is .Some(diag) {
            std.sys.Stdio.write_out("${diag}\n")?
        }
    }
}
```

### 烧录前 Flash / SRAM 容量溢出拦截

```blood
namespace app.budget_guard

pub fn guard_flash() fails { std.sys.IoError } {
    provide { std.sys.Host, tinyblood.monitor.SimUploader } {
        let session = tinyblood.monitor.MonitorSession.new("edge-vision", .Esp32, "/dev/cu.usbserial-0")
        session.stage_image(
            98304,
            20971520,
            "model_weights.blood",
            42,
            "const WEIGHTS: [u8; 20971520] = include_bin(\"net.bin\")",
        )
        let out = session.trigger_upload(.HotRestart)
        std.sys.Stdio.write_out("${out}\n")?
    }
}
```

### 实现自定义硬件烧录层（`service` / `layer`）

```blood
namespace app.custom_uploader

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
```

### 独立使用日志器、板卡规格与双语模块

```blood
namespace app.standalone

pub fn inspect_board_and_log() fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let board = tinyblood.monitor.BoardTarget.RaspberryPiPicoW
        let spec = board.spec()
        let logger = tinyblood.logger.FirmwareLogger.default()
        let src = tinyblood.logger.SourceLoc.new("pico-http", "net.blood", 52)
        let entry = logger.record(250, .Info, src, board.make_memory(48128, 393216), "socket connected")
        let zh_line = logger.format_entry(entry)
        logger.set_locale(tinyblood.i18n.toggle_locale(logger.locale))
        let en_line = logger.format_entry(entry)
        std.sys.Stdio.write_out("${spec.name} (${spec.arch})\n${zh_line}\n${en_line}\n")?
    }
}
```

## 3. 在线沙盒演练场与内置演示

文档站点下方内置了 **虚拟硬件沙盒演练场**，用户无需连接真实开发板即可在线编辑 Blood 代码并模拟运行：

- 切换目标开发板（`ESP8266` / `ESP32` / `ESP32-C3` / `Arduino Uno` / `Adafruit Feather M4`）
- 体验 **ESP8266 WiFi 扫描器**、**引脚过压告警（4.95V -> 3.30V）** 与 **20MB 固件写入 4MB Flash 溢出拦截**
- 直接触发 `r` 热重载、`R` 热重启、硬件工程师表视图与内存汇总

如需在本地终端运行完整交互演示：

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 4. 已内置开发板规格（来自 `monitor/board.blood`）

| BoardTarget | 开发板 | 架构 | SRAM | Flash | 逻辑电压 | 单脚上限 | 波特率 |
|---|---|---|---|---|---|---|---|
| `.ArduinoUno` | Arduino Uno | `avr` | 2 KB | 31.5 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoMega` | Arduino Mega 2560 | `avr` | 8 KB | 248 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoNano` | Arduino Nano | `avr` | 2 KB | 30 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoLeonardo` | Arduino Leonardo | `avr` | 2.5 KB | 28 KB | 5.00V | 40 mA | 115200 |
| `.ArduinoDue` | Arduino Due | `thumbv7m` | 96 KB | 512 KB | 3.30V | 15 mA | 115200 |
| `.ArduinoUnoR4` | Arduino Uno R4 | `thumbv7em` | 32 KB | 256 KB | 5.00V | 8 mA | 115200 |
| `.ArduinoMkrWifi1010` | Arduino MKR WiFi 1010 | `thumbv6m` | 32 KB | 256 KB | 3.30V | 7 mA | 115200 |
| `.Esp32` | ESP32 | `xtensa32` | 520 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp32C3` | ESP32-C3 | `riscv32` | 400 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp32S3` | ESP32-S3 | `xtensa32` | 512 KB | 8 MB | 3.30V | 40 mA | 115200 |
| `.Esp32C6` | ESP32-C6 | `riscv32` | 512 KB | 4 MB | 3.30V | 40 mA | 115200 |
| `.Esp8266` | ESP8266 | `xtensa32` | 80 KB | 4 MB | 3.30V | 12 mA | 115200 |
| `.RaspberryPiPico` | Raspberry Pi Pico | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA | 115200 |
| `.RaspberryPiPicoW` | Raspberry Pi Pico W | `thumbv6m` | 264 KB | 2 MB | 3.30V | 12 mA | 115200 |
| `.Stm32F103` | STM32F103 (Blue Pill) | `thumbv7m` | 20 KB | 64 KB | 3.30V | 20 mA | 115200 |
| `.Stm32F411` | STM32F411 (Black Pill) | `thumbv7em` | 128 KB | 512 KB | 3.30V | 20 mA | 115200 |
| `.AdafruitFeather` | Adafruit Feather M4 | `thumbv7em` | 192 KB | 512 KB | 3.30V | 20 mA | 115200 |
| `.AdafruitFeatherNrf52840` | Adafruit Feather nRF52840 | `thumbv7em` | 256 KB | 1 MB | 3.30V | 20 mA | 115200 |
| `.Teensy41` | Teensy 4.1 | `thumbv7em` | 1 MB | 8 MB | 3.30V | 4 mA | 115200 |
| `.Attiny85` | ATtiny85 | `avr` | 512 B | 8 KB | 5.00V | 40 mA | 115200 |
