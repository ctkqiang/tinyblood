#ifdef _WIN32
#define _CRT_SECURE_NO_WARNINGS
#else
#define _POSIX_C_SOURCE 200809L
#endif

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#else
#include <time.h>
#endif

typedef struct {
    const char *name;
    const char *arch;
    uint64_t sram_bytes;
    uint64_t flash_bytes;
    uint32_t logic_voltage_mv;
    uint32_t max_current_ma;
    uint32_t default_baud;
} BoardSpec;

typedef struct {
    char pin_label[16];
    char pio_channel[24];
    uint32_t pid;
    char mode[12];
    uint32_t voltage_mv;
    uint32_t max_voltage_mv;
    uint32_t current_ma;
    char signal_state[16];
    uint64_t sram_bytes;
    char source_file[24];
    uint32_t source_line;
} PinRow;

typedef struct {
    uint64_t seq;
    uint64_t timestamp_ms;
    uint64_t sram_used;
    uint64_t sram_total;
    uint64_t flash_used;
    uint64_t flash_total;
    int64_t sram_delta;
    int64_t flash_delta;
    uint32_t line;
    char file[24];
    char message[32];
} LogEntry;

typedef struct {
    int kind;
    uint64_t seq_or_rev;
    uint64_t metric;
} MonitorEvent;

static const BoardSpec BOARDS[20] = {
    {"Arduino Uno", "avr", 2048, 32256, 5000, 40, 115200},
    {"Arduino Mega 2560", "avr", 8192, 253952, 5000, 40, 115200},
    {"Arduino Nano", "avr", 2048, 30720, 5000, 40, 115200},
    {"Arduino Leonardo", "avr", 2560, 28672, 5000, 40, 115200},
    {"Arduino Due", "thumbv7m", 98304, 524288, 3300, 15, 115200},
    {"Arduino Uno R4", "thumbv7em", 32768, 262144, 5000, 8, 115200},
    {"Arduino MKR WiFi 1010", "thumbv6m", 32768, 262144, 3300, 7, 115200},
    {"ESP32", "xtensa32", 532480, 4194304, 3300, 40, 115200},
    {"ESP32-C3", "riscv32", 409600, 4194304, 3300, 40, 115200},
    {"ESP32-S3", "xtensa32", 524288, 8388608, 3300, 40, 115200},
    {"ESP32-C6", "riscv32", 524288, 4194304, 3300, 40, 115200},
    {"ESP8266", "xtensa32", 81920, 4194304, 3300, 12, 115200},
    {"Raspberry Pi Pico", "thumbv6m", 270336, 2097152, 3300, 12, 115200},
    {"Raspberry Pi Pico W", "thumbv6m", 270336, 2097152, 3300, 12, 115200},
    {"STM32F103 (Blue Pill)", "thumbv7m", 20480, 65536, 3300, 20, 115200},
    {"STM32F411 (Black Pill)", "thumbv7em", 131072, 524288, 3300, 20, 115200},
    {"Adafruit Feather M4", "thumbv7em", 196608, 524288, 3300, 20, 115200},
    {"Adafruit Feather nRF52840", "thumbv7em", 262144, 1048576, 3300, 20, 115200},
    {"Teensy 4.1", "thumbv7em", 1048576, 8388608, 3300, 4, 115200},
    {"ATtiny85", "avr", 512, 8192, 5000, 40, 115200},
};

static volatile uint64_t BLACKHOLE = 0;

static uint64_t now_ns(void) {
#ifdef _WIN32
    static LARGE_INTEGER freq = {0};
    LARGE_INTEGER counter;
    if (freq.QuadPart == 0) {
        QueryPerformanceFrequency(&freq);
    }
    QueryPerformanceCounter(&counter);
    uint64_t ticks = (uint64_t)counter.QuadPart;
    uint64_t hz = (uint64_t)freq.QuadPart;
    return (ticks / hz) * 1000000000ULL + ((ticks % hz) * 1000000000ULL) / hz;
#else
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000000ULL + (uint64_t)ts.tv_nsec;
#endif
}

static uint64_t next_rand(uint64_t state) {
    return ((state * 1103515245ULL) + 12345ULL) % 2147483648ULL;
}

static size_t format_voltage_v(char *out, size_t cap, uint32_t mv) {
    uint32_t volts = mv / 1000U;
    uint32_t centi = (mv % 1000U) / 10U;
    return (size_t)snprintf(out, cap, "%u.%02uV", volts, centi);
}

static size_t format_size_human(char *out, size_t cap, uint64_t bytes) {
    const uint64_t mb = 1048576ULL;
    const uint64_t kb = 1024ULL;
    if (bytes >= mb) {
        uint64_t whole = bytes / mb;
        uint64_t frac = ((bytes % mb) * 100ULL) / mb;
        return (size_t)snprintf(out, cap, "%llu.%02llu MB", (unsigned long long)whole, (unsigned long long)frac);
    }
    if (bytes >= kb) {
        uint64_t whole = bytes / kb;
        uint64_t frac = ((bytes % kb) * 100ULL) / kb;
        return (size_t)snprintf(out, cap, "%llu.%02llu KB", (unsigned long long)whole, (unsigned long long)frac);
    }
    return (size_t)snprintf(out, cap, "%llu B", (unsigned long long)bytes);
}

