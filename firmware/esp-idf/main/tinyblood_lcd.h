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
#include "esp_attr.h"
#include "esp_heap_caps.h"
#include "esp_lcd_panel_io.h"
#include "esp_lcd_panel_ops.h"
#include "esp_lcd_panel_vendor.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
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

static const uint8_t TB_FONT5X7[95][5] = {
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
    {0x00, 0x01, 0x02, 0x04, 0x00},
    {0x20, 0x54, 0x54, 0x54, 0x78},
    {0x7F, 0x48, 0x44, 0x44, 0x38},
    {0x38, 0x44, 0x44, 0x44, 0x20},
    {0x38, 0x44, 0x44, 0x48, 0x7F},
    {0x38, 0x54, 0x54, 0x54, 0x18},
    {0x08, 0x7E, 0x09, 0x01, 0x02},
    {0x0C, 0x52, 0x52, 0x52, 0x3E},
    {0x7F, 0x08, 0x04, 0x04, 0x78},
    {0x00, 0x44, 0x7D, 0x40, 0x00},
    {0x20, 0x40, 0x44, 0x3D, 0x00},
    {0x7F, 0x10, 0x28, 0x44, 0x00},
    {0x00, 0x41, 0x7F, 0x40, 0x00},
    {0x7C, 0x04, 0x18, 0x04, 0x78},
    {0x7C, 0x08, 0x04, 0x04, 0x78},
    {0x38, 0x44, 0x44, 0x44, 0x38},
    {0x7C, 0x14, 0x14, 0x14, 0x08},
    {0x08, 0x14, 0x14, 0x18, 0x7C},
    {0x7C, 0x08, 0x04, 0x04, 0x08},
    {0x48, 0x54, 0x54, 0x54, 0x20},
    {0x04, 0x3F, 0x44, 0x40, 0x20},
    {0x3C, 0x40, 0x40, 0x20, 0x7C},
    {0x1C, 0x20, 0x40, 0x20, 0x1C},
    {0x3C, 0x40, 0x30, 0x40, 0x3C},
    {0x44, 0x28, 0x10, 0x28, 0x44},
    {0x0C, 0x50, 0x50, 0x50, 0x3C},
    {0x44, 0x64, 0x54, 0x4C, 0x44},
    {0x00, 0x08, 0x36, 0x41, 0x00},
    {0x00, 0x00, 0x7F, 0x00, 0x00},
    {0x00, 0x41, 0x36, 0x08, 0x00},
    {0x08, 0x04, 0x08, 0x10, 0x08},
};

#if TINYBLOOD_UI_PANEL == 1 || TINYBLOOD_UI_PANEL == 2

#if TINYBLOOD_UI_PANEL == 1
#define TB_LCD_W 240
#define TB_LCD_H 135
#define TB_STRIP_H 15
#else
#define TB_LCD_W 320
#define TB_LCD_H 240
#define TB_STRIP_H 16
#endif

static esp_lcd_panel_handle_t g_tb_panel = NULL;
static uint16_t *g_strip_bufs[2] = {NULL, NULL};
static SemaphoreHandle_t g_dma_done_sem = NULL;
static bool g_dma_in_flight = false;

static bool IRAM_ATTR tb_lcd_on_color_trans_done(
    esp_lcd_panel_io_handle_t io,
    esp_lcd_panel_io_event_data_t *edata,
    void *user_ctx
) {
    (void)io;
    (void)edata;
    (void)user_ctx;
    BaseType_t woken = pdFALSE;
    if (g_dma_done_sem != NULL) {
        xSemaphoreGiveFromISR(g_dma_done_sem, &woken);
    }
    return woken == pdTRUE;
}

static void tb_lcd_wait_dma(void) {
    if (g_dma_in_flight && g_dma_done_sem != NULL) {
        xSemaphoreTake(g_dma_done_sem, pdMS_TO_TICKS(250));
        g_dma_in_flight = false;
    }
}

