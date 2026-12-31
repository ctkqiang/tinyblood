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
    source_file: str
    source_line: int


@dataclass
class LogEntry:
    seq: int
    timestamp_ms: int
    sram_used: int
    sram_total: int
    flash_used: int
    flash_total: int
    sram_delta: int
    flash_delta: int
    file: str
    line: int
    message: str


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


def next_rand(state: int) -> int:
    return ((state * 1103515245) + 12345) % 2147483648


def utf8_len(text: str) -> int:
    return len(text.encode("utf-8"))


def format_voltage_v(mv: int) -> str:
    return f"{mv // 1000}.{(mv % 1000) // 10:02d}V"


def format_size_human(n: int) -> str:
    mb = 1048576
    kb = 1024
    if n >= mb:
        return f"{n // mb}.{((n % mb) * 100) // mb:02d} MB"
    if n >= kb:
        return f"{n // kb}.{((n % kb) * 100) // kb:02d} KB"
    return f"{n} B"


def display_width(value: str) -> int:
    return sum(2 if ord(ch) >= 128 else 1 for ch in value)


def pad_right(value: str, width: int) -> str:
    missing = width - display_width(value)
    return value if missing <= 0 else value + (" " * missing)


def run_board_spec_lookup(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    for _ in range(iters):
        rng = next_rand(rng)
        b = BOARDS[rng % 20]
        rng = next_rand(rng)
        sram_used = (rng % b.sram_bytes) + 1
        rng = next_rand(rng)
        flash_used = (rng % b.flash_bytes) + 1
        sram_pct = (sram_used * 100) // b.sram_bytes
        flash_pct = (flash_used * 100) // b.flash_bytes
        sram_free = 0 if sram_used >= b.sram_bytes else b.sram_bytes - sram_used
        acc += sram_pct + flash_pct + sram_free + b.logic_voltage_mv + utf8_len(b.name)
    return acc


def run_budget_guard_check(iters: int, seed: int) -> int:
    b = BOARDS[7]
    rng = seed % 2147483648
    acc = 0
    for _ in range(iters):
        rng = next_rand(rng)
        mode = rng % 4
        sram_used = (b.sram_bytes + 4096 + (rng % 8192)) if mode == 1 else (32768 + (rng % 65536))
        flash_used = (b.flash_bytes + 1048576 + (rng % 4194304)) if mode == 0 else (262144 + (rng % 524288))
        if flash_used > b.flash_bytes:
            excess = flash_used - b.flash_bytes
            detail = f"{b.name} flash {format_size_human(flash_used)} > {format_size_human(b.flash_bytes)}"
            acc += excess + utf8_len(detail)
        elif sram_used > b.sram_bytes:
            excess = sram_used - b.sram_bytes
            detail = f"{b.name} sram {format_size_human(sram_used)} > {format_size_human(b.sram_bytes)}"
            acc += excess + utf8_len(detail)
        rng = next_rand(rng)
        mv = (3400 + (rng % 1800)) if (rng % 5 == 0) else (1200 + (rng % 2000))
        if mv > b.logic_voltage_mv:
            excess = mv - b.logic_voltage_mv
            detail = f"GPIO5 {format_voltage_v(mv)} > max {format_voltage_v(b.logic_voltage_mv)}"
            acc += excess + utf8_len(detail)
    return acc


def run_logger_record_format(iters: int, seed: int) -> int:
    b = BOARDS[11]
    entries: list[LogEntry] = []
    prev_sram = None
    prev_flash = None
    seq = 1
    rng = seed % 2147483648
    acc = 0
    for i in range(iters):
        rng = next_rand(rng)
        used = 24576 + (rng % 49152)
        flash = 327680
        ds = used if prev_sram is None else used - prev_sram
        df = flash if prev_flash is None else flash - prev_flash
        entry = LogEntry(seq, i * 4, used, b.sram_bytes, flash, b.flash_bytes, ds, df, "wifi.blood", 24, "ap beacon frame")
        entries.append(entry)
        seq += 1
        prev_sram = used
        prev_flash = flash
        sp = (used * 100) // b.sram_bytes
        fp = (flash * 100) // b.flash_bytes
        warn = " [高内存告警]" if sp >= 80 else ""
        line = (
            f"[#{entry.seq} {entry.timestamp_ms}ms][INFO][esp8266-scan {entry.file}:{entry.line}]"
            f"[内存 {used}/{b.sram_bytes}B ({sp}%) {ds:+d}B | "
            f"闪存 {flash}/{b.flash_bytes}B ({fp}%) {df:+d}B]{warn} {entry.message}"
        )
        acc += utf8_len(line)
        if i % 256 == 255:
            entries.clear()
            prev_sram = None
            prev_flash = None
    return acc


def run_hardware_table_render(iters: int, seed: int) -> int:
    rows = (
        PinRow("GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood", 27),
        PinRow("GPIO4", "ADC1/CH4", 102, "ADC", 1650, 3300, 2, "RAW 2048", 64, "sensor.blood", 14),
        PinRow("GPIO5", "ADC1/CH5", 103, "ADC", 4950, 3300, 22, "SPIKE", 64, "power.blood", 88),
        PinRow("GPIO12", "SPI2_MOSI", 104, "SPI", 3300, 3300, 11, "8MHz TX", 256, "flash.blood", 51),
        PinRow("GPIO21", "I2C0_SDA", 105, "I2C", 3290, 3300, 4, "400kHz", 96, "imu.blood", 33),
        PinRow("TX0", "UART0_TX", 106, "UART", 3300, 3300, 6, "115200", 512, "serial.blood", 19),
    )
    rng = seed % 2147483648
    acc = 0
    for _ in range(iters):
        rng = next_rand(rng)
        zh = rng % 2 == 0
        title = "硬件实时遥测表视图" if zh else "Hardware Live Telemetry Table View"
        parts = [
            f"=== {title} [ESP32-C3 @ 3.30V] ===\n",
            (
                f"| {pad_right('引脚' if zh else 'PIN', 8)} | "
                f"{pad_right('PIO/外设' if zh else 'PIO/PERIPH', 11)} | "
                f"{pad_right('PID', 6)} | "
                f"{pad_right('模式' if zh else 'MODE', 8)} | "
                f"{pad_right('电压' if zh else 'VOLTAGE', 8)} | "
                f"{pad_right('电流' if zh else 'CURRENT', 8)} | "
                f"{pad_right('信号' if zh else 'SIGNAL', 10)} | "
                f"{pad_right('内存' if zh else 'RAM', 8)} | "
                f"{pad_right('源码位置' if zh else 'SOURCE', 18)} | "
                f"{'状态' if zh else 'STATUS'} |\n"
            ),
            "|----------|-------------|--------|----------|----------|----------|------------|----------|--------------------|----------|\n",
        ]
        for r in rows:
            status = ("过压危险" if zh else "OVER-V!") if r.voltage_mv > r.max_voltage_mv else ("正常" if zh else "OK")
            src_s = f"{r.source_file}:{r.source_line}"
            parts.append(
                f"| {pad_right(r.pin_label, 8)} | {pad_right(r.pio_channel, 11)} | "
                f"{pad_right(str(r.pid), 6)} | {pad_right(r.mode, 8)} | "
                f"{pad_right(format_voltage_v(r.voltage_mv), 8)} | {pad_right(f'{r.current_ma}mA', 8)} | "
                f"{pad_right(r.signal_state, 10)} | {pad_right(f'{r.sram_bytes}B', 8)} | "
                f"{pad_right(src_s, 18)} | {status} |\n"
            )
        acc += utf8_len("".join(parts))
    return acc


def format_over_voltage_diag_zh(mv: int, max_mv: int) -> str:
    return (
        "!!! 硬件告警：引脚电压超过芯片耐压上限\n"
        "出错源码定位: bench-node -> motor.blood:27\n"
        "  27 | pwm.write(GPIO2, 75)\n"
        "     | ^^^^^^^^^^^^^^^^^^^^\n"
        f"实际占用 / 设备上限: {format_voltage_v(mv)} / {format_voltage_v(max_mv)} | 超出容量: +{format_voltage_v(mv - max_mv)}\n"
        "警告：引脚电压超过芯片逻辑耐压上限，可能永久损坏 MCU 引脚，请立即检查接线与电平转换"
    )


def run_session_event_pipeline(iters: int, seed: int) -> int:
    b = BOARDS[8]
    pin_rows: list[PinRow] = []
    entries: list[LogEntry] = []
    events: list[tuple[int, int, int]] = [(1, 1, b.default_baud)]
    revision = 1
    seq = 1
    prev_sram = None
    prev_flash = None
    rng = seed % 2147483648
    faults = 0
    reports = 0

    for i in range(iters):
        rng = next_rand(rng)
        mv = 4500 if (rng % 32 == 0) else (3100 + (rng % 200))
        row = PinRow("GPIO2", "PIO0/SM0", 101, "PWM", mv, b.logic_voltage_mv, 18, "DUTY 75%", 128, "motor.blood", 27)
        replaced = False
        for idx, existing in enumerate(pin_rows):
            if existing.pin_label == row.pin_label:
                pin_rows[idx] = row
                replaced = True
        if not replaced:
            pin_rows.append(row)
        events.append((3, 101, mv))
        if mv > b.logic_voltage_mv:
            events.append((4, 27, mv - b.logic_voltage_mv))
            faults += utf8_len(format_over_voltage_diag_zh(mv, b.logic_voltage_mv))

        rng = next_rand(rng)
        sram = 40960 + (rng % 16384)
        flash = 312400
        now_ms = time.perf_counter_ns() // 1_000_000
        ds = sram if prev_sram is None else sram - prev_sram
        df = flash if prev_flash is None else flash - prev_flash
        entry = LogEntry(seq, now_ms, sram, b.sram_bytes, flash, b.flash_bytes, ds, df, "motor.blood", 27, "tick ok")
        entries.append(entry)
        seq += 1
        prev_sram = sram
        prev_flash = flash
        events.append((2, entry.seq, sram))
        line = (
            f"[#{entry.seq} {now_ms}ms][INFO][bench-node motor.blood:27]"
            f"[内存 {sram}/{b.sram_bytes}B ({(sram * 100) // b.sram_bytes}%) {ds:+d}B | "
            f"闪存 {flash}/{b.flash_bytes}B ({(flash * 100) // b.flash_bytes}%) {df:+d}B] tick ok"
        )
        if not line:
            faults += 1

        if i % 64 == 63:
            next_rev = revision + 1
            events.append((6, next_rev, 0))
            r_sram = (b.sram_bytes // 8) + (next_rev * 16)
            r_flash = (b.flash_bytes // 10) + (next_rev * 64)
            revision = next_rev
            events.append((7, revision, 85))
            r_ms = time.perf_counter_ns() // 1_000_000
            r_ds = r_sram - prev_sram
            r_df = r_flash - prev_flash
            re = LogEntry(seq, r_ms, r_sram, b.sram_bytes, r_flash, b.flash_bytes, r_ds, r_df, "uploader.blood", 1, "reload")
            entries.append(re)
            seq += 1
            prev_sram = r_sram
            prev_flash = r_flash
            events.append((2, re.seq, r_sram))
            out = (
                "正在执行热重载，同步固件更新到设备...\n"
                f"[#{re.seq} {r_ms}ms][INFO][bench-node uploader.blood:1]"
                f"[内存 {r_sram}/{b.sram_bytes}B ({(r_sram * 100) // b.sram_bytes}%) {r_ds:+d}B | "
                f"闪存 {r_flash}/{b.flash_bytes}B ({(r_flash * 100) // b.flash_bytes}%) {r_df:+d}B] "
                f"热重载完成 (#{revision}, 85ms)"
            )
            if out:
                reports += 1
        elif i % 64 == 31:
            events.append((11, 0, 0))
            peak_sram = 0
            peak_flash = 0
            best_score = -1
            hot = None
            for e in entries:
                if e.sram_used > peak_sram:
                    peak_sram = e.sram_used
                if e.flash_used > peak_flash:
                    peak_flash = e.flash_used
                sc = e.sram_delta if e.sram_delta > 0 else 0
                if sc > best_score:
                    best_score = sc
                    hot = e
            hot_str = f"bench-node {hot.file}:{hot.line} ({hot.sram_delta:+d}B, {hot.sram_used}B)" if hot else "-"
            rep = (
                "=== 固件内存占用分析报告 ===\n"
                f"日志总行数: {len(entries)}\n"
                f"峰值内存: {peak_sram}/{b.sram_bytes}B ({(peak_sram * 100) // b.sram_bytes}%)\n"
                f"峰值闪存: {peak_flash}/{b.flash_bytes}B ({(peak_flash * 100) // b.flash_bytes}%)\n"
                f"最高内存消耗代码行: {hot_str}"
            )
            reports += utf8_len(rep)

        if i % 256 == 255:
            entries.clear()
            prev_sram = None
            prev_flash = None
            events.append((12, 0, 0))

    return (len(events) * 1000) + (revision * 100) + faults + reports


DISPLAY_PRESETS = (
    (320, 16, False, 96),
    (320, 16, False, 128),
    (240, 16, False, 80),
    (320, 16, False, 128),
    (160, 16, False, 64),
    (128, 64, True, 48),
)


def estimate_strip_bytes_py(preset: tuple[int, int, bool, int]) -> int:
    width, strip_lines, is_mono, _ = preset
    pixels = width * strip_lines
    return ((pixels + 7) // 8) if is_mono else (pixels * 2)


def estimate_ui_sram_bytes_py(preset: tuple[int, int, bool, int], node_count: int) -> int:
    return estimate_strip_bytes_py(preset) + (preset[3] * 40) + (node_count * 48) + 128


def sample_tween_py(start_val: int, end_val: int, start_ms: int, duration_ms: int, ease_out: bool, now_ms: int) -> int:
    if duration_ms == 0:
        return end_val
    if now_ms <= start_ms:
        return start_val
    elapsed = now_ms - start_ms
    if elapsed >= duration_ms:
        return end_val
    t_milli = (elapsed * 1000) // duration_ms
    if ease_out:
        inv = 1000 - t_milli
        progress = 1000 - ((inv * inv) // 1000)
    else:
        progress = t_milli
    delta = end_val - start_val
    step = (delta * progress) // 1000 if delta >= 0 else -(((-delta) * progress) // 1000)
    return start_val + step


def run_ui_theme_dimmer_tick(iters: int, seed: int) -> int:
    resolved_light = False
    last_activity_ms = 1000
    current_brightness = 90
    stage_code = 1
    rng = seed % 2147483648
    acc = 0

    for i in range(iters):
        rng = next_rand(rng)
        now_ms = 1000 + (i * 250)
        if rng % 16 == 0:
            last_activity_ms = now_ms
            current_brightness = 90
            stage_code = 1
        else:
            elapsed = (now_ms - last_activity_ms) if now_ms > last_activity_ms else 0
            if elapsed >= 60000:
                current_brightness = 0
                stage_code = 3
            elif elapsed >= 15000:
                dim_start = last_activity_ms + 15000
                sampled = 25 if now_ms >= dim_start + 600 else sample_tween_py(90, 25, dim_start, 600, True, now_ms)
                current_brightness = max(0, min(100, sampled))
                stage_code = 2
            else:
                current_brightness = 90
                stage_code = 1

        rng = next_rand(rng)
        if rng % 5 == 0:
            hour = rng % 24
            resolved_light = not (hour >= 19 or hour < 7)
        else:
            lux = rng % 260
            if resolved_light:
                if lux <= 95:
                    resolved_light = False
            else:
                if lux >= 145:
                    resolved_light = True
        primary_color = 0xC8A6 if resolved_light else 0xF229

        rng = next_rand(rng)
        ease_out = (rng % 2) != 0
        tw_val = sample_tween_py(0, 100, 1000, 500, ease_out, 1000 + (rng % 600))
        strip = estimate_strip_bytes_py(DISPLAY_PRESETS[i % 6])
        bright_code = 1 if resolved_light else 2
        acc += current_brightness + stage_code + bright_code + primary_color + tw_val + strip
    return acc


def run_ui_strip_budget_guard(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    for i in range(iters):
        rng = next_rand(rng)
        b = BOARDS[rng % 20]
        d = DISPLAY_PRESETS[i % 6]
        rng = next_rand(rng)
        nodes = 4 + (rng % 28)
        fw_sram = 256 + (rng % 49152)
        fw_flash = 4096 + (rng % 393216)
        ui_sram = estimate_ui_sram_bytes_py(d, nodes)
        total_sram = fw_sram + ui_sram
        acc += ui_sram
        if fw_flash > b.flash_bytes:
            excess = fw_flash - b.flash_bytes
            detail = f"{b.name} flash {format_size_human(fw_flash)} > {format_size_human(b.flash_bytes)}"
            acc += excess + utf8_len(detail)
        elif total_sram > b.sram_bytes:
            excess = total_sram - b.sram_bytes
            detail = f"{b.name} sram {format_size_human(total_sram)} > {format_size_human(b.sram_bytes)}"
            acc += excess + utf8_len(detail)
    return acc


def run_pin_electrical_guard_scan(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    for i in range(iters):
        rng = next_rand(rng)
        b = BOARDS[rng % 20]
        rng = next_rand(rng)
        mv = 2800 + (rng % 2600)
        if mv > b.logic_voltage_mv:
            excess = mv - b.logic_voltage_mv
            detail = f"GPIO5 {format_voltage_v(mv)} > max {format_voltage_v(b.logic_voltage_mv)}"
            acc += excess + utf8_len(detail)
        rng = next_rand(rng)
        ma = 4 + (rng % 52)
        if ma > b.max_current_ma:
            excess = ma - b.max_current_ma
            detail = f"GPIO5 {ma}mA > max {b.max_current_ma}mA"
            acc += excess + utf8_len(detail)
        pin_slot = i % 4
        pin_label = "GPIO34" if pin_slot == 0 else "GPIO39" if pin_slot == 1 else "GPIO18" if pin_slot == 2 else ""
        mode_slot = (i // 4) % 3
        mode = "OUTPUT" if mode_slot == 0 else "PWM" if mode_slot == 1 else "I2C"
        if not pin_label:
            detail = f"{b.name} empty pin label"
            acc += 1 + utf8_len(detail)
        elif b.name == "ESP32" and mode_slot in (0, 1) and pin_slot in (0, 1):
            detail = f"ESP32 {pin_label} is input-only and cannot drive {mode}"
            acc += 1 + utf8_len(detail)
        pio = "I2C0_SDA" if mode_slot == 2 else "LEDC_CH0"
        if mode_slot != 2:
            detail = f"GPIO18 I2C/I2C0_SDA -> {mode}/{pio}"
            acc += 1 + utf8_len(detail)
    return acc


def crc16_ccitt_py(data: bytes | bytearray) -> int:
    crc = 0xFFFF
    for b in data:
        crc ^= b << 8
        for _ in range(8):
            if crc & 0x8000:
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF
            else:
                crc = (crc << 1) & 0xFFFF
    return crc


def run_tbb1_crc16_verify(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    buf = bytearray(32)
    for _ in range(iters):
        for k in range(32):
            rng = next_rand(rng)
            buf[k] = rng % 256
        acc += crc16_ccitt_py(buf) + 32
    return acc


def run_slip_frame_codec(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    pkt = bytearray(24)
    for _ in range(iters):
        for k in range(24):
            rng = next_rand(rng)
            r = rng % 16
            if r == 0:
                pkt[k] = 192
            elif r == 1:
                pkt[k] = 219
            elif r == 2:
                pkt[k] = 220
            elif r == 3:
                pkt[k] = 221
            else:
                pkt[k] = rng % 256
        enc = bytearray([192])
        for b in pkt:
            if b == 192:
                enc.extend((219, 220))
            elif b == 219:
                enc.extend((219, 221))
            else:
                enc.append(b)
        enc.append(192)
        dec = bytearray()
        esc = False
        for b in enc[1:-1]:
            if esc:
                dec.append(192 if b == 220 else 219)
                esc = False
            elif b == 219:
                esc = True
            else:
                dec.append(b)
        acc += len(enc) + len(dec) + sum(dec)
    return acc


def put_u32_le_py(buf: bytearray, off: int, v: int) -> None:
    buf[off] = v & 0xFF
    buf[off + 1] = (v >> 8) & 0xFF
    buf[off + 2] = (v >> 16) & 0xFF
    buf[off + 3] = (v >> 24) & 0xFF


def run_uf2_block_pack(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    raw = bytearray(280)
    for i in range(iters):
        for k in range(280):
            rng = next_rand(rng)
            raw[k] = rng % 256
        base_addr = 268435456 + ((i % 16) * 4096)
        uf2 = bytearray(1024)
        for blk in range(2):
            off = blk * 512
            start = blk * 256
            end = min(start + 256, 280)
            put_u32_le_py(uf2, off + 0, 171066965)
            put_u32_le_py(uf2, off + 4, 2656915799)
            put_u32_le_py(uf2, off + 8, 8192)
            put_u32_le_py(uf2, off + 12, base_addr + start)
            put_u32_le_py(uf2, off + 16, 256)
            put_u32_le_py(uf2, off + 20, blk)
            put_u32_le_py(uf2, off + 24, 2)
            put_u32_le_py(uf2, off + 28, 3834380950)
            uf2[off + 32 : off + 32 + (end - start)] = raw[start:end]
            put_u32_le_py(uf2, off + 508, 179400496)
        acc += 1024 + uf2[0] + uf2[12] + uf2[20] + uf2[24] + uf2[32] + uf2[511] + uf2[544]
    return acc


def run_elf_section_sizing(iters: int, seed: int) -> int:
    rng = seed % 2147483648
    acc = 0
    elf = bytearray(172)
    elf[0], elf[1], elf[2], elf[3], elf[4], elf[5] = 127, 69, 76, 70, 1, 1
    elf[32], elf[46], elf[48] = 52, 40, 3
    elf[56], elf[60] = 1, 6
    elf[96], elf[100] = 1, 3
    elf[136], elf[140] = 8, 3
    for _ in range(iters):
        rng = next_rand(rng)
        put_u32_le_py(elf, 72, 1024 + (rng % 65536))
        rng = next_rand(rng)
        put_u32_le_py(elf, 112, 64 + (rng % 4096))
        rng = next_rand(rng)
        put_u32_le_py(elf, 152, 128 + (rng % 8192))
        flash_total = 0
        sram_total = 0
        shoff = elf[32] | (elf[33] << 8) | (elf[34] << 16) | (elf[35] << 24)
        shentsize = elf[46] | (elf[47] << 8)
        shnum = elf[48] | (elf[49] << 8)
        for idx in range(shnum):
            base = shoff + (idx * shentsize)
            sh_type = elf[base + 4] | (elf[base + 5] << 8) | (elf[base + 6] << 16) | (elf[base + 7] << 24)
            sh_flags = elf[base + 8] | (elf[base + 9] << 8) | (elf[base + 10] << 16) | (elf[base + 11] << 24)
            sh_size = elf[base + 20] | (elf[base + 21] << 8) | (elf[base + 22] << 16) | (elf[base + 23] << 24)
            is_alloc = ((sh_flags // 2) % 2) == 1
            is_write = (sh_flags % 2) == 1
            if is_alloc and sh_size > 0:
                if sh_type == 8:
                    sram_total += sh_size
                elif is_write:
                    flash_total += sh_size
                    sram_total += sh_size
                else:
                    flash_total += sh_size
        acc += flash_total + sram_total
    return acc


def measure_case(name: str, iters: int, seed: int, warmup: int, samples: int, fn) -> None:
    for _ in range(warmup):
        fn(iters, seed)
    for s in range(samples):
        start = time.perf_counter_ns()
        checksum = fn(iters, seed)
        elapsed = time.perf_counter_ns() - start
        print(f"SAMPLE\t{name}\t{s}\t{iters}\t{elapsed}\t{checksum}")


def main() -> None:
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1337
    warmup = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    samples = int(sys.argv[3]) if len(sys.argv) > 3 else 5
    divisor = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    if divisor <= 0:
        divisor = 1

    measure_case("board_spec_lookup", 200000 // divisor, seed, warmup, samples, run_board_spec_lookup)
    measure_case("budget_guard_check", 50000 // divisor, seed, warmup, samples, run_budget_guard_check)
    measure_case("logger_record_format", 10000 // divisor, seed, warmup, samples, run_logger_record_format)
    measure_case("hardware_table_render", 2000 // divisor, seed, warmup, samples, run_hardware_table_render)
    measure_case("session_event_pipeline", 3000 // divisor, seed, warmup, samples, run_session_event_pipeline)
    measure_case("ui_theme_dimmer_tick", 200000 // divisor, seed, warmup, samples, run_ui_theme_dimmer_tick)
    measure_case("ui_strip_budget_guard", 50000 // divisor, seed, warmup, samples, run_ui_strip_budget_guard)
    measure_case("pin_electrical_guard_scan", 50000 // divisor, seed, warmup, samples, run_pin_electrical_guard_scan)
    measure_case("tbb1_crc16_verify", 50000 // divisor, seed, warmup, samples, run_tbb1_crc16_verify)
    measure_case("slip_frame_codec", 30000 // divisor, seed, warmup, samples, run_slip_frame_codec)
    measure_case("uf2_block_pack", 10000 // divisor, seed, warmup, samples, run_uf2_block_pack)
    measure_case("elf_section_sizing", 30000 // divisor, seed, warmup, samples, run_elf_section_sizing)


if __name__ == "__main__":
    main()