static size_t utf8_display_width(const char *s) {
    size_t w = 0;
    const unsigned char *p = (const unsigned char *)s;
    while (*p != 0) {
        if (*p < 0x80) {
            w += 1;
            p += 1;
        } else if ((*p & 0xE0) == 0xC0) {
            w += 2;
            p += 2;
        } else if ((*p & 0xF0) == 0xE0) {
            w += 2;
            p += 3;
        } else {
            w += 2;
            p += 4;
        }
    }
    return w;
}

static size_t append_str(char *dst, size_t pos, const char *src) {
    size_t n = strlen(src);
    memcpy(dst + pos, src, n);
    return pos + n;
}

static size_t append_padded(char *dst, size_t pos, const char *src, size_t width) {
    pos = append_str(dst, pos, src);
    size_t w = utf8_display_width(src);
    while (w < width) {
        dst[pos++] = ' ';
        w++;
    }
    return pos;
}

static uint64_t run_board_spec_lookup(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        const BoardSpec *b = &BOARDS[rng % 20];
        rng = next_rand(rng);
        uint64_t sram_used = (rng % b->sram_bytes) + 1;
        rng = next_rand(rng);
        uint64_t flash_used = (rng % b->flash_bytes) + 1;
        uint64_t sram_pct = (sram_used * 100ULL) / b->sram_bytes;
        uint64_t flash_pct = (flash_used * 100ULL) / b->flash_bytes;
        uint64_t sram_free = (sram_used >= b->sram_bytes) ? 0ULL : (b->sram_bytes - sram_used);
        acc += sram_pct + flash_pct + sram_free + b->logic_voltage_mv + strlen(b->name);
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_budget_guard_check(uint64_t iters, uint64_t seed) {
    const BoardSpec *b = &BOARDS[7];
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    char used_buf[32];
    char lim_buf[32];
    char detail[128];

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        uint64_t mode = rng % 4;
        uint64_t sram_used = (mode == 1) ? (b->sram_bytes + 4096ULL + (rng % 8192ULL)) : (32768ULL + (rng % 65536ULL));
        uint64_t flash_used = (mode == 0) ? (b->flash_bytes + 1048576ULL + (rng % 4194304ULL)) : (262144ULL + (rng % 524288ULL));
        if (flash_used > b->flash_bytes) {
            uint64_t excess = flash_used - b->flash_bytes;
            format_size_human(used_buf, sizeof(used_buf), flash_used);
            format_size_human(lim_buf, sizeof(lim_buf), b->flash_bytes);
            int dlen = snprintf(detail, sizeof(detail), "%s flash %s > %s", b->name, used_buf, lim_buf);
            acc += excess + (uint64_t)dlen;
        } else if (sram_used > b->sram_bytes) {
            uint64_t excess = sram_used - b->sram_bytes;
            format_size_human(used_buf, sizeof(used_buf), sram_used);
            format_size_human(lim_buf, sizeof(lim_buf), b->sram_bytes);
            int dlen = snprintf(detail, sizeof(detail), "%s sram %s > %s", b->name, used_buf, lim_buf);
            acc += excess + (uint64_t)dlen;
        }
        rng = next_rand(rng);
        uint32_t mv = (rng % 5 == 0) ? (3400U + (uint32_t)(rng % 1800ULL)) : (1200U + (uint32_t)(rng % 2000ULL));
        if (mv > b->logic_voltage_mv) {
            uint64_t excess = (uint64_t)(mv - b->logic_voltage_mv);
            format_voltage_v(used_buf, sizeof(used_buf), mv);
            format_voltage_v(lim_buf, sizeof(lim_buf), b->logic_voltage_mv);
            int dlen = snprintf(detail, sizeof(detail), "GPIO5 %s > max %s", used_buf, lim_buf);
            acc += excess + (uint64_t)dlen;
        }
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_logger_record_format(uint64_t iters, uint64_t seed) {
    const BoardSpec *b = &BOARDS[11];
    LogEntry *entries = (LogEntry *)malloc(sizeof(LogEntry) * 260);
    size_t count = 0;
    uint64_t prev_sram = 0;
    uint64_t prev_flash = 0;
    int has_prev = 0;
    uint64_t seq = 1;
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    char line_buf[320];

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        uint64_t used = 24576ULL + (rng % 49152ULL);
        uint64_t flash = 327680ULL;
        int64_t ds = has_prev ? (int64_t)used - (int64_t)prev_sram : (int64_t)used;
        int64_t df = has_prev ? (int64_t)flash - (int64_t)prev_flash : (int64_t)flash;

        LogEntry *e = &entries[count++];
        e->seq = seq++;
        e->timestamp_ms = i * 4ULL;
        e->sram_used = used;
        e->sram_total = b->sram_bytes;
        e->flash_used = flash;
        e->flash_total = b->flash_bytes;
        e->sram_delta = ds;
        e->flash_delta = df;
        e->line = 24;
        strcpy(e->file, "wifi.blood");
        strcpy(e->message, "ap beacon frame");

        uint64_t sp = (e->sram_used * 100ULL) / e->sram_total;
        uint64_t fp = (e->flash_used * 100ULL) / e->flash_total;
        int n = snprintf(
            line_buf,
            sizeof(line_buf),
            "[#%llu %llums][INFO][esp8266-scan %s:%u][内存 %llu/%lluB (%llu%%) %+lldB | 闪存 %llu/%lluB (%llu%%) %+lldB]%s %s",
            (unsigned long long)e->seq,
            (unsigned long long)e->timestamp_ms,
            e->file,
            e->line,
            (unsigned long long)e->sram_used,
            (unsigned long long)e->sram_total,
            (unsigned long long)sp,
            (long long)e->sram_delta,
            (unsigned long long)e->flash_used,
            (unsigned long long)e->flash_total,
            (unsigned long long)fp,
            (long long)e->flash_delta,
            sp >= 80 ? " [高内存告警]" : "",
            e->message
        );
        acc += (uint64_t)n;
        prev_sram = used;
        prev_flash = flash;
        has_prev = 1;
        if (i % 256 == 255) {
            count = 0;
            has_prev = 0;
        }
    }
    free(entries);
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_hardware_table_render(uint64_t iters, uint64_t seed) {
    const PinRow rows[6] = {
        {"GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood", 27},
        {"GPIO4", "ADC1/CH4", 102, "ADC", 1650, 3300, 2, "RAW 2048", 64, "sensor.blood", 14},
        {"GPIO5", "ADC1/CH5", 103, "ADC", 4950, 3300, 22, "SPIKE", 64, "power.blood", 88},
        {"GPIO12", "SPI2_MOSI", 104, "SPI", 3300, 3300, 11, "8MHz TX", 256, "flash.blood", 51},
        {"GPIO21", "I2C0_SDA", 105, "I2C", 3290, 3300, 4, "400kHz", 96, "imu.blood", 33},
        {"TX0", "UART0_TX", 106, "UART", 3300, 3300, 6, "115200", 512, "serial.blood", 19},
    };
    char buf[4096];
    char pid_s[16], volt_s[16], curr_s[16], mem_s[24], src_s[40];
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        int zh = (rng % 2 == 0);
        size_t pos = 0;
        pos = append_str(buf, pos, "=== ");
        pos = append_str(buf, pos, zh ? "硬件实时遥测表视图" : "Hardware Live Telemetry Table View");
        pos = append_str(buf, pos, " [ESP32-C3 @ 3.30V] ===\n| ");
        pos = append_padded(buf, pos, zh ? "引脚" : "PIN", 8);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "PIO/外设" : "PIO/PERIPH", 11);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, "PID", 6);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "模式" : "MODE", 8);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "电压" : "VOLTAGE", 8);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "电流" : "CURRENT", 8);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "信号" : "SIGNAL", 10);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "内存" : "RAM", 8);
        pos = append_str(buf, pos, " | ");
        pos = append_padded(buf, pos, zh ? "源码位置" : "SOURCE", 18);
        pos = append_str(buf, pos, " | ");
        pos = append_str(buf, pos, zh ? "状态" : "STATUS");
        pos = append_str(buf, pos, " |\n|----------|-------------|--------|----------|----------|----------|------------|----------|--------------------|----------|\n");

        for (int r = 0; r < 6; r++) {
            const PinRow *p = &rows[r];
            snprintf(pid_s, sizeof(pid_s), "%u", p->pid);
            format_voltage_v(volt_s, sizeof(volt_s), p->voltage_mv);
            snprintf(curr_s, sizeof(curr_s), "%umA", p->current_ma);
            snprintf(mem_s, sizeof(mem_s), "%lluB", (unsigned long long)p->sram_bytes);
            snprintf(src_s, sizeof(src_s), "%s:%u", p->source_file, p->source_line);
            const char *status = (p->voltage_mv > p->max_voltage_mv)
                ? (zh ? "过压危险" : "OVER-V!")
                : (zh ? "正常" : "OK");
            pos = append_str(buf, pos, "| ");
            pos = append_padded(buf, pos, p->pin_label, 8);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, p->pio_channel, 11);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, pid_s, 6);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, p->mode, 8);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, volt_s, 8);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, curr_s, 8);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, p->signal_state, 10);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, mem_s, 8);
            pos = append_str(buf, pos, " | ");
            pos = append_padded(buf, pos, src_s, 18);
            pos = append_str(buf, pos, " | ");
            pos = append_str(buf, pos, status);
            pos = append_str(buf, pos, " |\n");
        }
        buf[pos] = '\0';
        acc += (uint64_t)pos;
    }
    BLACKHOLE = acc;
    return acc;
}