static void tb_lcd_flush_strip(int y0, int h, uint16_t *buf) {
    if (!g_tb_panel || !buf) return;
    tb_lcd_wait_dma();
    g_dma_in_flight = true;
    if (esp_lcd_panel_draw_bitmap(g_tb_panel, 0, y0, TB_LCD_W, y0 + h, buf) != ESP_OK) {
        g_dma_in_flight = false;
    }
}

static bool tb_lcd_alloc_buffers(void) {
    if (g_dma_done_sem == NULL) {
        g_dma_done_sem = xSemaphoreCreateBinary();
    }
    size_t sz = (size_t)(TB_LCD_W * TB_STRIP_H) * sizeof(uint16_t);
    for (int i = 0; i < 2; i++) {
        if (g_strip_bufs[i] == NULL) {
            g_strip_bufs[i] = (uint16_t *)heap_caps_calloc(1, sz, MALLOC_CAP_DMA);
        }
        if (g_strip_bufs[i] == NULL) {
            return false;
        }
    }
    return g_dma_done_sem != NULL;
}

#if TINYBLOOD_UI_PANEL == 1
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
        const uint8_t ldo_volt[2] = {0x28, 0xBC};
        const uint8_t ldo_en[2] = {0x12, 0x4D};
        i2c_master_transmit(axp, ldo_volt, sizeof(ldo_volt), 50);
        i2c_master_transmit(axp, ldo_en, sizeof(ldo_en), 50);
    }
}

static void tb_st7789_apply_m5stickc_plus_gamma(esp_lcd_panel_io_handle_t io) {
    const uint8_t porch[5] = {0x0C, 0x0C, 0x00, 0x33, 0x33};
    const uint8_t gctrl = 0x35;
    const uint8_t vcoms = 0x28;
    const uint8_t lcmctrl = 0x2C;
    const uint8_t vdvvrhen[2] = {0x01, 0xFF};
    const uint8_t vrhs = 0x10;
    const uint8_t vdvs = 0x20;
    const uint8_t frctrl2 = 0x0F;
    const uint8_t pwctrl1[2] = {0xA4, 0xA1};
    const uint8_t pvgam[14] = {0xD0, 0x00, 0x02, 0x07, 0x0A, 0x28, 0x32, 0x44, 0x42, 0x06, 0x0E, 0x12, 0x14, 0x17};
    const uint8_t nvgam[14] = {0xD0, 0x00, 0x02, 0x07, 0x0A, 0x28, 0x31, 0x54, 0x47, 0x0E, 0x1C, 0x17, 0x1B, 0x1E};
    esp_lcd_panel_io_tx_param(io, 0xB2, porch, sizeof(porch));
    esp_lcd_panel_io_tx_param(io, 0xB7, &gctrl, 1);
    esp_lcd_panel_io_tx_param(io, 0xBB, &vcoms, 1);
    esp_lcd_panel_io_tx_param(io, 0xC0, &lcmctrl, 1);
    esp_lcd_panel_io_tx_param(io, 0xC2, vdvvrhen, sizeof(vdvvrhen));
    esp_lcd_panel_io_tx_param(io, 0xC3, &vrhs, 1);
    esp_lcd_panel_io_tx_param(io, 0xC4, &vdvs, 1);
    esp_lcd_panel_io_tx_param(io, 0xC6, &frctrl2, 1);
    esp_lcd_panel_io_tx_param(io, 0xD0, pwctrl1, sizeof(pwctrl1));
    esp_lcd_panel_io_tx_param(io, 0xE0, pvgam, sizeof(pvgam));
    esp_lcd_panel_io_tx_param(io, 0xE1, nvgam, sizeof(nvgam));
}

