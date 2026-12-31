#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "esp_event.h"
#include "esp_system.h"
#include "esp_wifi.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "nvs_flash.h"
#include "tcpip_adapter.h"

#define TB_STR_INNER(x) #x
#define TB_STR(x) TB_STR_INNER(x)

#ifdef TINYBLOOD_DEMO_ID
#define TINYBLOOD_DEMO_ID_STR TB_STR(TINYBLOOD_DEMO_ID)
#elif !defined(TINYBLOOD_DEMO_ID_STR)
#define TINYBLOOD_DEMO_ID_STR "esp8266_wifi_scanner"
#endif

static const char *auth_str(wifi_auth_mode_t m) {
    switch (m) {
        case WIFI_AUTH_OPEN: return "OPEN";
        case WIFI_AUTH_WEP: return "WEP";
        case WIFI_AUTH_WPA_PSK: return "WPA";
        case WIFI_AUTH_WPA2_PSK: return "WPA2";
        case WIFI_AUTH_WPA_WPA2_PSK: return "WPA/WPA2";
        default: return "OTHER";
    }
}

static void scan_once(void) {
    wifi_scan_config_t cfg;
    memset(&cfg, 0, sizeof(cfg));
    cfg.show_hidden = true;
    if (esp_wifi_scan_start(&cfg, true) != ESP_OK) {
        printf("[WARN][%s] WiFi scan failed\n", TINYBLOOD_DEMO_ID_STR);
        return;
    }
    uint16_t count = 0;
    esp_wifi_scan_get_ap_num(&count);
    uint16_t n = (count > 10U) ? 10U : count;
    wifi_ap_record_t recs[10];
    if (n > 0U) {
        esp_wifi_scan_get_ap_records(&n, recs);
    }
    uint32_t free_heap = esp_get_free_heap_size();
    uint32_t used = (free_heap < 81920U) ? (81920U - free_heap) : 0U;
    uint32_t pct = (used * 100U) / 81920U;
    printf("[INFO][%s][SRAM: %uKB/80KB (%u%%)] aps=%u peak=%s(%ddBm)\n",
           TINYBLOOD_DEMO_ID_STR,
           (unsigned)(used / 1024U),
           (unsigned)pct,
           (unsigned)count,
           (n > 0U && recs[0].ssid[0]) ? (const char *)recs[0].ssid : "none",
           (n > 0U) ? (int)recs[0].rssi : -99);
    for (uint16_t i = 0; i < n; i++) {
        printf("  AP #%02u | CH%-2u | %4ddBm | %-9s | %s\n",
               (unsigned)(i + 1U),
               (unsigned)recs[i].primary,
               (int)recs[i].rssi,
               auth_str(recs[i].authmode),
               recs[i].ssid[0] ? (const char *)recs[i].ssid : "<hidden>");
    }
    fflush(stdout);
}

void app_main(void) {
    ESP_ERROR_CHECK(nvs_flash_init());
    tcpip_adapter_init();
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&cfg));
    ESP_ERROR_CHECK(esp_wifi_set_mode(WIFI_MODE_STA));
    ESP_ERROR_CHECK(esp_wifi_start());

    printf("TinyBlood Native ESP8266_RTOS_SDK Firmware | %s (ESP8266 80KB SRAM)\n", TINYBLOOD_DEMO_ID_STR);
    while (true) {
        scan_once();
        vTaskDelay(pdMS_TO_TICKS(6000));
    }
}
