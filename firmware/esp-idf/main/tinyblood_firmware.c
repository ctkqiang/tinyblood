#include <fcntl.h>
#include <inttypes.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

#include "driver/gpio.h"
#include "driver/ledc.h"
#include "esp_chip_info.h"
#include "esp_err.h"
#include "esp_event.h"
#include "esp_flash.h"
#include "esp_heap_caps.h"
#include "esp_http_server.h"
#include "esp_netif.h"
#include "esp_system.h"
#include "esp_timer.h"
#include "esp_wifi.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "tinyblood_lcd.h"
#include "tinyblood_vm.h"

#ifndef TINYBLOOD_DEMO_ID_STR
#define TINYBLOOD_DEMO_ID_STR "m5stack_c1_wifi_analyzer_ui"
#endif

#ifndef TINYBLOOD_DEMO_MODE
#define TINYBLOOD_DEMO_MODE 1
#endif

#ifndef TINYBLOOD_BOARD_NAME_STR
#define TINYBLOOD_BOARD_NAME_STR "ESP32"
#endif

#ifndef TINYBLOOD_SOURCE_FILE_STR
#define TINYBLOOD_SOURCE_FILE_STR "demo/m5stack_c1_wifi_analyzer_ui.blood"
#endif

#ifndef TINYBLOOD_UI_SPEC_STR
#define TINYBLOOD_UI_SPEC_STR "none"
#endif

static bool g_locale_zh = true;
static uint32_t g_seq = 1;
static uint32_t g_http_hits = 0;
static uint32_t g_last_sram_used = 0;
static uint32_t g_flash_size_bytes = 4194304U;
static tb_vm_state_t g_vm;
static char g_rx_line[9000];
static size_t g_rx_len = 0;

static uint32_t total_internal_sram(void) {
    size_t total = heap_caps_get_total_size(MALLOC_CAP_INTERNAL);
    return (total > 0U) ? (uint32_t)total : 524288U;
}

static uint32_t used_internal_sram(void) {
    uint32_t total = total_internal_sram();
    uint32_t free_now = (uint32_t)esp_get_free_heap_size();
    return (free_now < total) ? (total - free_now) : 0U;
}

static void emit_telemetry_line(const char *level, uint32_t line_no, const char *msg) {
    uint32_t total = total_internal_sram();
    uint32_t used = used_internal_sram();
    uint32_t pct = (total > 0U) ? (uint32_t)(((uint64_t)used * 100ULL) / (uint64_t)total) : 0U;
    int32_t delta = (g_last_sram_used == 0U) ? 0 : (int32_t)used - (int32_t)g_last_sram_used;
    g_last_sram_used = used;
    uint32_t now_ms = (uint32_t)(esp_timer_get_time() / 1000LL);
    printf(
        "[#%" PRIu32 " %" PRIu32 "ms][%s][%s %s:%" PRIu32 "][SRAM: %" PRIu32 "KB/%" PRIu32 "KB (%" PRIu32 "%%) %+" PRId32 "B | Flash: %" PRIu32 "MB] %s\n",
        g_seq++,
        now_ms,
        level,
        TINYBLOOD_DEMO_ID_STR,
        TINYBLOOD_SOURCE_FILE_STR,
        line_no,
        used / 1024U,
        total / 1024U,
        pct,
        delta,
        g_flash_size_bytes / (1024U * 1024U),
        msg
    );
    fflush(stdout);
}