static void tb_lcd_init(void) {
    tb_axp192_power_on();
    if (!tb_lcd_alloc_buffers()) return;

    spi_bus_config_t buscfg = {
        .sclk_io_num = 13,
        .mosi_io_num = 15,
        .miso_io_num = -1,
        .quadwp_io_num = -1,
        .quadhd_io_num = -1,
        .max_transfer_sz = TB_LCD_W * TB_STRIP_H * 2 + 16,
    };
    if (spi_bus_initialize(SPI2_HOST, &buscfg, SPI_DMA_CH_AUTO) != ESP_OK) return;

    esp_lcd_panel_io_handle_t io_handle = NULL;
    esp_lcd_panel_io_spi_config_t io_cfg = {
        .dc_gpio_num = 23,
        .cs_gpio_num = 5,
        .pclk_hz = 20 * 1000 * 1000,
        .lcd_cmd_bits = 8,
        .lcd_param_bits = 8,
        .spi_mode = 0,
        .trans_queue_depth = 4,
        .on_color_trans_done = tb_lcd_on_color_trans_done,
        .user_ctx = NULL,
    };
    if (esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io_cfg, &io_handle) != ESP_OK) return;

    esp_lcd_panel_dev_config_t panel_cfg = {
        .reset_gpio_num = 18,
        .rgb_ele_order = LCD_RGB_ELEMENT_ORDER_RGB,
        .bits_per_pixel = 16,
    };
    if (esp_lcd_new_panel_st7789(io_handle, &panel_cfg, &g_tb_panel) != ESP_OK) return;
    esp_lcd_panel_reset(g_tb_panel);
    esp_lcd_panel_init(g_tb_panel);
    tb_st7789_apply_m5stickc_plus_gamma(io_handle);
    esp_lcd_panel_invert_color(g_tb_panel, true);
    esp_lcd_panel_swap_xy(g_tb_panel, true);
    esp_lcd_panel_mirror(g_tb_panel, true, false);
    esp_lcd_panel_set_gap(g_tb_panel, 40, 53);

    memset(g_strip_bufs[0], 0, (size_t)(TB_LCD_W * TB_STRIP_H) * sizeof(uint16_t));
    for (int sy = 0; sy < TB_LCD_H; sy += TB_STRIP_H) {
        tb_lcd_flush_strip(sy, TB_STRIP_H, g_strip_bufs[0]);
    }
    tb_lcd_wait_dma();
    esp_lcd_panel_disp_on_off(g_tb_panel, true);
}

#elif TINYBLOOD_UI_PANEL == 2
static void tb_lcd_init(void) {
    gpio_reset_pin(10);
    gpio_set_direction(10, GPIO_MODE_OUTPUT);
    gpio_set_level(10, 1);
    vTaskDelay(pdMS_TO_TICKS(50));

    gpio_reset_pin(42);
    gpio_set_direction(42, GPIO_MODE_OUTPUT);
    gpio_set_level(42, 1);

    if (!tb_lcd_alloc_buffers()) return;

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
        .on_color_trans_done = tb_lcd_on_color_trans_done,
        .user_ctx = NULL,
    };
    if (esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io_cfg, &io_handle) != ESP_OK) return;

    esp_lcd_panel_dev_config_t panel_cfg = {
        .reset_gpio_num = -1,
        .rgb_ele_order = LCD_RGB_ELEMENT_ORDER_RGB,
        .bits_per_pixel = 16,
    };
    if (esp_lcd_new_panel_st7789(io_handle, &panel_cfg, &g_tb_panel) != ESP_OK) return;
    esp_lcd_panel_reset(g_tb_panel);
    esp_lcd_panel_init(g_tb_panel);
    esp_lcd_panel_invert_color(g_tb_panel, true);
    esp_lcd_panel_swap_xy(g_tb_panel, true);
    esp_lcd_panel_mirror(g_tb_panel, true, false);
    esp_lcd_panel_disp_on_off(g_tb_panel, true);
}
#endif

static void tb_strip_fill_rect(
    uint16_t *buf,
    int strip_y0,
    int strip_h,
    int rx,
    int ry,
    int rw,
    int rh,
    uint16_t color
) {
    uint16_t raw = tb_swap16(color);
    int y_start = (ry > strip_y0) ? ry : strip_y0;
    int y_end = ((ry + rh) < (strip_y0 + strip_h)) ? (ry + rh) : (strip_y0 + strip_h);
    int x_start = (rx > 0) ? rx : 0;
    int x_end = ((rx + rw) < TB_LCD_W) ? (rx + rw) : TB_LCD_W;
    for (int y = y_start; y < y_end; y++) {
        int row = (y - strip_y0) * TB_LCD_W;
        for (int x = x_start; x < x_end; x++) {
            buf[row + x] = raw;
        }
    }
}