static size_t format_over_voltage_diag_zh(char *out, size_t cap, uint32_t mv, uint32_t max_mv) {
    char v_used[16], v_max[16], v_exc[16];
    format_voltage_v(v_used, sizeof(v_used), mv);
    format_voltage_v(v_max, sizeof(v_max), max_mv);
    format_voltage_v(v_exc, sizeof(v_exc), mv - max_mv);
    return (size_t)snprintf(
        out,
        cap,
        "!!! 硬件告警：引脚电压超过芯片耐压上限\n"
        "出错源码定位: bench-node -> motor.blood:27\n"
        "  27 | pwm.write(GPIO2, 75)\n"
        "     | ^^^^^^^^^^^^^^^^^^^^\n"
        "实际占用 / 设备上限: %s / %s | 超出容量: +%s\n"
        "警告：引脚电压超过芯片逻辑耐压上限，可能永久损坏 MCU 引脚，请立即检查接线与电平转换",
        v_used,
        v_max,
        v_exc
    );
}

static uint64_t run_session_event_pipeline(uint64_t iters, uint64_t seed) {
    const BoardSpec *b = &BOARDS[8];
    PinRow pin_rows[8];
    size_t pin_count = 0;
    LogEntry *entries = (LogEntry *)malloc(sizeof(LogEntry) * 320);
    size_t entry_count = 0;
    size_t event_cap = (size_t)(iters * 4 + 256);
    MonitorEvent *events = (MonitorEvent *)malloc(sizeof(MonitorEvent) * event_cap);
    size_t event_count = 0;

    events[event_count++] = (MonitorEvent){1, 1, b->default_baud};

    uint64_t revision = 1;
    uint64_t seq = 1;
    uint64_t prev_sram = 0;
    uint64_t prev_flash = 0;
    int has_prev = 0;
    uint64_t rng = seed % 2147483648ULL;
    uint64_t faults = 0;
    uint64_t reports = 0;
    char buf[512];

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        uint32_t mv = (rng % 32 == 0) ? 4500U : (3100U + (uint32_t)(rng % 200ULL));

        PinRow row = {"GPIO2", "PIO0/SM0", 101, "PWM", mv, b->logic_voltage_mv, 18, "DUTY 75%", 128, "motor.blood", 27};
        int replaced = 0;
        for (size_t p = 0; p < pin_count; p++) {
            if (strcmp(pin_rows[p].pin_label, row.pin_label) == 0) {
                pin_rows[p] = row;
                replaced = 1;
            }
        }
        if (!replaced) {
            pin_rows[pin_count++] = row;
        }
        events[event_count++] = (MonitorEvent){3, 101, mv};
        if (mv > b->logic_voltage_mv) {
            events[event_count++] = (MonitorEvent){4, 27, mv - b->logic_voltage_mv};
            faults += (uint64_t)format_over_voltage_diag_zh(buf, sizeof(buf), mv, b->logic_voltage_mv);
        }

        rng = next_rand(rng);
        uint64_t sram = 40960ULL + (rng % 16384ULL);
        uint64_t flash = 312400ULL;
        uint64_t now_ms = now_ns() / 1000000ULL;
        int64_t ds = has_prev ? (int64_t)sram - (int64_t)prev_sram : (int64_t)sram;
        int64_t df = has_prev ? (int64_t)flash - (int64_t)prev_flash : (int64_t)flash;
        LogEntry *e = &entries[entry_count++];
        e->seq = seq++;
        e->timestamp_ms = now_ms;
        e->sram_used = sram;
        e->sram_total = b->sram_bytes;
        e->flash_used = flash;
        e->flash_total = b->flash_bytes;
        e->sram_delta = ds;
        e->flash_delta = df;
        e->line = 27;
        strcpy(e->file, "motor.blood");
        strcpy(e->message, "tick ok");
        prev_sram = sram;
        prev_flash = flash;
        has_prev = 1;
        events[event_count++] = (MonitorEvent){2, e->seq, sram};
        int n = snprintf(
            buf,
            sizeof(buf),
            "[#%llu %llums][INFO][bench-node motor.blood:27][内存 %llu/%lluB (%llu%%) %+lldB | 闪存 %llu/%lluB (%llu%%) %+lldB] tick ok",
            (unsigned long long)e->seq,
            (unsigned long long)e->timestamp_ms,
            (unsigned long long)sram,
            (unsigned long long)b->sram_bytes,
            (unsigned long long)((sram * 100ULL) / b->sram_bytes),
            (long long)ds,
            (unsigned long long)flash,
            (unsigned long long)b->flash_bytes,
            (unsigned long long)((flash * 100ULL) / b->flash_bytes),
            (long long)df
        );
        if (n <= 0) {
            faults++;
        }

        if (i % 64 == 63) {
            uint64_t next_rev = revision + 1;
            events[event_count++] = (MonitorEvent){6, next_rev, 0};
            uint64_t r_sram = (b->sram_bytes / 8ULL) + (next_rev * 16ULL);
            uint64_t r_flash = (b->flash_bytes / 10ULL) + (next_rev * 64ULL);
            revision = next_rev;
            events[event_count++] = (MonitorEvent){7, revision, 85};
            uint64_t r_ms = now_ns() / 1000000ULL;
            int64_t r_ds = (int64_t)r_sram - (int64_t)prev_sram;
            int64_t r_df = (int64_t)r_flash - (int64_t)prev_flash;
            LogEntry *re = &entries[entry_count++];
            re->seq = seq++;
            re->timestamp_ms = r_ms;
            re->sram_used = r_sram;
            re->sram_total = b->sram_bytes;
            re->flash_used = r_flash;
            re->flash_total = b->flash_bytes;
            re->sram_delta = r_ds;
            re->flash_delta = r_df;
            re->line = 1;
            strcpy(re->file, "uploader.blood");
            strcpy(re->message, "reload");
            prev_sram = r_sram;
            prev_flash = r_flash;
            events[event_count++] = (MonitorEvent){2, re->seq, r_sram};
            int rn = snprintf(
                buf,
                sizeof(buf),
                "正在执行热重载，同步固件更新到设备...\n[#%llu %llums][INFO][bench-node uploader.blood:1][内存 %llu/%lluB (%llu%%) %+lldB | 闪存 %llu/%lluB (%llu%%) %+lldB] 热重载完成 (#%llu, 85ms)",
                (unsigned long long)re->seq,
                (unsigned long long)r_ms,
                (unsigned long long)r_sram,
                (unsigned long long)b->sram_bytes,
                (unsigned long long)((r_sram * 100ULL) / b->sram_bytes),
                (long long)r_ds,
                (unsigned long long)r_flash,
                (unsigned long long)b->flash_bytes,
                (unsigned long long)((r_flash * 100ULL) / b->flash_bytes),
                (long long)r_df,
                (unsigned long long)revision
            );
            if (rn > 0) {
                reports++;
            }
        } else if (i % 64 == 31) {
            events[event_count++] = (MonitorEvent){11, 0, 0};
            uint64_t peak_sram = 0;
            uint64_t peak_flash = 0;
            int64_t best_score = -1;
            const LogEntry *hot = NULL;
            for (size_t k = 0; k < entry_count; k++) {
                if (entries[k].sram_used > peak_sram) peak_sram = entries[k].sram_used;
                if (entries[k].flash_used > peak_flash) peak_flash = entries[k].flash_used;
                int64_t sc = entries[k].sram_delta > 0 ? entries[k].sram_delta : 0;
                if (sc > best_score) {
                    best_score = sc;
                    hot = &entries[k];
                }
            }
            char hot_buf[128];
            if (hot != NULL) {
                snprintf(
                    hot_buf,
                    sizeof(hot_buf),
                    "bench-node %s:%u (%+lldB, %lluB)",
                    hot->file,
                    hot->line,
                    (long long)hot->sram_delta,
                    (unsigned long long)hot->sram_used
                );
            } else {
                strcpy(hot_buf, "-");
            }
            int mn = snprintf(
                buf,
                sizeof(buf),
                "=== 固件内存占用分析报告 ===\n"
                "日志总行数: %zu\n"
                "峰值内存: %llu/%lluB (%llu%%)\n"
                "峰值闪存: %llu/%lluB (%llu%%)\n"
                "最高内存消耗代码行: %s",
                entry_count,
                (unsigned long long)peak_sram,
                (unsigned long long)b->sram_bytes,
                (unsigned long long)((peak_sram * 100ULL) / b->sram_bytes),
                (unsigned long long)peak_flash,
                (unsigned long long)b->flash_bytes,
                (unsigned long long)((peak_flash * 100ULL) / b->flash_bytes),
                hot_buf
            );
            reports += (uint64_t)mn;
        }

        if (i % 256 == 255) {
            entry_count = 0;
            has_prev = 0;
            events[event_count++] = (MonitorEvent){12, 0, 0};
        }
    }

    uint64_t checksum = ((uint64_t)event_count * 1000ULL) + (revision * 100ULL) + faults + reports;
    free(entries);
    free(events);
    BLACKHOLE = checksum;
    return checksum;
}

