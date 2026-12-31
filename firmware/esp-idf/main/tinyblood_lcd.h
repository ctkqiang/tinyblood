#ifndef TINYBLOOD_LCD_H
#define TINYBLOOD_LCD_H

#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "driver/gpio.h"
#include "driver/i2c_master.h"
#include "driver/spi_master.h"
#include "esp_lcd_panel_io.h"
#include "esp_lcd_panel_ops.h"
#include "esp_lcd_panel_vendor.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

#ifndef TINYBLOOD_UI_PANEL
#define TINYBLOOD_UI_PANEL 0
#endif

typedef struct {
    char ssid[33];
    uint8_t channel;
    int8_t rssi;
    bool is_open;
} tb_lcd_ap_t;

static inline uint16_t tb_swap16(uint16_t c) {
    return (uint16_t)((c >> 8) | (c << 8));
}

static const uint8_t TB_FONT5X7[][5] = {
    {0x00, 0x00, 0x00, 0x00, 0x00},
    {0x00, 0x00, 0x5F, 0x00, 0x00},
    {0x00, 0x07, 0x00, 0x07, 0x00},
    {0x14, 0x7F, 0x14, 0x7F, 0x14},
    {0x24, 0x2A, 0x7F, 0x2A, 0x12},
    {0x23, 0x13, 0x08, 0x64, 0x62},
    {0x36, 0x49, 0x55, 0x22, 0x50},
    {0x00, 0x05, 0x03, 0x00, 0x00},
    {0x00, 0x1C, 0x22, 0x41, 0x00},
    {0x00, 0x41, 0x22, 0x1C, 0x00},
    {0x14, 0x08, 0x3E, 0x08, 0x14},
    {0x08, 0x08, 0x3E, 0x08, 0x08},
    {0x00, 0x50, 0x30, 0x00, 0x00},
    {0x08, 0x08, 0x08, 0x08, 0x08},
    {0x00, 0x60, 0x60, 0x00, 0x00},
    {0x20, 0x10, 0x08, 0x04, 0x02},
    {0x3E, 0x51, 0x49, 0x45, 0x3E},
    {0x00, 0x42, 0x7F, 0x40, 0x00},
    {0x42, 0x61, 0x51, 0x49, 0x46},
    {0x21, 0x41, 0x45, 0x4B, 0x31},
    {0x18, 0x14, 0x12, 0x7F, 0x10},
    {0x27, 0x45, 0x45, 0x45, 0x39},
    {0x3C, 0x4A, 0x49, 0x49, 0x30},
    {0x01, 0x71, 0x09, 0x05, 0x03},
    {0x36, 0x49, 0x49, 0x49, 0x36},
    {0x06, 0x49, 0x49, 0x29, 0x1E},
    {0x00, 0x36, 0x36, 0x00, 0x00},
    {0x00, 0x56, 0x36, 0x00, 0x00},
    {0x08, 0x14, 0x22, 0x41, 0x00},
    {0x14, 0x14, 0x14, 0x14, 0x14},
    {0x00, 0x41, 0x22, 0x14, 0x08},
    {0x02, 0x01, 0x51, 0x09, 0x06},
    {0x32, 0x49, 0x79, 0x41, 0x3E},
    {0x7E, 0x11, 0x11, 0x11, 0x7E},
    {0x7F, 0x49, 0x49, 0x49, 0x36},
    {0x3E, 0x41, 0x41, 0x41, 0x22},
    {0x7F, 0x41, 0x41, 0x22, 0x1C},
    {0x7F, 0x49, 0x49, 0x49, 0x41},
    {0x7F, 0x09, 0x09, 0x09, 0x01},
    {0x3E, 0x41, 0x49, 0x49, 0x7A},
    {0x7F, 0x08, 0x08, 0x08, 0x7F},
    {0x00, 0x41, 0x7F, 0x41, 0x00},
    {0x20, 0x40, 0x41, 0x3F, 0x01},
    {0x7F, 0x08, 0x14, 0x22, 0x41},
    {0x7F, 0x40, 0x40, 0x40, 0x40},
    {0x7F, 0x02, 0x0C, 0x02, 0x7F},
    {0x7F, 0x04, 0x08, 0x10, 0x7F},
    {0x3E, 0x41, 0x41, 0x41, 0x3E},
    {0x7F, 0x09, 0x09, 0x09, 0x06},
    {0x3E, 0x41, 0x51, 0x21, 0x5E},
    {0x7F, 0x09, 0x19, 0x29, 0x46},
    {0x46, 0x49, 0x49, 0x49, 0x31},
    {0x01, 0x01, 0x7F, 0x01, 0x01},
    {0x3F, 0x40, 0x40, 0x40, 0x3F},
    {0x1F, 0x20, 0x40, 0x20, 0x1F},
    {0x3F, 0x40, 0x38, 0x40, 0x3F},
    {0x63, 0x14, 0x08, 0x14, 0x63},
    {0x07, 0x08, 0x70, 0x08, 0x07},
    {0x61, 0x51, 0x49, 0x45, 0x43},
    {0x00, 0x7F, 0x41, 0x41, 0x00},
    {0x02, 0x04, 0x08, 0x10, 0x20},
    {0x00, 0x41, 0x41, 0x7F, 0x00},
    {0x04, 0x02, 0x01, 0x02, 0x04},
    {0x40, 0x40, 0x40, 0x40, 0x40},
};