static void tb_strip_draw_rect_outline(
    uint16_t *buf,
    int strip_y0,
    int strip_h,
    int rx,
    int ry,
    int rw,
    int rh,
    uint16_t color
) {
    tb_strip_fill_rect(buf, strip_y0, strip_h, rx, ry, rw, 1, color);
    tb_strip_fill_rect(buf, strip_y0, strip_h, rx, ry + rh - 1, rw, 1, color);
    tb_strip_fill_rect(buf, strip_y0, strip_h, rx, ry, 1, rh, color);
    tb_strip_fill_rect(buf, strip_y0, strip_h, rx + rw - 1, ry, 1, rh, color);
}

static void tb_strip_draw_text(
    uint16_t *buf,
    int strip_y0,
    int strip_h,
    int x,
    int y,
    const char *text,
    uint16_t color,
    bool bold
) {
    uint16_t raw = tb_swap16(color);
    int step = bold ? 7 : 6;
    int cx = x;
    for (const char *p = text; *p && cx + 6 <= TB_LCD_W; p++) {
        unsigned char ch = (unsigned char)*p;
        if (ch < 32 || ch > 126) ch = '?';
        const uint8_t *glyph = TB_FONT5X7[ch - 32];
        for (int col = 0; col < 5; col++) {
            uint8_t bits = glyph[col];
            for (int row = 0; row < 7; row++) {
                if ((bits >> row) & 1U) {
                    int py = y + row;
                    if (py >= strip_y0 && py < strip_y0 + strip_h) {
                        int off = (py - strip_y0) * TB_LCD_W + cx + col;
                        buf[off] = raw;
                        if (bold && (cx + col + 1) < TB_LCD_W) {
                            buf[off + 1] = raw;
                        }
                    }
                }
            }
        }
        cx += step;
    }
}