static void print_banner(void) {
    esp_chip_info_t info;
    esp_chip_info(&info);
    printf("\n====================================================================\n");
    if (g_locale_zh) {
        printf("TinyBlood 原生 ESP-IDF 固件监视器 | %s (%s)\n", TINYBLOOD_DEMO_ID_STR, TINYBLOOD_BOARD_NAME_STR);
        printf("芯片核心: %d 核 | 修订版本: v%d.%d | Flash: %" PRIu32 " MB | UI: %s\n",
               info.cores,
               info.revision / 100,
               info.revision % 100,
               g_flash_size_bytes / (1024U * 1024U),
               TINYBLOOD_UI_SPEC_STR);
        printf("快捷键: r=重新扫描/刷新  R=硬件重启  t=硬件表  m=内存报告  l=中/英  h=帮助\n");
    } else {
        printf("TinyBlood Native ESP-IDF Monitor | %s (%s)\n", TINYBLOOD_DEMO_ID_STR, TINYBLOOD_BOARD_NAME_STR);
        printf("CPU Cores: %d | Silicon Rev: v%d.%d | Flash: %" PRIu32 " MB | UI: %s\n",
               info.cores,
               info.revision / 100,
               info.revision % 100,
               g_flash_size_bytes / (1024U * 1024U),
               TINYBLOOD_UI_SPEC_STR);
        printf("Keys: r=rescan/reload  R=hard-restart  t=hw-table  m=memory  l=locale  h=help\n");
    }
    printf("====================================================================\n");
    fflush(stdout);
}

static void print_hardware_table(void) {
    uint32_t used = used_internal_sram();
    if (g_locale_zh) {
        printf("=== TinyBlood 硬件实时遥测表 [%s @ 3.30V] ===\n", TINYBLOOD_BOARD_NAME_STR);
        printf("| 引脚     | PIO/外设         | 模式     | 电压   | 状态 |\n");
    } else {
        printf("=== TinyBlood Hardware Telemetry Table [%s @ 3.30V] ===\n", TINYBLOOD_BOARD_NAME_STR);
        printf("| PIN      | PIO/PERIPH       | MODE     | VOLT   | STATUS |\n");
    }
    printf("|----------|------------------|----------|--------|--------|\n");
#if TINYBLOOD_DEMO_MODE == 1
    printf("| SPI_LCD  | DISPLAY_STRIP    | SPI_UI   | 3.30V  | OK     |\n");
    printf("| WIFI_RF  | 802.11_2.4GHZ    | STA_SCAN | 3.30V  | OK     |\n");
#elif TINYBLOOD_DEMO_MODE == 2
    printf("| LCD_BL   | DISPLAY_OFF      | HEADLESS | 0.00V  | OK     |\n");
    printf("| WIFI_AP  | HTTPD_PORT_80    | SOFTAP   | 3.30V  | OK     |\n");
#elif TINYBLOOD_DEMO_MODE == 3
    printf("| GPIO2    | LEDC_CH0_BUZZER  | PWM_TONE | 3.30V  | OK     |\n");
    printf("| SPI_LCD  | USSR_FLAG_STRIP  | SPI_UI   | 3.30V  | OK     |\n");
#elif TINYBLOOD_DEMO_MODE == 4
    printf("| GPIO7    | LEDC_CH0_MEME    | PWM_TONE | 3.30V  | OK     |\n");
    printf("| SPI_LCD  | RICKROLL_STRIP   | SPI_UI   | 3.30V  | OK     |\n");
#else
    printf("| GPIO_SYS | SYSTEM_TELEMETRY | ACTIVE   | 3.30V  | OK     |\n");
    printf("| UART0    | SERIAL_115200    | MONITOR  | 3.30V  | OK     |\n");
#endif
    printf("SRAM_USED=%" PRIu32 "B FREE_HEAP=%" PRIu32 "B MIN_FREE=%" PRIu32 "B HTTP_HITS=%" PRIu32 "\n",
           used,
           (uint32_t)esp_get_free_heap_size(),
           (uint32_t)esp_get_minimum_free_heap_size(),
           g_http_hits);
    fflush(stdout);
}