typedef struct {
    uint32_t width;
    uint32_t strip_lines;
    int is_mono;
    uint32_t max_draw_commands;
} DisplayPresetSpec;

static const DisplayPresetSpec DISPLAY_PRESETS[6] = {
    {320U, 16U, 0, 96U},
    {320U, 16U, 0, 128U},
    {240U, 16U, 0, 80U},
    {320U, 16U, 0, 128U},
    {160U, 16U, 0, 64U},
    {128U, 64U, 1, 48U},
};

static uint64_t estimate_strip_bytes_c(const DisplayPresetSpec *spec) {
    uint64_t pixels = (uint64_t)spec->width * (uint64_t)spec->strip_lines;
    if (spec->is_mono) {
        return (pixels + 7ULL) / 8ULL;
    }
    return pixels * 2ULL;
}

static uint64_t estimate_ui_sram_bytes_c(const DisplayPresetSpec *spec, uint32_t node_count) {
    uint64_t strip_bytes = estimate_strip_bytes_c(spec);
    uint64_t cmd_bytes = (uint64_t)spec->max_draw_commands * 40ULL;
    uint64_t node_bytes = (uint64_t)node_count * 48ULL;
    return strip_bytes + cmd_bytes + node_bytes + 128ULL;
}

static int64_t sample_tween_c(int64_t from, int64_t to, uint64_t start_ms, uint32_t duration_ms, int ease_out, uint64_t now_ms) {
    if (duration_ms == 0U) return to;
    if (now_ms <= start_ms) return from;
    uint64_t dur = (uint64_t)duration_ms;
    uint64_t elapsed = now_ms - start_ms;
    if (elapsed >= dur) return to;
    int64_t t_milli = (int64_t)((elapsed * 1000ULL) / dur);
    int64_t progress = t_milli;
    if (ease_out) {
        int64_t inv = 1000LL - t_milli;
        progress = 1000LL - ((inv * inv) / 1000LL);
    }
    int64_t delta = to - from;
    return from + ((delta * progress) / 1000LL);
}