static void tb_lcd_render_wifi_screen(const char *title, const tb_lcd_ap_t *aps, int ap_count, uint32_t free_kb) {
    if (!g_tb_panel || !g_strip_bufs[0] || !g_strip_bufs[1]) return;

    const uint16_t c_bg = 0x0000;
    const uint16_t c_card = 0x1082;
    const uint16_t c_border = 0x2945;
    const uint16_t c_track = 0x2104;
    const uint16_t c_primary = 0xD8A7;
    const uint16_t c_primary_hi = 0xF24B;
    const uint16_t c_fg = 0xFFFF;
    const uint16_t c_muted = 0x9CD3;
    const uint16_t c_ok = 0x07EA;
    const uint16_t c_mid = 0x35BF;
    const uint16_t c_warn = 0xFD20;

    const int bar_h = (TB_LCD_H >= 200) ? 26 : 22;
    const int row_h = (TB_LCD_H >= 200) ? 31 : 32;
    const int row_gap = 4;
    const int max_rows = (TB_LCD_H >= 200) ? 6 : 3;
    const int pad_x = 6;
    const int card_w = TB_LCD_W - (pad_x * 2);

    char header_stat[40];
    snprintf(header_stat, sizeof(header_stat), "%d AP | %uKB", ap_count, (unsigned)free_kb);
    int stat_x = TB_LCD_W - pad_x - ((int)strlen(header_stat) * 6);
    if (stat_x < pad_x + 76) {
        stat_x = pad_x + 76;
    }

    int buf_idx = 0;
    for (int sy = 0; sy < TB_LCD_H; sy += TB_STRIP_H) {
        int sh = ((sy + TB_STRIP_H) <= TB_LCD_H) ? TB_STRIP_H : (TB_LCD_H - sy);
        uint16_t *buf = g_strip_bufs[buf_idx];

        tb_strip_fill_rect(buf, sy, sh, 0, sy, TB_LCD_W, sh, c_bg);
        tb_strip_fill_rect(buf, sy, sh, 0, 0, TB_LCD_W, bar_h, c_primary);
        tb_strip_fill_rect(buf, sy, sh, 0, bar_h - 1, TB_LCD_W, 1, c_primary_hi);
        tb_strip_draw_text(buf, sy, sh, pad_x, (bar_h - 7) / 2, title, c_fg, true);
        tb_strip_draw_text(buf, sy, sh, stat_x, (bar_h - 7) / 2, header_stat, c_fg, false);

        int shown = (ap_count < max_rows) ? ap_count : max_rows;
        if (shown == 0) {
            tb_strip_draw_text(buf, sy, sh, pad_x + 6, bar_h + 18, "Scanning 2.4GHz WiFi...", c_muted, false);
        }
        for (int i = 0; i < shown; i++) {
            int ry = bar_h + 5 + (i * (row_h + row_gap));
            uint16_t accent = aps[i].is_open ? c_warn : ((aps[i].rssi >= -65) ? c_ok : c_mid);

            tb_strip_fill_rect(buf, sy, sh, pad_x, ry, card_w, row_h, c_card);
            tb_strip_draw_rect_outline(buf, sy, sh, pad_x, ry, card_w, row_h, c_border);
            tb_strip_fill_rect(buf, sy, sh, pad_x, ry, 3, row_h, accent);

            char left_txt[48];
            char sub_txt[32];
            char rssi_txt[20];
            int max_ssid = (TB_LCD_W >= 300) ? 26 : 18;
            snprintf(left_txt, sizeof(left_txt), "%.*s", max_ssid, aps[i].ssid);
            snprintf(sub_txt, sizeof(sub_txt), "CH%u %s", (unsigned)aps[i].channel, aps[i].is_open ? "OPEN" : "SEC");
            snprintf(rssi_txt, sizeof(rssi_txt), "%ddBm", (int)aps[i].rssi);

            int rssi_x = (pad_x + card_w) - 6 - ((int)strlen(rssi_txt) * 7);
            tb_strip_draw_text(buf, sy, sh, pad_x + 7, ry + 5, left_txt, c_fg, true);
            tb_strip_draw_text(buf, sy, sh, rssi_x, ry + 5, rssi_txt, accent, true);
            tb_strip_draw_text(buf, sy, sh, pad_x + 7, ry + 15, sub_txt, aps[i].is_open ? c_warn : c_muted, false);

            int bar_x = pad_x + 72;
            int track_w = (pad_x + card_w) - 6 - bar_x;
            int pct = (aps[i].rssi >= -35) ? 100 : (aps[i].rssi <= -95) ? 6 : ((aps[i].rssi + 95) * 100) / 60;
            int fill_w = (track_w * pct) / 100;
            tb_strip_fill_rect(buf, sy, sh, bar_x, ry + 17, track_w, 5, c_track);
            tb_strip_fill_rect(buf, sy, sh, bar_x, ry + 17, fill_w, 5, accent);
        }

        tb_lcd_flush_strip(sy, sh, buf);
        buf_idx ^= 1;
    }
    tb_lcd_wait_dma();
}

static const uint16_t TB_USSR_EMBLEM_16X16[16] = {
    0x0180,
    0x0180,
    0x07E0,
    0x03C0,
    0x0660,
    0x0000,
    0x01E0,
    0x07F0,
    0x1C38,
    0x381C,
    0x3038,
    0x1C70,
    0x0FE0,
    0x1DE0,
    0x38F0,
    0x7038,
};

static const uint16_t TB_SHADES_16X8[8] = {
    0xFFFF,
    0xFFFF,
    0xFFFF,
    0x7E7E,
    0x7E7E,
    0x3C3C,
    0x0000,
    0x0000,
};

static void tb_strip_draw_bitmap16(
    uint16_t *buf,
    int strip_y0,
    int strip_h,
    int ox,
    int oy,
    const uint16_t *rows,
    int row_count,
    int scale,
    uint16_t color
) {
    for (int r = 0; r < row_count; r++) {
        uint16_t bits = rows[r];
        for (int c = 0; c < 16; c++) {
            if ((bits >> (15 - c)) & 1U) {
                tb_strip_fill_rect(
                    buf,
                    strip_y0,
                    strip_h,
                    ox + (c * scale),
                    oy + (r * scale),
                    scale,
                    scale,
                    color
                );
            }
        }
    }
}