static void print_memory_report(void) {
    uint32_t total = total_internal_sram();
    uint32_t free_now = (uint32_t)esp_get_free_heap_size();
    uint32_t min_free = (uint32_t)esp_get_minimum_free_heap_size();
    uint32_t used = (free_now < total) ? (total - free_now) : 0U;
    uint32_t pct = (total > 0U) ? (uint32_t)(((uint64_t)used * 100ULL) / (uint64_t)total) : 0U;
    if (g_locale_zh) {
        printf("=== 固件实时内存报告 ===\n");
        printf("内部 SRAM 占用: %" PRIu32 " / %" PRIu32 " B (%" PRIu32 "%%) | 当前空闲: %" PRIu32 " B | 历史最低空闲: %" PRIu32 " B\n",
               used, total, pct, free_now, min_free);
    } else {
        printf("=== Live Firmware Memory Report ===\n");
        printf("Internal SRAM Used: %" PRIu32 " / %" PRIu32 " B (%" PRIu32 "%%) | Free: %" PRIu32 " B | Min Free: %" PRIu32 " B\n",
               used, total, pct, free_now, min_free);
    }
    fflush(stdout);
}

#if TINYBLOOD_DEMO_MODE == 1
static const char *auth_mode_str(wifi_auth_mode_t mode) {
    switch (mode) {
        case WIFI_AUTH_OPEN: return "OPEN";
        case WIFI_AUTH_WEP: return "WEP";
        case WIFI_AUTH_WPA_PSK: return "WPA";
        case WIFI_AUTH_WPA2_PSK: return "WPA2";
        case WIFI_AUTH_WPA_WPA2_PSK: return "WPA/WPA2";
        case WIFI_AUTH_WPA3_PSK: return "WPA3";
        case WIFI_AUTH_WPA2_WPA3_PSK: return "WPA2/WPA3";
        default: return "OTHER";
    }
}

static void init_wifi_scanner(void) {
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    esp_netif_create_default_wifi_sta();
    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));
    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA));
    ESP_ERROR_CHECK(esp_wifi_start());
}

static void run_wifi_scan_once(void) {
    wifi_scan_config_t scan_cfg;
    memset(&scan_cfg, 0, sizeof(scan_cfg));
    scan_cfg.show_hidden = true;
    esp_err_t err = esp_wifi_scan_start(&scan_cfg, true);
    if (err != ESP_OK) {
        emit_telemetry_line("WARN", 120, "WiFi scan busy or failed");
        return;
    }

    uint16_t ap_count = 0;
    esp_wifi_scan_get_ap_num(&ap_count);
    uint16_t max_rec = (ap_count > 12U) ? 12U : ap_count;
    wifi_ap_record_t records[12];
    if (max_rec > 0U) {
        ESP_ERROR_CHECK(esp_wifi_scan_get_ap_records(&max_rec, records));
    }

    char summary[224];
    if (max_rec > 0U) {
        const char *peak_ssid = (records[0].ssid[0] != '\0') ? (const char *)records[0].ssid : "<hidden>";
        snprintf(
            summary,
            sizeof(summary),
            "UI active spec=%s aps=%u peak=%s(%ddBm) ch=%u auth=%s",
            TINYBLOOD_UI_SPEC_STR,
            (unsigned)ap_count,
            peak_ssid,
            (int)records[0].rssi,
            (unsigned)records[0].primary,
            auth_mode_str(records[0].authmode)
        );
    } else {
        snprintf(summary, sizeof(summary), "UI active spec=%s aps=0", TINYBLOOD_UI_SPEC_STR);
    }
    emit_telemetry_line("INFO", 145, summary);

    tb_lcd_ap_t lcd_aps[12];
    for (uint16_t i = 0; i < max_rec; i++) {
        const char *ssid = (records[i].ssid[0] != '\0') ? (const char *)records[i].ssid : "<hidden>";
        snprintf(lcd_aps[i].ssid, sizeof(lcd_aps[i].ssid), "%s", ssid);
        lcd_aps[i].channel = records[i].primary;
        lcd_aps[i].rssi = records[i].rssi;
        lcd_aps[i].is_open = (records[i].authmode == WIFI_AUTH_OPEN);
        printf(
            "  AP #%02u | CH%-2u | %4ddBm | %-9s | %02X:%02X:%02X:%02X:%02X:%02X | %s\n",
            (unsigned)(i + 1U),
            (unsigned)records[i].primary,
            (int)records[i].rssi,
            auth_mode_str(records[i].authmode),
            records[i].bssid[0],
            records[i].bssid[1],
            records[i].bssid[2],
            records[i].bssid[3],
            records[i].bssid[4],
            records[i].bssid[5],
            ssid
        );
        if (records[i].authmode == WIFI_AUTH_OPEN) {
            char warn_buf[160];
            snprintf(
                warn_buf,
                sizeof(warn_buf),
                "alert=OPEN_AP ssid=%s ch=%u rssi=%ddBm",
                ssid,
                (unsigned)records[i].primary,
                (int)records[i].rssi
            );
            emit_telemetry_line("WARN", 172, warn_buf);
        }
    }
    tb_lcd_render_wifi_screen(
        TINYBLOOD_BOARD_NAME_STR,
        lcd_aps,
        (int)max_rec,
        (uint32_t)(esp_get_free_heap_size() / 1024U)
    );
    fflush(stdout);
}
#endif