#if TINYBLOOD_UI_PANEL == 1
#define TB_LCD_W 240
#define TB_LCD_H 135
#define TB_STRIP_H 15
#define TB_M5_COL_OFFSET 40
#define TB_M5_ROW_OFFSET 53
static esp_lcd_panel_io_handle_t g_m5_io = NULL;
static uint16_t g_strip_buf[TB_LCD_W * TB_STRIP_H];

static void tb_axp192_power_on(void) {
    i2c_master_bus_config_t bus_cfg = {
        .clk_source = I2C_CLK_SRC_DEFAULT,
        .i2c_port = I2C_NUM_0,
        .scl_io_num = 22,
        .sda_io_num = 21,
        .glitch_ignore_cnt = 7,
        .flags.enable_internal_pullup = true,
    };
    i2c_master_bus_handle_t bus = NULL;
    if (i2c_new_master_bus(&bus_cfg, &bus) != ESP_OK) return;
    i2c_device_config_t dev_cfg = {
        .dev_addr_length = I2C_ADDR_BIT_LEN_7,
        .device_address = 0x34,
        .scl_speed_hz = 100000,
    };
    i2c_master_dev_handle_t axp = NULL;
    if (i2c_master_bus_add_device(bus, &dev_cfg, &axp) == ESP_OK) {
        const uint8_t ldo_volt[2] = {0x28, 0xCC};
        const uint8_t ldo_en[2] = {0x12, 0x4D};
        i2c_master_transmit(axp, ldo_volt, sizeof(ldo_volt), 50);
        i2c_master_transmit(axp, ldo_en, sizeof(ldo_en), 50);
    }
}

static void tb_st7789_set_window_raw(uint16_t x0, uint16_t y0, uint16_t x1, uint16_t y1) {
    const uint8_t caset[4] = {
        (uint8_t)(x0 >> 8), (uint8_t)(x0 & 0xFFU),
        (uint8_t)(x1 >> 8), (uint8_t)(x1 & 0xFFU),
    };
    const uint8_t raset[4] = {
        (uint8_t)(y0 >> 8), (uint8_t)(y0 & 0xFFU),
        (uint8_t)(y1 >> 8), (uint8_t)(y1 & 0xFFU),
    };
    esp_lcd_panel_io_tx_param(g_m5_io, 0x2A, caset, 4);
    esp_lcd_panel_io_tx_param(g_m5_io, 0x2B, raset, 4);
}