static uint64_t run_ui_theme_dimmer_tick(uint64_t iters, uint64_t seed) {
    int resolved_light = 0;
    uint32_t primary_color = 0xF229U;
    uint64_t last_activity_ms = 1000ULL;
    uint32_t current_brightness = 90U;
    uint64_t stage_code = 1ULL;
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        uint64_t now_ms = 1000ULL + (i * 250ULL);
        if (rng % 16ULL == 0ULL) {
            last_activity_ms = now_ms;
            current_brightness = 90U;
            stage_code = 1ULL;
        } else {
            uint64_t elapsed = (now_ms > last_activity_ms) ? (now_ms - last_activity_ms) : 0ULL;
            if (elapsed >= 60000ULL) {
                current_brightness = 0U;
                stage_code = 3ULL;
            } else if (elapsed >= 15000ULL) {
                uint64_t dim_start = last_activity_ms + 15000ULL;
                int64_t sampled = (now_ms >= dim_start + 600ULL)
                    ? 25LL
                    : sample_tween_c(90LL, 25LL, dim_start, 600U, 1, now_ms);
                if (sampled < 0LL) sampled = 0LL;
                if (sampled > 100LL) sampled = 100LL;
                current_brightness = (uint32_t)sampled;
                stage_code = 2ULL;
            } else {
                current_brightness = 90U;
                stage_code = 1ULL;
            }
        }

        rng = next_rand(rng);
        if (rng % 5ULL == 0ULL) {
            uint32_t h = (uint32_t)(rng % 24ULL);
            int is_night = (h >= 19U || h < 7U);
            resolved_light = is_night ? 0 : 1;
        } else {
            uint32_t lux = (uint32_t)(rng % 260ULL);
            if (resolved_light) {
                if (lux <= 95U) resolved_light = 0;
            } else {
                if (lux >= 145U) resolved_light = 1;
            }
        }
        primary_color = resolved_light ? 0xC8A6U : 0xF229U;

        rng = next_rand(rng);
        int ease_out = (rng % 2ULL == 0ULL) ? 0 : 1;
        uint64_t tw_val = (uint64_t)sample_tween_c(0LL, 100LL, 1000ULL, 500U, ease_out, 1000ULL + (rng % 600ULL));
        uint64_t strip = estimate_strip_bytes_c(&DISPLAY_PRESETS[i % 6ULL]);
        uint64_t bright_code = resolved_light ? 1ULL : 2ULL;
        acc += (uint64_t)current_brightness + stage_code + bright_code + (uint64_t)primary_color + tw_val + strip;
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_ui_strip_budget_guard(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    char used_buf[32];
    char lim_buf[32];
    char detail[128];

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        const BoardSpec *b = &BOARDS[rng % 20ULL];
        const DisplayPresetSpec *d = &DISPLAY_PRESETS[i % 6ULL];
        rng = next_rand(rng);
        uint32_t nodes = 4U + (uint32_t)(rng % 28ULL);
        uint64_t fw_sram = 256ULL + (rng % 49152ULL);
        uint64_t fw_flash = 4096ULL + (rng % 393216ULL);
        uint64_t ui_sram = estimate_ui_sram_bytes_c(d, nodes);
        uint64_t total_sram = fw_sram + ui_sram;
        acc += ui_sram;
        if (fw_flash > b->flash_bytes) {
            uint64_t excess = fw_flash - b->flash_bytes;
            format_size_human(used_buf, sizeof(used_buf), fw_flash);
            format_size_human(lim_buf, sizeof(lim_buf), b->flash_bytes);
            int n = snprintf(detail, sizeof(detail), "%s flash %s > %s", b->name, used_buf, lim_buf);
            acc += excess + (uint64_t)n;
        } else if (total_sram > b->sram_bytes) {
            uint64_t excess = total_sram - b->sram_bytes;
            format_size_human(used_buf, sizeof(used_buf), total_sram);
            format_size_human(lim_buf, sizeof(lim_buf), b->sram_bytes);
            int n = snprintf(detail, sizeof(detail), "%s sram %s > %s", b->name, used_buf, lim_buf);
            acc += excess + (uint64_t)n;
        }
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_pin_electrical_guard_scan(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    char v1[16];
    char v2[16];
    char detail[128];

    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        const BoardSpec *b = &BOARDS[rng % 20ULL];
        rng = next_rand(rng);
        uint32_t mv = 2800U + (uint32_t)(rng % 2600ULL);
        if (mv > b->logic_voltage_mv) {
            uint64_t excess = (uint64_t)(mv - b->logic_voltage_mv);
            format_voltage_v(v1, sizeof(v1), mv);
            format_voltage_v(v2, sizeof(v2), b->logic_voltage_mv);
            int n = snprintf(detail, sizeof(detail), "GPIO5 %s > max %s", v1, v2);
            acc += excess + (uint64_t)n;
        }
        rng = next_rand(rng);
        uint32_t ma = 4U + (uint32_t)(rng % 52ULL);
        if (ma > b->max_current_ma) {
            uint64_t excess = (uint64_t)(ma - b->max_current_ma);
            int n = snprintf(detail, sizeof(detail), "GPIO5 %umA > max %umA", ma, b->max_current_ma);
            acc += excess + (uint64_t)n;
        }
        uint64_t pin_slot = i % 4ULL;
        const char *pin_label = (pin_slot == 0ULL) ? "GPIO34" : (pin_slot == 1ULL) ? "GPIO39" : (pin_slot == 2ULL) ? "GPIO18" : "";
        uint64_t mode_slot = (i / 4ULL) % 3ULL;
        const char *mode = (mode_slot == 0ULL) ? "OUTPUT" : (mode_slot == 1ULL) ? "PWM" : "I2C";
        if (pin_label[0] == '\0') {
            int n = snprintf(detail, sizeof(detail), "%s empty pin label", b->name);
            acc += 1ULL + (uint64_t)n;
        } else if (strcmp(b->name, "ESP32") == 0 && (mode_slot == 0ULL || mode_slot == 1ULL) && (pin_slot == 0ULL || pin_slot == 1ULL)) {
            int n = snprintf(detail, sizeof(detail), "ESP32 %s is input-only and cannot drive %s", pin_label, mode);
            acc += 1ULL + (uint64_t)n;
        }
        const char *pio = (mode_slot == 2ULL) ? "I2C0_SDA" : "LEDC_CH0";
        if (mode_slot != 2ULL) {
            int n = snprintf(detail, sizeof(detail), "GPIO18 I2C/I2C0_SDA -> %s/%s", mode, pio);
            acc += 1ULL + (uint64_t)n;
        }
    }
    BLACKHOLE = acc;
    return acc;
}

static uint16_t crc16_ccitt_c(const uint8_t *data, size_t len) {
    uint32_t crc = 0xFFFFU;
    for (size_t i = 0; i < len; i++) {
        crc ^= ((uint32_t)data[i] << 8U);
        for (int b = 0; b < 8; b++) {
            if ((crc & 0x8000U) != 0U) {
                crc = ((crc << 1U) ^ 0x1021U) & 0xFFFFU;
            } else {
                crc = (crc << 1U) & 0xFFFFU;
            }
        }
    }
    return (uint16_t)crc;
}

static uint64_t run_tbb1_crc16_verify(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    uint8_t buf[32];
    for (uint64_t i = 0; i < iters; i++) {
        for (size_t k = 0; k < 32; k++) {
            rng = next_rand(rng);
            buf[k] = (uint8_t)(rng % 256ULL);
        }
        acc += (uint64_t)crc16_ccitt_c(buf, 32) + 32ULL;
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t run_slip_frame_codec(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    uint8_t pkt[24];
    uint8_t enc[64];
    uint8_t dec[64];
    for (uint64_t i = 0; i < iters; i++) {
        for (size_t k = 0; k < 24; k++) {
            rng = next_rand(rng);
            uint64_t r = rng % 16ULL;
            if (r == 0ULL) pkt[k] = 192U;
            else if (r == 1ULL) pkt[k] = 219U;
            else if (r == 2ULL) pkt[k] = 220U;
            else if (r == 3ULL) pkt[k] = 221U;
            else pkt[k] = (uint8_t)(rng % 256ULL);
        }
        size_t elen = 0;
        enc[elen++] = 192U;
        for (size_t k = 0; k < 24; k++) {
            if (pkt[k] == 192U) {
                enc[elen++] = 219U;
                enc[elen++] = 220U;
            } else if (pkt[k] == 219U) {
                enc[elen++] = 219U;
                enc[elen++] = 221U;
            } else {
                enc[elen++] = pkt[k];
            }
        }
        enc[elen++] = 192U;
        size_t dlen = 0;
        int esc = 0;
        for (size_t k = 1; k + 1 < elen; k++) {
            uint8_t b = enc[k];
            if (esc) {
                dec[dlen++] = (b == 220U) ? 192U : 219U;
                esc = 0;
            } else if (b == 219U) {
                esc = 1;
            } else {
                dec[dlen++] = b;
            }
        }
        uint64_t sum = 0;
        for (size_t j = 0; j < dlen; j++) sum += dec[j];
        acc += (uint64_t)elen + (uint64_t)dlen + sum;
    }
    BLACKHOLE = acc;
    return acc;
}

static void put_u32_le_c(uint8_t *dst, uint32_t v) {
    dst[0] = (uint8_t)(v & 0xFFU);
    dst[1] = (uint8_t)((v >> 8U) & 0xFFU);
    dst[2] = (uint8_t)((v >> 16U) & 0xFFU);
    dst[3] = (uint8_t)((v >> 24U) & 0xFFU);
}

static uint64_t run_uf2_block_pack(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    uint8_t raw[280];
    uint8_t uf2[1024];
    for (uint64_t i = 0; i < iters; i++) {
        for (size_t k = 0; k < 280; k++) {
            rng = next_rand(rng);
            raw[k] = (uint8_t)(rng % 256ULL);
        }
        uint32_t base_addr = (uint32_t)(268435456ULL + ((i % 16ULL) * 4096ULL));
        memset(uf2, 0, sizeof(uf2));
        for (uint32_t blk = 0; blk < 2U; blk++) {
            uint8_t *p = uf2 + ((size_t)blk * 512U);
            size_t start = (size_t)blk * 256U;
            size_t chunk = (start + 256U <= 280U) ? 256U : (280U - start);
            put_u32_le_c(p + 0, 171066965U);
            put_u32_le_c(p + 4, 2656915799U);
            put_u32_le_c(p + 8, 8192U);
            put_u32_le_c(p + 12, base_addr + (uint32_t)start);
            put_u32_le_c(p + 16, 256U);
            put_u32_le_c(p + 20, blk);
            put_u32_le_c(p + 24, 2U);
            put_u32_le_c(p + 28, 3834380950U);
            memcpy(p + 32, raw + start, chunk);
            put_u32_le_c(p + 508, 179400496U);
        }
        acc += 1024ULL + uf2[0] + uf2[12] + uf2[20] + uf2[24] + uf2[32] + uf2[511] + uf2[544];
    }
    BLACKHOLE = acc;
    return acc;
}

static uint32_t read_u32_le_c(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8U) | ((uint32_t)p[2] << 16U) | ((uint32_t)p[3] << 24U);
}

static uint64_t run_elf_section_sizing(uint64_t iters, uint64_t seed) {
    uint64_t rng = seed % 2147483648ULL;
    uint64_t acc = 0;
    uint8_t elf[172];
    memset(elf, 0, sizeof(elf));
    elf[0] = 127; elf[1] = 69; elf[2] = 76; elf[3] = 70; elf[4] = 1; elf[5] = 1;
    elf[32] = 52; elf[46] = 40; elf[48] = 3;
    elf[56] = 1; elf[60] = 6;
    elf[96] = 1; elf[100] = 3;
    elf[136] = 8; elf[140] = 3;
    for (uint64_t i = 0; i < iters; i++) {
        rng = next_rand(rng);
        put_u32_le_c(elf + 72, (uint32_t)(1024ULL + (rng % 65536ULL)));
        rng = next_rand(rng);
        put_u32_le_c(elf + 112, (uint32_t)(64ULL + (rng % 4096ULL)));
        rng = next_rand(rng);
        put_u32_le_c(elf + 152, (uint32_t)(128ULL + (rng % 8192ULL)));
        uint64_t flash_total = 0;
        uint64_t sram_total = 0;
        uint32_t shoff = read_u32_le_c(elf + 32);
        uint32_t shentsize = (uint32_t)elf[46] | ((uint32_t)elf[47] << 8U);
        uint32_t shnum = (uint32_t)elf[48] | ((uint32_t)elf[49] << 8U);
        for (uint32_t idx = 0; idx < shnum; idx++) {
            uint32_t base = shoff + (idx * shentsize);
            uint32_t sh_type = read_u32_le_c(elf + base + 4);
            uint32_t sh_flags = read_u32_le_c(elf + base + 8);
            uint32_t sh_size = read_u32_le_c(elf + base + 20);
            int is_alloc = ((sh_flags / 2U) % 2U) == 1U;
            int is_write = (sh_flags % 2U) == 1U;
            if (is_alloc && sh_size > 0U) {
                if (sh_type == 8U) {
                    sram_total += sh_size;
                } else if (is_write) {
                    flash_total += sh_size;
                    sram_total += sh_size;
                } else {
                    flash_total += sh_size;
                }
            }
        }
        acc += flash_total + sram_total;
    }
    BLACKHOLE = acc;
    return acc;
}

static uint64_t dispatch_case(int kind, uint64_t iters, uint64_t seed) {
    if (kind == 0) return run_board_spec_lookup(iters, seed);
    if (kind == 1) return run_budget_guard_check(iters, seed);
    if (kind == 2) return run_logger_record_format(iters, seed);
    if (kind == 3) return run_hardware_table_render(iters, seed);
    if (kind == 4) return run_session_event_pipeline(iters, seed);
    if (kind == 5) return run_ui_theme_dimmer_tick(iters, seed);
    if (kind == 6) return run_ui_strip_budget_guard(iters, seed);
    if (kind == 7) return run_pin_electrical_guard_scan(iters, seed);
    if (kind == 8) return run_tbb1_crc16_verify(iters, seed);
    if (kind == 9) return run_slip_frame_codec(iters, seed);
    if (kind == 10) return run_uf2_block_pack(iters, seed);
    return run_elf_section_sizing(iters, seed);
}

static void measure_case(const char *name, uint64_t iters, uint64_t seed, uint64_t warmup, uint64_t samples, int kind) {
    for (uint64_t w = 0; w < warmup; w++) {
        BLACKHOLE ^= dispatch_case(kind, iters, seed);
    }
    for (uint64_t s = 0; s < samples; s++) {
        uint64_t start = now_ns();
        uint64_t checksum = dispatch_case(kind, iters, seed);
        uint64_t elapsed = now_ns() - start;
        printf("SAMPLE\t%s\t%llu\t%llu\t%llu\t%llu\n",
               name,
               (unsigned long long)s,
               (unsigned long long)iters,
               (unsigned long long)elapsed,
               (unsigned long long)checksum);
    }
}

int main(int argc, char **argv) {
    uint64_t seed = (argc > 1) ? strtoull(argv[1], NULL, 10) : 1337ULL;
    uint64_t warmup = (argc > 2) ? strtoull(argv[2], NULL, 10) : 1ULL;
    uint64_t samples = (argc > 3) ? strtoull(argv[3], NULL, 10) : 5ULL;
    uint64_t divisor = (argc > 4) ? strtoull(argv[4], NULL, 10) : 1ULL;
    if (divisor == 0) divisor = 1;

    measure_case("board_spec_lookup", 200000ULL / divisor, seed, warmup, samples, 0);
    measure_case("budget_guard_check", 50000ULL / divisor, seed, warmup, samples, 1);
    measure_case("logger_record_format", 10000ULL / divisor, seed, warmup, samples, 2);
    measure_case("hardware_table_render", 2000ULL / divisor, seed, warmup, samples, 3);
    measure_case("session_event_pipeline", 3000ULL / divisor, seed, warmup, samples, 4);
    measure_case("ui_theme_dimmer_tick", 200000ULL / divisor, seed, warmup, samples, 5);
    measure_case("ui_strip_budget_guard", 50000ULL / divisor, seed, warmup, samples, 6);
    measure_case("pin_electrical_guard_scan", 50000ULL / divisor, seed, warmup, samples, 7);
    measure_case("tbb1_crc16_verify", 50000ULL / divisor, seed, warmup, samples, 8);
    measure_case("slip_frame_codec", 30000ULL / divisor, seed, warmup, samples, 9);
    measure_case("uf2_block_pack", 10000ULL / divisor, seed, warmup, samples, 10);
    measure_case("elf_section_sizing", 30000ULL / divisor, seed, warmup, samples, 11);
    return 0;
}