#if TINYBLOOD_DEMO_MODE == 2
static esp_err_t http_root_handler(httpd_req_t *req) {
    g_http_hits++;
    char body[256];
    int n = snprintf(
        body,
        sizeof(body),
        "{\"firmware\":\"%s\",\"board\":\"%s\",\"mode\":\"headless_log_only\",\"ui\":\"disabled\",\"free_heap\":%" PRIu32 ",\"hits\":%" PRIu32 "}\n",
        TINYBLOOD_DEMO_ID_STR,
        TINYBLOOD_BOARD_NAME_STR,
        (uint32_t)esp_get_free_heap_size(),
        g_http_hits
    );
    httpd_resp_set_type(req, "application/json");
    httpd_resp_send(req, body, n);
    char log_buf[256];
    snprintf(
        log_buf,
        sizeof(log_buf),
        "HTTP GET %.96s -> 200 bytes=%dB mode=headless_log_only ui=disabled",
        req->uri,
        n
    );
    emit_telemetry_line("INFO", 210, log_buf);
    return ESP_OK;
}

static void init_headless_webserver(void) {
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    esp_netif_create_default_wifi_ap();
    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));

    wifi_config_t ap_cfg;
    memset(&ap_cfg, 0, sizeof(ap_cfg));
    const char *ssid = "TinyBlood-AP";
    memcpy(ap_cfg.ap.ssid, ssid, strlen(ssid));
    ap_cfg.ap.ssid_len = (uint8_t)strlen(ssid);
    ap_cfg.ap.channel = 6;
    ap_cfg.ap.max_connection = 4;
    ap_cfg.ap.authmode = WIFI_AUTH_OPEN;

    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_AP));
    ESP_ERROR_CHECK(esp_wifi_set_config(WIFI_IF_AP, &ap_cfg));
    ESP_ERROR_CHECK(esp_wifi_start());

    httpd_config_t server_cfg = HTTPD_DEFAULT_CONFIG();
    httpd_handle_t server = NULL;
    if (httpd_start(&server, &server_cfg) == ESP_OK) {
        const httpd_uri_t root_uri = { .uri = "/", .method = HTTP_GET, .handler = http_root_handler };
        const httpd_uri_t health_uri = { .uri = "/health", .method = HTTP_GET, .handler = http_root_handler };
        const httpd_uri_t tel_uri = { .uri = "/api/telemetry", .method = HTTP_GET, .handler = http_root_handler };
        const httpd_uri_t metrics_uri = { .uri = "/metrics", .method = HTTP_GET, .handler = http_root_handler };
        httpd_register_uri_handler(server, &root_uri);
        httpd_register_uri_handler(server, &health_uri);
        httpd_register_uri_handler(server, &tel_uri);
        httpd_register_uri_handler(server, &metrics_uri);
    }

    emit_telemetry_line(
        "INFO",
        245,
        "HTTP server listening http://192.168.4.1/ (SSID=TinyBlood-AP) mode=headless_log_only ui=disabled"
    );
}
#endif

#if TINYBLOOD_DEMO_MODE == 3 || TINYBLOOD_DEMO_MODE == 4
typedef struct {
    uint32_t hz;
    uint32_t ms;
    const char *label;
} tb_melody_step_t;