static void tb_st7789_set_window(int x0, int y0, int x1, int y1) {
    tb_st7789_set_window_raw(
        (uint16_t)(x0 + TB_M5_COL_OFFSET),
        (uint16_t)(y0 + TB_M5_ROW_OFFSET),
        (uint16_t)(x1 + TB_M5_COL_OFFSET),
        (uint16_t)(y1 + TB_M5_ROW_OFFSET)
    );
}

static void tb_lcd_flush_strip(int y0, int h) {
    if (!g_m5_io) return;
    tb_st7789_set_window(0, y0, TB_LCD_W - 1, y0 + h - 1);
    esp_lcd_panel_io_tx_color(g_m5_io, 0x2C, g_strip_buf, (size_t)(TB_LCD_W * h) * sizeof(uint16_t));
}

static void tb_lcd_clear_full_gram(void) {
    if (!g_m5_io) return;
    memset(g_strip_buf, 0, sizeof(g_strip_buf));
    for (uint16_t y = 0; y < 240; y += 10) {
        tb_st7789_set_window_raw(0, y, 319, (uint16_t)(y + 9));
        esp_lcd_panel_io_tx_color(g_m5_io, 0x2C, g_strip_buf, (size_t)(320 * 10) * sizeof(uint16_t));
    }
}

static void tb_lcd_init(void) {
    tb_axp192_power_on();
    gpio_reset_pin(18);
    gpio_set_direction(18, GPIO_MODE_OUTPUT);
    gpio_set_level(18, 0);
    vTaskDelay(pdMS_TO_TICKS(20));
    gpio_set_level(18, 1);
    vTaskDelay(pdMS_TO_TICKS(120));

    spi_bus_config_t buscfg = {
        .sclk_io_num = 13,
        .mosi_io_num = 15,
        .miso_io_num = -1,
        .quadwp_io_num = -1,
        .quadhd_io_num = -1,
        .max_transfer_sz = TB_LCD_W * TB_STRIP_H * 2 + 16,
    };
    if (spi_bus_initialize(SPI2_HOST, &buscfg, SPI_DMA_CH_AUTO) != ESP_OK) return;

    esp_lcd_panel_io_spi_config_t io_cfg = {
        .dc_gpio_num = 23,
        .cs_gpio_num = 5,
        .pclk_hz = 20 * 1000 * 1000,
        .lcd_cmd_bits = 8,
        .lcd_param_bits = 8,
        .spi_mode = 0,
        .trans_queue_depth = 4,
    };
    if (esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io_cfg, &g_m5_io) != ESP_OK) return;

    esp_lcd_panel_io_tx_param(g_m5_io, 0x01, NULL, 0);
    vTaskDelay(pdMS_TO_TICKS(120));
    esp_lcd_panel_io_tx_param(g_m5_io, 0x11, NULL, 0);
    vTaskDelay(pdMS_TO_TICKS(120));
    const uint8_t colmod = 0x55;
    const uint8_t madctl = 0x60;
    esp_lcd_panel_io_tx_param(g_m5_io, 0x3A, &colmod, 1);
    esp_lcd_panel_io_tx_param(g_m5_io, 0x36, &madctl, 1);
    esp_lcd_panel_io_tx_param(g_m5_io, 0x21, NULL, 0);
    esp_lcd_panel_io_tx_param(g_m5_io, 0x13, NULL, 0);
    tb_lcd_clear_full_gram();
    esp_lcd_panel_io_tx_param(g_m5_io, 0x29, NULL, 0);
}

#elif TINYBLOOD_UI_PANEL == 2
#define TB_LCD_W 320
#define TB_LCD_H 240
#define TB_STRIP_H 16
static esp_lcd_panel_handle_t g_tdeck_panel = NULL;
static uint16_t g_strip_buf[TB_LCD_W * TB_STRIP_H];

static void tb_lcd_flush_strip(int y0, int h) {
    if (!g_tdeck_panel) return;
    esp_lcd_panel_draw_bitmap(g_tdeck_panel, 0, y0, TB_LCD_W, y0 + h, g_strip_buf);
}