static void tb_lcd_render_ussr_flag(uint32_t frame, uint32_t note_hz, const char *note_label, uint32_t pct) {
    if (!g_tb_panel || !g_strip_bufs[0] || !g_strip_bufs[1]) return;

    const uint16_t c_red = 0xC800;
    const uint16_t c_red_hi = 0xE000;
    const uint16_t c_red_lo = 0x9800;
    const uint16_t c_gold = 0xFFE0;
    const uint16_t c_gold_dim = 0xDE60;
    const uint16_t c_dark = 0x4800;

    const int scale = (TB_LCD_H >= 200) ? 5 : 3;
    const int emblem_x = (TB_LCD_H >= 200) ? 20 : 12;
    const int emblem_y = (TB_LCD_H >= 200) ? 20 : 10;
    const int text_x = emblem_x + (16 * scale) + 14;
    const int bar_y = TB_LCD_H - ((TB_LCD_H >= 200) ? 46 : 28);
    const int bar_w = TB_LCD_W - 24;

    char note_buf[40];
    snprintf(note_buf, sizeof(note_buf), "ANTHEM: %s (%uHz)", note_label ? note_label : "C5", (unsigned)note_hz);

    int buf_idx = 0;
    for (int sy = 0; sy < TB_LCD_H; sy += TB_STRIP_H) {
        int sh = ((sy + TB_STRIP_H) <= TB_LCD_H) ? TB_STRIP_H : (TB_LCD_H - sy);
        uint16_t *buf = g_strip_bufs[buf_idx];

        tb_strip_fill_rect(buf, sy, sh, 0, sy, TB_LCD_W, sh, c_red);
        for (int fx = 0; fx < TB_LCD_W; fx += 24) {
            int phase = (int)(((uint32_t)(fx / 24) + frame) % 4U);
            uint16_t fold = (phase == 0) ? c_red_hi : (phase == 2 ? c_red_lo : c_red);
            if (fold != c_red) {
                tb_strip_fill_rect(buf, sy, sh, fx, sy, 10, sh, fold);
            }
        }

        tb_strip_draw_rect_outline(buf, sy, sh, 3, 3, TB_LCD_W - 6, TB_LCD_H - 6, c_gold);
        tb_strip_draw_bitmap16(buf, sy, sh, emblem_x, emblem_y, TB_USSR_EMBLEM_16X16, 16, scale, c_gold);

        tb_strip_draw_text(buf, sy, sh, text_x, emblem_y + 6, "OUR FIRMWARE", c_gold, true);
        tb_strip_draw_text(buf, sy, sh, text_x, emblem_y + 22, "COMRADE OS", c_gold_dim, true);
        tb_strip_draw_text(buf, sy, sh, text_x, emblem_y + 40, note_buf, 0xFFFF, false);
        tb_strip_draw_text(buf, sy, sh, text_x, emblem_y + 54, "GPIO2 BUZZER ON", c_gold, false);

        int fill_w = (int)(((uint32_t)bar_w * (pct > 100U ? 100U : pct)) / 100U);
        tb_strip_fill_rect(buf, sy, sh, 12, bar_y, bar_w, 8, c_dark);
        tb_strip_fill_rect(buf, sy, sh, 12, bar_y, fill_w, 8, c_gold);
        tb_strip_draw_text(buf, sy, sh, 12, bar_y + 12, "OUR SRAM: 100% SHARED * TINYBLOOD", c_gold, true);

        tb_lcd_flush_strip(sy, sh, buf);
        buf_idx ^= 1;
    }
    tb_lcd_wait_dma();
}