#if TINYBLOOD_UI_PANEL == 1
#define TB_BUZZER_GPIO 2
#else
#define TB_BUZZER_GPIO 7
#endif

static bool g_buzzer_ready = false;
static bool g_buzzer_muted = false;
static size_t g_melody_idx = 0;
static uint32_t g_meme_frame = 0;
static int64_t g_next_note_us = 0;

#if TINYBLOOD_DEMO_MODE == 3
static const tb_melody_step_t TB_MELODY[] = {
    {392U, 280U, "G4"}, {523U, 560U, "C5"}, {392U, 420U, "G4"}, {440U, 140U, "A4"},
    {494U, 560U, "B4"}, {330U, 280U, "E4"}, {330U, 280U, "E4"}, {440U, 560U, "A4"},
    {392U, 420U, "G4"}, {349U, 140U, "F4"}, {392U, 560U, "G4"}, {262U, 280U, "C4"},
    {262U, 280U, "C4"}, {294U, 560U, "D4"}, {294U, 280U, "D4"}, {330U, 280U, "E4"},
    {349U, 560U, "F4"}, {349U, 280U, "F4"}, {392U, 280U, "G4"}, {440U, 560U, "A4"},
    {494U, 280U, "B4"}, {523U, 280U, "C5"}, {587U, 720U, "D5"}, {0U, 420U, "REST"},
};
#else
static const tb_melody_step_t TB_MELODY[] = {
    {294U, 180U, "NEVER GONNA GIVE YOU UP"},
    {330U, 180U, "NEVER GONNA GIVE YOU UP"},
    {392U, 180U, "NEVER GONNA GIVE YOU UP"},
    {330U, 180U, "NEVER GONNA GIVE YOU UP"},
    {494U, 360U, "NEVER GONNA GIVE YOU UP"},
    {494U, 360U, "NEVER GONNA GIVE YOU UP"},
    {440U, 520U, "NEVER GONNA GIVE YOU UP"},
    {294U, 180U, "NEVER GONNA LET YOU DOWN"},
    {330U, 180U, "NEVER GONNA LET YOU DOWN"},
    {392U, 180U, "NEVER GONNA LET YOU DOWN"},
    {330U, 180U, "NEVER GONNA LET YOU DOWN"},
    {440U, 360U, "NEVER GONNA LET YOU DOWN"},
    {440U, 360U, "NEVER GONNA LET YOU DOWN"},
    {392U, 420U, "MUCH BLOOD VERY SRAM WOW"},
    {370U, 180U, "MUCH BLOOD VERY SRAM WOW"},
    {330U, 380U, "CERTIFIED RICKROLL 114BPM"},
    {0U, 360U, "NEVER GONNA RUN AROUND"},
};
#endif

static void tb_buzzer_init(void) {
    ledc_timer_config_t timer_cfg = {
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .duty_resolution = LEDC_TIMER_10_BIT,
        .timer_num = LEDC_TIMER_0,
        .freq_hz = 440,
        .clk_cfg = LEDC_AUTO_CLK,
    };
    if (ledc_timer_config(&timer_cfg) != ESP_OK) {
        return;
    }
    ledc_channel_config_t ch_cfg = {
        .gpio_num = TB_BUZZER_GPIO,
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .channel = LEDC_CHANNEL_0,
        .intr_type = LEDC_INTR_DISABLE,
        .timer_sel = LEDC_TIMER_0,
        .duty = 0,
        .hpoint = 0,
    };
    if (ledc_channel_config(&ch_cfg) == ESP_OK) {
        g_buzzer_ready = true;
    }
}

static void tb_buzzer_set_tone(uint32_t hz) {
    if (!g_buzzer_ready) return;
    if (g_buzzer_muted || hz < 100U) {
        ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, 0);
        ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0);
        return;
    }
    ledc_set_freq(LEDC_LOW_SPEED_MODE, LEDC_TIMER_0, hz);
    ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, 512);
    ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0);
}

