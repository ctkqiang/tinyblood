import sys
import time
from dataclasses import dataclass


@dataclass(frozen=True)
class BoardSpec:
    name: str
    arch: str
    sram_bytes: int
    flash_bytes: int
    logic_voltage_mv: int
    max_current_ma: int
    default_baud: int


@dataclass
class PinRow:
    pin_label: str
    pio_channel: str
    pid: int
    mode: str
    voltage_mv: int
    max_voltage_mv: int
    current_ma: int
    signal_state: str
    sram_bytes: int
    source: str


BOARDS = (
    BoardSpec("Arduino Uno", "avr", 2048, 32256, 5000, 40, 115200),
    BoardSpec("Arduino Mega 2560", "avr", 8192, 253952, 5000, 40, 115200),
    BoardSpec("Arduino Nano", "avr", 2048, 30720, 5000, 40, 115200),
    BoardSpec("Arduino Leonardo", "avr", 2560, 28672, 5000, 40, 115200),
    BoardSpec("Arduino Due", "thumbv7m", 98304, 524288, 3300, 15, 115200),
    BoardSpec("Arduino Uno R4", "thumbv7em", 32768, 262144, 5000, 8, 115200),
    BoardSpec("Arduino MKR WiFi 1010", "thumbv6m", 32768, 262144, 3300, 7, 115200),
    BoardSpec("ESP32", "xtensa32", 532480, 4194304, 3300, 40, 115200),
    BoardSpec("ESP32-C3", "riscv32", 409600, 4194304, 3300, 40, 115200),
    BoardSpec("ESP32-S3", "xtensa32", 524288, 8388608, 3300, 40, 115200),
    BoardSpec("ESP32-C6", "riscv32", 524288, 4194304, 3300, 40, 115200),
    BoardSpec("ESP8266", "xtensa32", 81920, 4194304, 3300, 12, 115200),
    BoardSpec("Raspberry Pi Pico", "thumbv6m", 270336, 2097152, 3300, 12, 115200),
    BoardSpec("Raspberry Pi Pico W", "thumbv6m", 270336, 2097152, 3300, 12, 115200),
    BoardSpec("STM32F103 (Blue Pill)", "thumbv7m", 20480, 65536, 3300, 20, 115200),
    BoardSpec("STM32F411 (Black Pill)", "thumbv7em", 131072, 524288, 3300, 20, 115200),
    BoardSpec("Adafruit Feather M4", "thumbv7em", 196608, 524288, 3300, 20, 115200),
    BoardSpec("Adafruit Feather nRF52840", "thumbv7em", 262144, 1048576, 3300, 20, 115200),
    BoardSpec("Teensy 4.1", "thumbv7em", 1048576, 8388608, 3300, 4, 115200),
    BoardSpec("ATtiny85", "avr", 512, 8192, 5000, 40, 115200),
)


def emit_metric(name: str, iters: int, elapsed_ns: int, checksum: int) -> None:
    print(f"BENCH\t{name}\t{iters}\t{elapsed_ns}\t{checksum}")


def format_voltage_v(mv: int) -> str:
    volts = mv // 1000
    centi = (mv % 1000) // 10
    return f"{volts}.{centi:02d}V"


def display_width(value: str) -> int:
    return sum(2 if ord(ch) >= 128 else 1 for ch in value)


def pad_right(value: str, width: int) -> str:
    missing = width - display_width(value)
    return value if missing <= 0 else value + (" " * missing)


def bench_board_spec_lookup(iters: int) -> None:
    start = time.perf_counter_ns()
    acc = 0
    for i in range(iters):
        b = BOARDS[i % 20]
        sram_used = b.sram_bytes // 2
        flash_used = b.flash_bytes // 4
        acc += (sram_used * 100) // b.sram_bytes
        acc += (flash_used * 100) // b.flash_bytes
        acc += b.logic_voltage_mv
    emit_metric("board_spec_lookup", iters, time.perf_counter_ns() - start, acc)


def bench_budget_guard_check(iters: int) -> None:
    b = BOARDS[7]
    start = time.perf_counter_ns()
    acc = 0
    for i in range(iters):
        flash_used = 20971520 if (i % 4 == 0) else 524288
        if flash_used > b.flash_bytes:
            acc += flash_used - b.flash_bytes
        elif 65536 > b.sram_bytes:
            acc += 65536 - b.sram_bytes
        mv = 4950 if (i % 5 == 0) else 3280
        if mv > b.logic_voltage_mv:
            acc += mv - b.logic_voltage_mv
    emit_metric("budget_guard_check", iters, time.perf_counter_ns() - start, acc)