static void tb_lcd_render_rickroll_meme(uint32_t frame, uint32_t note_hz, const char *lyric, uint32_t pct) {
    if (!g_tb_panel || !g_strip_bufs[0] || !g_strip_bufs[1]) return;

    const uint16_t rainbow[6] = {0xF800, 0xFD20, 0xFFE0, 0x07E0, 0x07FF, 0xF81F};
    const uint16_t c_card = 0x0841;
    const uint16_t c_fg = 0xFFFF;
    const uint16_t c_cyan = 0x07FF;
    const uint16_t c_gold = 0xFFE0;

    const int card_x = 12;
    const int card_y = (TB_LCD_H >= 200) ? 24 : 12;
    const int card_w = TB_LCD_W - 24;
    const int card_h = TB_LCD_H - (card_y * 2);
    const int eq_y = card_y + card_h - ((TB_LCD_H >= 200) ? 54 : 34);
    const int eq_max_h = (TB_LCD_H >= 200) ? 34 : 20;
    const int bounce = (int)((frame % 2U) * 3U);

    char freq_txt[40];
    snprintf(freq_txt, sizeof(freq_txt), "114 BPM | %uHz | %u%%", (unsigned)note_hz, (unsigned)pct);

    int buf_idx = 0;
    for (int sy = 0; sy < TB_LCD_H; sy += TB_STRIP_H) {
        int sh = ((sy + TB_STRIP_H) <= TB_LCD_H) ? TB_STRIP_H : (TB_LCD_H - sy);
        uint16_t *buf = g_strip_bufs[buf_idx];

        int stripe_h = TB_LCD_H / 6;
        if (stripe_h < 16) stripe_h = 16;
        for (int s = 0; s < 6; s++) {
            uint16_t col = rainbow[(s + (int)frame) % 6];
            tb_strip_fill_rect(buf, sy, sh, 0, s * stripe_h, TB_LCD_W, stripe_h + 2, col);
        }

        tb_strip_fill_rect(buf, sy, sh, card_x, card_y, card_w, card_h, c_card);
        tb_strip_draw_rect_outline(buf, sy, sh, card_x, card_y, card_w, card_h, rainbow[frame % 6U]);

        tb_strip_draw_bitmap16(buf, sy, sh, card_x + 12, card_y + 10 + bounce, TB_SHADES_16X8, 8, (TB_LCD_H >= 200) ? 3 : 2, c_fg);
        tb_strip_draw_text(buf, sy, sh, card_x + 70, card_y + 12, "CERTIFIED RICKROLL", c_gold, true);
        tb_strip_draw_text(buf, sy, sh, card_x + 70, card_y + 26, "MUCH BLOOD VERY SRAM", c_cyan, false);

        tb_strip_draw_text(buf, sy, sh, card_x + 12, card_y + ((TB_LCD_H >= 200) ? 56 : 42), lyric ? lyric : "NEVER GONNA GIVE YOU UP", c_fg, true);
        tb_strip_draw_text(buf, sy, sh, card_x + 12, card_y + ((TB_LCD_H >= 200) ? 74 : 56), freq_txt, rainbow[(frame + 3U) % 6U], false);

        int bars = 10;
        int bar_gap = 4;
        int bw = (card_w - 24 - (bar_gap * (bars - 1))) / bars;
        for (int b = 0; b < bars; b++) {
            int bh = 5 + (int)((((uint32_t)(b * 7) + frame * 5U + note_hz / 31U) % (uint32_t)eq_max_h));
            if (bh > eq_max_h) bh = eq_max_h;
            int bx = card_x + 12 + b * (bw + bar_gap);
            int by = eq_y + (eq_max_h - bh);
            tb_strip_fill_rect(buf, sy, sh, bx, by, bw, bh, rainbow[(b + (int)frame) % 6]);
        }

        tb_lcd_flush_strip(sy, sh, buf);
        buf_idx ^= 1;
    }
    tb_lcd_wait_dma();
}

#else
static inline void tb_lcd_init(void) {}
static inline void tb_lcd_render_wifi_screen(const char *title, const tb_lcd_ap_t *aps, int ap_count, uint32_t free_kb) {
    (void)title;
    (void)aps;
    (void)ap_count;
    (void)free_kb;
}
static inline void tb_lcd_render_ussr_flag(uint32_t frame, uint32_t note_hz, const char *note_label, uint32_t pct) {
    (void)frame;
    (void)note_hz;
    (void)note_label;
    (void)pct;
}
static inline void tb_lcd_render_rickroll_meme(uint32_t frame, uint32_t note_hz, const char *lyric, uint32_t pct) {
    (void)frame;
    (void)note_hz;
    (void)lyric;
    (void)pct;
}
#endif

#endif