static void tb_meme_step_tick(void) {
    int64_t now = esp_timer_get_time();
    if (now < g_next_note_us) {
        return;
    }
    const size_t count = sizeof(TB_MELODY) / sizeof(TB_MELODY[0]);
    const tb_melody_step_t step = TB_MELODY[g_melody_idx];
    uint32_t pct = (uint32_t)(((g_melody_idx + 1U) * 100U) / count);

    tb_buzzer_set_tone(0U);
    vTaskDelay(pdMS_TO_TICKS(20));
    tb_buzzer_set_tone(step.hz);

#if TINYBLOOD_DEMO_MODE == 3
    tb_lcd_render_ussr_flag(g_meme_frame, step.hz, step.label, pct);
    if ((g_melody_idx % 4U) == 0U) {
        char msg[160];
        snprintf(msg, sizeof(msg), "USSR Flag UI active note=%s hz=%u gpio=%d OUR_SRAM=100%%", step.label, (unsigned)step.hz, TB_BUZZER_GPIO);
        emit_telemetry_line("INFO", 248, msg);
    }
#else
    tb_lcd_render_rickroll_meme(g_meme_frame, step.hz, step.label, pct);
    if ((g_melody_idx % 4U) == 0U) {
        char msg[160];
        snprintf(msg, sizeof(msg), "Rickroll Meme UI active hz=%u lyric=%s", (unsigned)step.hz, step.label);
        emit_telemetry_line("INFO", 248, msg);
    }
#endif

    g_next_note_us = esp_timer_get_time() + ((int64_t)step.ms * 1000LL);
    g_melody_idx = (g_melody_idx + 1U) % count;
    g_meme_frame++;
}
#endif

static void vm_hal_gpio_mode(uint8_t pin, uint8_t mode) {
    int gpio_num = (int)pin;
    if (!GPIO_IS_VALID_GPIO(gpio_num)) {
        return;
    }
    gpio_config_t cfg;
    memset(&cfg, 0, sizeof(cfg));
    cfg.pin_bit_mask = (1ULL << pin);
    if (mode == 1U) {
        cfg.mode = GPIO_MODE_OUTPUT;
    } else {
        cfg.mode = GPIO_MODE_INPUT;
        cfg.pull_up_en = (mode == 2U) ? GPIO_PULLUP_ENABLE : GPIO_PULLUP_DISABLE;
    }
    gpio_config(&cfg);
}

static void vm_hal_gpio_write(uint8_t pin, uint8_t level) {
    int gpio_num = (int)pin;
    if (!GPIO_IS_VALID_OUTPUT_GPIO(gpio_num)) {
        return;
    }
    gpio_set_level((gpio_num_t)gpio_num, level ? 1 : 0);
}

static void vm_hal_pwm_write(uint8_t pin, uint8_t duty_pct) {
    int gpio_num = (int)pin;
    if (!GPIO_IS_VALID_OUTPUT_GPIO(gpio_num)) {
        return;
    }
    gpio_set_level((gpio_num_t)gpio_num, duty_pct >= 50U ? 1 : 0);
    char msg[96];
    snprintf(msg, sizeof(msg), "[TB-VM] PWM GPIO%u duty=%u%%", (unsigned)pin, (unsigned)duty_pct);
    emit_telemetry_line("INFO", 252, msg);
}

static void vm_hal_sleep_ms(uint16_t ms) {
    uint32_t delay_ms = (ms > 1000U) ? 1000U : (uint32_t)ms;
    vTaskDelay(pdMS_TO_TICKS(delay_ms));
}

static void vm_hal_log_text(const char *text, size_t len) {
    char buf[220];
    size_t copy_len = (len < sizeof(buf) - 10U) ? len : (sizeof(buf) - 10U);
    memcpy(buf, "[TB-VM] ", 8U);
    memcpy(buf + 8U, text, copy_len);
    buf[8U + copy_len] = '\0';
    emit_telemetry_line("INFO", 256, buf);
}

static void vm_hal_ui_clear(uint16_t rgb565) {
    (void)rgb565;
}