def bench_logger_record_format(iters: int) -> None:
    b = BOARDS[11]
    prev_sram = None
    prev_flash = None
    seq = 1
    start = time.perf_counter_ns()
    acc = 0
    for i in range(iters):
        used = 24576 + ((i % 64) * 512)
        flash = 327680
        ds = used if prev_sram is None else used - prev_sram
        df = flash if prev_flash is None else flash - prev_flash
        sp = (used * 100) // b.sram_bytes
        fp = (flash * 100) // b.flash_bytes
        warn = " [HIGH-MEM]" if sp >= 80 else ""
        line = (
            f"[#{seq} {i * 4}ms][INFO][esp8266-scan wifi.blood:24]"
            f"[RAM {used}/{b.sram_bytes}B ({sp}%) {ds:+d}B | "
            f"FLASH {flash}/{b.flash_bytes}B ({fp}%) {df:+d}B]{warn} ap beacon frame"
        )
        acc += len(line)
        seq += 1
        prev_sram = used
        prev_flash = flash
        if i % 256 == 255:
            prev_sram = None
            prev_flash = None
    emit_metric("logger_record_format", iters, time.perf_counter_ns() - start, acc)


def bench_hardware_table_render(iters: int) -> None:
    rows = (
        PinRow("GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood:27"),
        PinRow("GPIO4", "ADC1/CH4", 102, "ADC", 1650, 3300, 2, "RAW 2048", 64, "sensor.blood:14"),
        PinRow("GPIO5", "ADC1/CH5", 103, "ADC", 4950, 3300, 22, "SPIKE", 64, "power.blood:88"),
        PinRow("GPIO12", "SPI2_MOSI", 104, "SPI", 3300, 3300, 11, "8MHz TX", 256, "flash.blood:51"),
        PinRow("GPIO21", "I2C0_SDA", 105, "I2C", 3290, 3300, 4, "400kHz", 96, "imu.blood:33"),
        PinRow("TX0", "UART0_TX", 106, "UART", 3300, 3300, 6, "115200", 512, "serial.blood:19"),
    )
    start = time.perf_counter_ns()
    acc = 0
    for i in range(iters):
        zh = i % 2 == 0
        title = "硬件实时遥测表视图" if zh else "Hardware Live Telemetry Table View"
        parts = [f"=== {title} [ESP32-C3 @ 3.30V] ===\n"]
        for r in rows:
            status = ("过压危险" if zh else "OVER-V!") if r.voltage_mv > r.max_voltage_mv else ("正常" if zh else "OK")
            parts.append(
                f"| {pad_right(r.pin_label, 8)} | {pad_right(r.pio_channel, 11)} | "
                f"{pad_right(str(r.pid), 6)} | {pad_right(r.mode, 8)} | "
                f"{pad_right(format_voltage_v(r.voltage_mv), 8)} | {pad_right(f'{r.current_ma}mA', 8)} | "
                f"{pad_right(r.signal_state, 10)} | {pad_right(f'{r.sram_bytes}B', 8)} | "
                f"{pad_right(r.source, 18)} | {status} |\n"
            )
        acc += len("".join(parts))
    emit_metric("hardware_table_render", iters, time.perf_counter_ns() - start, acc)


def bench_session_event_pipeline(iters: int) -> None:
    b = BOARDS[8]
    pin = PinRow("GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood:27")
    revision = 1
    seq = 1
    peak_sram = 0
    prev_sram = None
    start = time.perf_counter_ns()
    acc = 0
    for i in range(iters):
        pin.voltage_mv = 3100 + (i % 200)
        sram = 40960 + ((i % 32) * 64)
        if sram > peak_sram:
            peak_sram = sram
        ds = sram if prev_sram is None else sram - prev_sram
        line = f"[#{seq}][INFO][bench-node motor.blood:27][RAM {sram}/{b.sram_bytes}B {ds:+d}B] tick ok"
        acc += len(line)
        seq += 1
        prev_sram = sram
        if i % 64 == 63:
            revision += 1
            acc += len(f"Hot reload completed (#{revision}, 85ms)")
        elif i % 64 == 31:
            acc += len(f"Peak RAM: {peak_sram}/{b.sram_bytes}B")
        if i % 256 == 255:
            prev_sram = None
            peak_sram = 0
    emit_metric("session_event_pipeline", iters, time.perf_counter_ns() - start, acc)


def main() -> None:
    scale = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    if scale <= 0:
        scale = 1.0
    bench_board_spec_lookup(max(1, int(200000 * scale)))
    bench_budget_guard_check(max(1, int(100000 * scale)))
    bench_logger_record_format(max(1, int(10000 * scale)))
    bench_hardware_table_render(max(1, int(2000 * scale)))
    bench_session_event_pipeline(max(1, int(3000 * scale)))


if __name__ == "__main__":
    main()
