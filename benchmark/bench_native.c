#define _POSIX_C_SOURCE 200809L

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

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
    const char *pin_label;
    const char *pio_channel;
    uint32_t pid;
    const char *mode;
    uint32_t voltage_mv;
    uint32_t max_voltage_mv;
    uint32_t current_ma;
    const char *signal_state;
    uint64_t sram_bytes;
    const char *source;
} PinRow;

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

static uint64_t now_ns(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000000ULL + (uint64_t)ts.tv_nsec;
}

static void emit_metric(const char *name, uint64_t iters, uint64_t elapsed_ns, uint64_t checksum) {
    printf("BENCH\t%s\t%llu\t%llu\t%llu\n",
           name,
           (unsigned long long)iters,
           (unsigned long long)elapsed_ns,
           (unsigned long long)checksum);
}

static void bench_board_spec_lookup(uint64_t iters) {
    uint64_t start = now_ns();
    uint64_t acc = 0;
    for (uint64_t i = 0; i < iters; i++) {
        const BoardSpec *b = &BOARDS[i % 20];
        uint64_t sram_used = b->sram_bytes / 2;
        uint64_t flash_used = b->flash_bytes / 4;
        uint64_t sram_pct = (sram_used * 100) / b->sram_bytes;
        uint64_t flash_pct = (flash_used * 100) / b->flash_bytes;
        acc += sram_pct + flash_pct + b->logic_voltage_mv;
    }
    emit_metric("board_spec_lookup", iters, now_ns() - start, acc);
}

static void bench_budget_guard_check(uint64_t iters) {
    const BoardSpec *b = &BOARDS[7];
    uint64_t start = now_ns();
    uint64_t acc = 0;
    for (uint64_t i = 0; i < iters; i++) {
        uint64_t flash_used = (i % 4 == 0) ? 20971520ULL : 524288ULL;
        if (flash_used > b->flash_bytes) {
            acc += flash_used - b->flash_bytes;
        } else if (65536ULL > b->sram_bytes) {
            acc += 65536ULL - b->sram_bytes;
        }
        uint32_t mv = (i % 5 == 0) ? 4950U : 3280U;
        if (mv > b->logic_voltage_mv) {
            acc += (uint64_t)(mv - b->logic_voltage_mv);
        }
    }
    emit_metric("budget_guard_check", iters, now_ns() - start, acc);
}

static void bench_logger_record_format(uint64_t iters) {
    const BoardSpec *b = &BOARDS[11];
    char line_buf[256];
    uint64_t prev_sram = 0;
    uint64_t prev_flash = 0;
    int has_prev = 0;
    uint64_t seq = 1;
    uint64_t start = now_ns();
    uint64_t acc = 0;

    for (uint64_t i = 0; i < iters; i++) {
        uint64_t used = 24576ULL + ((i % 64) * 512ULL);
        uint64_t flash = 327680ULL;
        int64_t ds = has_prev ? (int64_t)used - (int64_t)prev_sram : (int64_t)used;
        int64_t df = has_prev ? (int64_t)flash - (int64_t)prev_flash : (int64_t)flash;
        uint64_t sp = (used * 100) / b->sram_bytes;
        uint64_t fp = (flash * 100) / b->flash_bytes;
        int n = snprintf(
            line_buf,
            sizeof(line_buf),
            "[#%llu %llums][INFO][esp8266-scan wifi.blood:24][RAM %llu/%lluB (%llu%%) %+lldB | FLASH %llu/%lluB (%llu%%) %+lldB]%s ap beacon frame",
            (unsigned long long)seq++,
            (unsigned long long)(i * 4),
            (unsigned long long)used,
            (unsigned long long)b->sram_bytes,
            (unsigned long long)sp,
            (long long)ds,
            (unsigned long long)flash,
            (unsigned long long)b->flash_bytes,
            (unsigned long long)fp,
            (long long)df,
            sp >= 80 ? " [HIGH-MEM]" : ""
        );
        if (n > 0) {
            acc += (uint64_t)n;
        }
        prev_sram = used;
        prev_flash = flash;
        has_prev = 1;
        if (i % 256 == 255) {
            has_prev = 0;
        }
    }
    emit_metric("logger_record_format", iters, now_ns() - start, acc);
}