static void vm_hal_ui_text(uint16_t x, uint16_t y, uint16_t rgb565, const char *text, size_t len) {
    (void)rgb565;
    char buf[192];
    int prefix = snprintf(buf, sizeof(buf), "[TB-UI %u,%u] ", (unsigned)x, (unsigned)y);
    if (prefix < 0) prefix = 0;
    size_t avail = sizeof(buf) - 1U - (size_t)prefix;
    size_t copy_len = (len < avail) ? len : avail;
    memcpy(buf + prefix, text, copy_len);
    buf[prefix + (int)copy_len] = '\0';
    emit_telemetry_line("INFO", 258, buf);
}

static void vm_hal_wifi_scan(void) {
#if TINYBLOOD_DEMO_MODE == 1
    run_wifi_scan_once();
#else
    emit_telemetry_line("INFO", 259, "[TB-VM] wifi.scan requested");
#endif
}

static const tb_vm_hal_t g_vm_hal = {
    .gpio_mode = vm_hal_gpio_mode,
    .gpio_write = vm_hal_gpio_write,
    .pwm_write = vm_hal_pwm_write,
    .sleep_ms = vm_hal_sleep_ms,
    .log_text = vm_hal_log_text,
    .ui_clear = vm_hal_ui_clear,
    .ui_text = vm_hal_ui_text,
    .wifi_scan = vm_hal_wifi_scan,
};

static bool vm_save_to_nvs(const uint8_t *img, size_t len) {
    nvs_handle_t h = 0;
    if (nvs_open("tinyblood", NVS_READWRITE, &h) != ESP_OK) {
        return false;
    }
    esp_err_t e1 = nvs_set_blob(h, "vm_code", img, len);
    esp_err_t e2 = (e1 == ESP_OK) ? nvs_commit(h) : e1;
    nvs_close(h);
    return e2 == ESP_OK;
}

static void vm_load_from_nvs(void) {
    nvs_handle_t h = 0;
    if (nvs_open("tinyblood", NVS_READONLY, &h) != ESP_OK) {
        return;
    }
    uint8_t buf[TB_VM_MAX_IMAGE_BYTES];
    size_t len = sizeof(buf);
    if (nvs_get_blob(h, "vm_code", buf, &len) == ESP_OK && len >= 12U) {
        if (tb_vm_load(&g_vm, buf, len)) {
            char msg[128];
            snprintf(msg, sizeof(msg), "[TB-VM] booted persisted .blood program (%uB, %u ops)", (unsigned)len, (unsigned)g_vm.instruction_count);
            emit_telemetry_line("INFO", 262, msg);
        }
    }
    nvs_close(h);
}

static void handle_tbvm_line(const char *line) {
    if (strncmp(line, "@TBVM CLEAR", 11U) == 0) {
        nvs_handle_t h = 0;
        if (nvs_open("tinyblood", NVS_READWRITE, &h) == ESP_OK) {
            nvs_erase_key(h, "vm_code");
            nvs_commit(h);
            nvs_close(h);
        }
        memset(&g_vm, 0, sizeof(g_vm));
        printf("TB_VM_OK cleared=1\n");
        fflush(stdout);
        return;
    }
    uint8_t img[TB_VM_MAX_IMAGE_BYTES];
    size_t decoded = tb_vm_decode_hex_line(line, img, sizeof(img));
    if (decoded < 12U || !tb_vm_load(&g_vm, img, decoded)) {
        printf("TB_VM_ERR invalid_tbb1_or_crc\n");
        fflush(stdout);
        return;
    }
    bool saved = vm_save_to_nvs(img, decoded);
    printf("TB_VM_OK len=%u ops=%u crc=%u persisted=%d\n",
           (unsigned)decoded,
           (unsigned)g_vm.instruction_count,
           (unsigned)g_vm.crc16,
           saved ? 1 : 0);
    fflush(stdout);
}