static void tb_lcd_init(void) {
    gpio_reset_pin(10);
    gpio_set_direction(10, GPIO_MODE_OUTPUT);
    gpio_set_level(10, 1);
    vTaskDelay(pdMS_TO_TICKS(50));

    gpio_reset_pin(42);
    gpio_set_direction(42, GPIO_MODE_OUTPUT);
    gpio_set_level(42, 1);

    spi_bus_config_t buscfg = {
        .sclk_io_num = 40,
        .mosi_io_num = 41,
        .miso_io_num = 38,
        .quadwp_io_num = -1,
        .quadhd_io_num = -1,
        .max_transfer_sz = TB_LCD_W * TB_STRIP_H * 2 + 16,
    };
    if (spi_bus_initialize(SPI2_HOST, &buscfg, SPI_DMA_CH_AUTO) != ESP_OK) return;

    esp_lcd_panel_io_handle_t io_handle = NULL;
    esp_lcd_panel_io_spi_config_t io_cfg = {
        .dc_gpio_num = 11,
        .cs_gpio_num = 12,
        .pclk_hz = 40 * 1000 * 1000,
        .lcd_cmd_bits = 8,
        .lcd_param_bits = 8,
        .spi_mode = 0,
        .trans_queue_depth = 6,
    };
    if (esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io_cfg, &io_handle) != ESP_OK) return;

    esp_lcd_panel_dev_config_t panel_cfg = {
        .reset_gpio_num = -1,
        .rgb_ele_order = LCD_RGB_ELEMENT_ORDER_RGB,
        .bits_per_pixel = 16,
    };
    if (esp_lcd_new_panel_st7789(io_handle, &panel_cfg, &g_tdeck_panel) != ESP_OK) return;
    esp_lcd_panel_reset(g_tdeck_panel);
    esp_lcd_panel_init(g_tdeck_panel);
    esp_lcd_panel_invert_color(g_tdeck_panel, true);
    esp_lcd_panel_swap_xy(g_tdeck_panel, true);
    esp_lcd_panel_mirror(g_tdeck_panel, true, false);
    esp_lcd_panel_disp_on_off(g_tdeck_panel, true);
}
#endif

#if TINYBLOOD_UI_PANEL == 1 || TINYBLOOD_UI_PANEL == 2
static void tb_strip_fill_rect(int strip_y0, int strip_h, int rx, int ry, int rw, int rh, uint16_t color) {
    uint16_t raw = tb_swap16(color);
    int y_start = (ry > strip_y0) ? ry : strip_y0;
    int y_end = ((ry + rh) < (strip_y0 + strip_h)) ? (ry + rh) : (strip_y0 + strip_h);
    int x_start = (rx > 0) ? rx : 0;
    int x_end = ((rx + rw) < TB_LCD_W) ? (rx + rw) : TB_LCD_W;
    for (int y = y_start; y < y_end; y++) {
        int row = (y - strip_y0) * TB_LCD_W;
        for (int x = x_start; x < x_end; x++) {
            g_strip_buf[row + x] = raw;
        }
    }
}

static void tb_strip_draw_text(int strip_y0, int strip_h, int x, int y, const char *text, uint16_t color) {
    uint16_t raw = tb_swap16(color);
    int cx = x;
    for (const char *p = text; *p && cx + 5 < TB_LCD_W; p++) {
        unsigned char ch = (unsigned char)*p;
        if (ch >= 'a' && ch <= 'z') ch = (unsigned char)(ch - 32);
        if (ch < 32 || ch > 95) ch = '?';
        const uint8_t *glyph = TB_FONT5X7[ch - 32];
        for (int col = 0; col < 5; col++) {
            uint8_t bits = glyph[col];
            for (int row = 0; row < 7; row++) {
                if ((bits >> row) & 1U) {
                    int py = y + row;
                    if (py >= strip_y0 && py < strip_y0 + strip_h) {
                        g_strip_buf[(py - strip_y0) * TB_LCD_W + cx + col] = raw;
                    }
                }
            }
        }
        cx += 6;
    }
}