static void bench_hardware_table_render(uint64_t iters) {
    const PinRow rows[6] = {
        {"GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood:27"},
        {"GPIO4", "ADC1/CH4", 102, "ADC", 1650, 3300, 2, "RAW 2048", 64, "sensor.blood:14"},
        {"GPIO5", "ADC1/CH5", 103, "ADC", 4950, 3300, 22, "SPIKE", 64, "power.blood:88"},
        {"GPIO12", "SPI2_MOSI", 104, "SPI", 3300, 3300, 11, "8MHz TX", 256, "flash.blood:51"},
        {"GPIO21", "I2C0_SDA", 105, "I2C", 3290, 3300, 4, "400kHz", 96, "imu.blood:33"},
        {"TX0", "UART0_TX", 106, "UART", 3300, 3300, 6, "115200", 512, "serial.blood:19"},
    };
    char buf[2048];
    uint64_t start = now_ns();
    uint64_t acc = 0;

    for (uint64_t i = 0; i < iters; i++) {
        size_t pos = 0;
        int zh = (i % 2 == 0);
        pos += (size_t)snprintf(
            buf + pos,
            sizeof(buf) - pos,
            "=== %s [ESP32-C3 @ 3.30V] ===\n",
            zh ? "Hardware Table ZH" : "Hardware Live Telemetry Table View"
        );
        for (int r = 0; r < 6; r++) {
            const PinRow *p = &rows[r];
            pos += (size_t)snprintf(
                buf + pos,
                sizeof(buf) - pos,
                "| %-8s | %-11s | %-6u | %-8s | %u.%02uV    | %umA      | %-10s | %lluB    | %-18s | %s |\n",
                p->pin_label,
                p->pio_channel,
                p->pid,
                p->mode,
                p->voltage_mv / 1000,
                (p->voltage_mv % 1000) / 10,
                p->current_ma,
                p->signal_state,
                (unsigned long long)p->sram_bytes,
                p->source,
                p->voltage_mv > p->max_voltage_mv ? "OVER-V!" : "OK"
            );
        }
        acc += (uint64_t)pos;
    }
    emit_metric("hardware_table_render", iters, now_ns() - start, acc);
}

static void bench_session_event_pipeline(uint64_t iters) {
    const BoardSpec *b = &BOARDS[8];
    PinRow pin = {"GPIO2", "PIO0/SM0", 101, "PWM", 3280, 3300, 18, "DUTY 75%", 128, "motor.blood:27"};
    char buf[256];
    uint64_t revision = 1;
    uint64_t seq = 1;
    uint64_t peak_sram = 0;
    uint64_t prev_sram = 0;
    int has_prev = 0;
    uint64_t start = now_ns();
    uint64_t acc = 0;

    for (uint64_t i = 0; i < iters; i++) {
        pin.voltage_mv = 3100U + (uint32_t)(i % 200);
        uint64_t sram = 40960ULL + ((i % 32) * 64ULL);
        if (sram > peak_sram) {
            peak_sram = sram;
        }
        int64_t ds = has_prev ? (int64_t)sram - (int64_t)prev_sram : (int64_t)sram;
        int n = snprintf(
            buf,
            sizeof(buf),
            "[#%llu][INFO][bench-node motor.blood:27][RAM %llu/%lluB %+lldB] tick ok",
            (unsigned long long)seq++,
            (unsigned long long)sram,
            (unsigned long long)b->sram_bytes,
            (long long)ds
        );
        if (n > 0) {
            acc += (uint64_t)n;
        }
        prev_sram = sram;
        has_prev = 1;
        if (i % 64 == 63) {
            revision++;
            int rn = snprintf(buf, sizeof(buf), "Hot reload completed (#%llu, 85ms)", (unsigned long long)revision);
            if (rn > 0) {
                acc += (uint64_t)rn;
            }
        } else if (i % 64 == 31) {
            int mn = snprintf(buf, sizeof(buf), "Peak RAM: %llu/%lluB", (unsigned long long)peak_sram, (unsigned long long)b->sram_bytes);
            if (mn > 0) {
                acc += (uint64_t)mn;
            }
        }
        if (i % 256 == 255) {
            has_prev = 0;
            peak_sram = 0;
        }
    }
    emit_metric("session_event_pipeline", iters, now_ns() - start, acc);
}

int main(int argc, char **argv) {
    double scale = 1.0;
    if (argc > 1) {
        scale = strtod(argv[1], NULL);
        if (scale <= 0.0) {
            scale = 1.0;
        }
    }
    bench_board_spec_lookup((uint64_t)(200000.0 * scale));
    bench_budget_guard_check((uint64_t)(100000.0 * scale));
    bench_logger_record_format((uint64_t)(10000.0 * scale));
    bench_hardware_table_render((uint64_t)(2000.0 * scale));
    bench_session_event_pipeline((uint64_t)(3000.0 * scale));
    return 0;
}