static void handle_serial_command(int ch) {
    if (ch == 'r') {
        emit_telemetry_line("INFO", 260, "Hot Reload / refresh triggered from serial console");
#if TINYBLOOD_DEMO_MODE == 1
        run_wifi_scan_once();
#elif TINYBLOOD_DEMO_MODE == 3 || TINYBLOOD_DEMO_MODE == 4
        g_melody_idx = 0;
        g_next_note_us = 0;
        tb_meme_step_tick();
#else
        print_memory_report();
#endif
    } else if (ch == 'R') {
        emit_telemetry_line("WARN", 268, "Hot Restart requested -> calling esp_restart()");
        vTaskDelay(pdMS_TO_TICKS(150));
        esp_restart();
    } else if (ch == 't') {
        print_hardware_table();
    } else if (ch == 'm') {
#if TINYBLOOD_DEMO_MODE == 3 || TINYBLOOD_DEMO_MODE == 4
        g_buzzer_muted = !g_buzzer_muted;
        if (g_buzzer_muted) tb_buzzer_set_tone(0U);
#endif
        print_memory_report();
    } else if (ch == 'l') {
        g_locale_zh = !g_locale_zh;
        print_banner();
    } else if (ch == 'h') {
        print_banner();
    }
}

void app_main(void) {
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES || ret == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_ERROR_CHECK(nvs_flash_erase());
        ret = nvs_flash_init();
    }
    ESP_ERROR_CHECK(ret);

    uint32_t detected_flash = 0;
    if (esp_flash_get_size(NULL, &detected_flash) == ESP_OK && detected_flash > 0U) {
        g_flash_size_bytes = detected_flash;
    }

    int flags = fcntl(fileno(stdin), F_GETFL, 0);
    if (flags >= 0) {
        fcntl(fileno(stdin), F_SETFL, flags | O_NONBLOCK);
    }

    print_banner();
    print_hardware_table();
    tb_lcd_init();
    vm_load_from_nvs();

#if TINYBLOOD_DEMO_MODE == 1
    init_wifi_scanner();
    run_wifi_scan_once();
#elif TINYBLOOD_DEMO_MODE == 2
    init_headless_webserver();
#elif TINYBLOOD_DEMO_MODE == 3 || TINYBLOOD_DEMO_MODE == 4
    tb_buzzer_init();
    tb_meme_step_tick();
#else
    emit_telemetry_line("INFO", 308, "TinyBlood native ESP-IDF firmware booted and streaming live telemetry");
#endif

    uint32_t tick_counter = 0;
    while (true) {
        int ch;
        while ((ch = fgetc(stdin)) > 0) {
            if (ch == '\r') {
                continue;
            }
            if (ch == '\n') {
                g_rx_line[g_rx_len] = '\0';
                if (g_rx_len >= 5U && strncmp(g_rx_line, "@TBVM", 5U) == 0) {
                    handle_tbvm_line(g_rx_line);
                } else if (g_rx_len == 1U) {
                    handle_serial_command((unsigned char)g_rx_line[0]);
                }
                g_rx_len = 0;
            } else if (g_rx_len == 0U && ch != '@') {
                handle_serial_command(ch);
            } else if (g_rx_len + 1U < sizeof(g_rx_line)) {
                g_rx_line[g_rx_len++] = (char)ch;
            }
        }
        if (g_vm.loaded && !g_vm.halted) {
            tb_vm_step(&g_vm, &g_vm_hal);
        } else {
#if TINYBLOOD_DEMO_MODE == 3 || TINYBLOOD_DEMO_MODE == 4
            (void)tick_counter;
            tb_meme_step_tick();
            vTaskDelay(pdMS_TO_TICKS(25));
#else
            vTaskDelay(pdMS_TO_TICKS(100));
            tick_counter++;
            if (tick_counter >= 60U) {
                tick_counter = 0;
#if TINYBLOOD_DEMO_MODE == 1
                run_wifi_scan_once();
#elif TINYBLOOD_DEMO_MODE == 2
                emit_telemetry_line(
                    "INFO",
                    326,
                    "HTTP server heartbeat http://192.168.4.1/ (/health, /api/telemetry, /metrics) mode=headless_log_only ui=disabled"
                );
#else
                emit_telemetry_line("INFO", 332, "Telemetry heartbeat ok");
#endif
            }
#endif
        }
    }
}