static void tb_lcd_render_wifi_screen(const char *title, const tb_lcd_ap_t *aps, int ap_count, uint32_t free_kb) {
    const uint16_t c_bg = 0x0841;
    const uint16_t c_card = 0x18E4;
    const uint16_t c_track = 0x2965;
    const uint16_t c_primary = 0xE0E9;
    const uint16_t c_fg = 0xF79E;
    const uint16_t c_ok = 0x2E6B;
    const uint16_t c_warn = 0xFD60;
    const int bar_h = (TB_LCD_H >= 200) ? 24 : 20;
    const int row_h = (TB_LCD_H >= 200) ? 28 : 24;
    const int row_gap = (TB_LCD_H >= 200) ? 4 : 3;
    const int max_rows = (TB_LCD_H >= 200) ? 6 : 4;
    const int pad_x = 6;

    char header_stat[40];
    snprintf(header_stat, sizeof(header_stat), "%d AP %uKB", ap_count, (unsigned)free_kb);
    int stat_x = TB_LCD_W - pad_x - ((int)strlen(header_stat) * 6);
    if (stat_x < pad_x + 60) {
        stat_x = pad_x + 60;
    }

    for (int sy = 0; sy < TB_LCD_H; sy += TB_STRIP_H) {
        int sh = ((sy + TB_STRIP_H) <= TB_LCD_H) ? TB_STRIP_H : (TB_LCD_H - sy);
        tb_strip_fill_rect(sy, sh, 0, sy, TB_LCD_W, sh, c_bg);
        tb_strip_fill_rect(sy, sh, 0, 0, TB_LCD_W, bar_h, c_primary);
        tb_strip_draw_text(sy, sh, pad_x, (bar_h - 7) / 2, title, 0xFFFF);
        tb_strip_draw_text(sy, sh, stat_x, (bar_h - 7) / 2, header_stat, 0xFFFF);

        int shown = (ap_count < max_rows) ? ap_count : max_rows;
        for (int i = 0; i < shown; i++) {
            int ry = bar_h + 4 + (i * (row_h + row_gap));
            int card_w = TB_LCD_W - (pad_x * 2);
            tb_strip_fill_rect(sy, sh, pad_x, ry, card_w, row_h, c_card);

            char left_txt[40];
            char right_txt[32];
            int max_ssid = (TB_LCD_W >= 300) ? 24 : 16;
            snprintf(left_txt, sizeof(left_txt), "%.*s", max_ssid, aps[i].ssid);
            snprintf(
                right_txt,
                sizeof(right_txt),
                "CH%u %d%s",
                (unsigned)aps[i].channel,
                (int)aps[i].rssi,
                aps[i].is_open ? "!" : ""
            );
            int right_x = (pad_x + card_w) - 5 - ((int)strlen(right_txt) * 6);
            tb_strip_draw_text(sy, sh, pad_x + 5, ry + 4, left_txt, aps[i].is_open ? c_warn : c_fg);
            tb_strip_draw_text(sy, sh, right_x, ry + 4, right_txt, aps[i].is_open ? c_warn : c_ok);

            int track_w = card_w - 10;
            int pct = (aps[i].rssi >= -30) ? 100 : (aps[i].rssi <= -95) ? 5 : ((aps[i].rssi + 95) * 100) / 65;
            int bar_w = (track_w * pct) / 100;
            tb_strip_fill_rect(sy, sh, pad_x + 5, ry + row_h - 7, track_w, 4, c_track);
            tb_strip_fill_rect(sy, sh, pad_x + 5, ry + row_h - 7, bar_w, 4, aps[i].is_open ? c_warn : c_ok);
        }
        tb_lcd_flush_strip(sy, sh);
    }
}
#else
static inline void tb_lcd_init(void) {}
static inline void tb_lcd_render_wifi_screen(const char *title, const tb_lcd_ap_t *aps, int ap_count, uint32_t free_kb) {
    (void)title;
    (void)aps;
    (void)ap_count;
    (void)free_kb;
}
#endif

#endif
