#include <assert.h>
#include <stdio.h>
#include <string.h>

#include "tinyblood_vm.h"

static int g_gpio_mode_calls = 0;
static int g_gpio_write_calls = 0;
static uint8_t g_last_pin = 0;
static uint8_t g_last_level = 0;
static int g_pwm_calls = 0;
static int g_log_calls = 0;
static int g_wifi_calls = 0;
static int g_ui_clear_calls = 0;
static int g_ui_text_calls = 0;
static int g_sleep_calls = 0;
static uint16_t g_last_ui_color = 0;

static void mock_gpio_mode(uint8_t pin, uint8_t mode) {
    (void)pin;
    (void)mode;
    g_gpio_mode_calls++;
}

static void mock_gpio_write(uint8_t pin, uint8_t level) {
    g_last_pin = pin;
    g_last_level = level;
    g_gpio_write_calls++;
}

static void mock_pwm_write(uint8_t pin, uint8_t duty) {
    (void)pin;
    assert(duty == 75U);
    g_pwm_calls++;
}

static void mock_sleep(uint16_t ms) {
    assert(ms == 120U || ms == 10U);
    g_sleep_calls++;
}

static void mock_log(const char *text, size_t len) {
    assert(len == 2U && memcmp(text, "OK", 2U) == 0);
    g_log_calls++;
}

static void mock_ui_clear(uint16_t rgb565) {
    g_last_ui_color = rgb565;
    g_ui_clear_calls++;
}

static void mock_ui_text(uint16_t x, uint16_t y, uint16_t rgb565, const char *text, size_t len) {
    assert(x == 8U && y == 12U && rgb565 == 0xFFFFU);
    assert(len == 2U && memcmp(text, "HI", 2U) == 0);
    g_ui_text_calls++;
}

static void mock_wifi(void) {
    g_wifi_calls++;
}

int main(void) {
    const uint8_t std_vec[] = "123456789";
    assert(tb_vm_crc16_ccitt(std_vec, 9U) == 0x29B1U);

    uint8_t code[] = {
        TB_OP_NOP,
        TB_OP_GPIO_MODE, 2U, 1U,
        TB_OP_GPIO_WRITE, 2U, 1U,
        TB_OP_GPIO_TOGGLE, 2U,
        TB_OP_PWM_WRITE, 4U, 75U,
        TB_OP_SLEEP_MS, 120U, 0U,
        TB_OP_UI_CLEAR, 0x00U, 0xF8U,
        TB_OP_UI_TEXT, 8U, 0U, 12U, 0U, 0xFFU, 0xFFU, 2U, 'H', 'I',
        TB_OP_LOG_TEXT, 2U, 'O', 'K',
        TB_OP_WIFI_SCAN,
        TB_OP_HALT,
    };
    uint8_t check_buf[10U + sizeof(code)];
    check_buf[0] = 'T';
    check_buf[1] = 'B';
    check_buf[2] = 'B';
    check_buf[3] = '1';
    check_buf[4] = 1U;
    check_buf[5] = 7U;
    check_buf[6] = 11U;
    check_buf[7] = 0U;
    check_buf[8] = (uint8_t)(sizeof(code) & 0xFFU);
    check_buf[9] = (uint8_t)((sizeof(code) >> 8U) & 0xFFU);
    memcpy(check_buf + 10U, code, sizeof(code));
    uint16_t crc = tb_vm_crc16_ccitt(check_buf, sizeof(check_buf));

    uint8_t img[12U + sizeof(code)];
    memcpy(img, check_buf, 10U);
    img[10] = (uint8_t)(crc & 0xFFU);
    img[11] = (uint8_t)((crc >> 8U) & 0xFFU);
    memcpy(img + 12U, code, sizeof(code));

    char hex_line[512];
    int pos = snprintf(hex_line, sizeof(hex_line), "@TBVM %04X ", (unsigned)sizeof(img));
    for (size_t i = 0; i < sizeof(img); i++) {
        pos += snprintf(hex_line + pos, sizeof(hex_line) - (size_t)pos, "%02X", (unsigned)img[i]);
    }

    uint8_t decoded[TB_VM_MAX_IMAGE_BYTES];
    size_t decoded_len = tb_vm_decode_hex_line(hex_line, decoded, sizeof(decoded));
    assert(decoded_len == sizeof(img));

    tb_vm_state_t vm;
    assert(tb_vm_load(&vm, decoded, decoded_len));

    const tb_vm_hal_t hal = {
        .gpio_mode = mock_gpio_mode,
        .gpio_write = mock_gpio_write,
        .pwm_write = mock_pwm_write,
        .sleep_ms = mock_sleep,
        .log_text = mock_log,
        .ui_clear = mock_ui_clear,
        .ui_text = mock_ui_text,
        .wifi_scan = mock_wifi,
    };

    int steps = 0;
    while (tb_vm_step(&vm, &hal) && steps < 32) {
        steps++;
    }
    assert(vm.halted);
    assert(g_gpio_mode_calls == 1);
    assert(g_gpio_write_calls == 2);
    assert(g_last_pin == 2U);
    assert(g_last_level == 0U);
    assert(g_pwm_calls == 1);
    assert(g_sleep_calls == 1);
    assert(g_ui_clear_calls == 1);
    assert(g_last_ui_color == 0xF800U);
    assert(g_ui_text_calls == 1);
    assert(g_log_calls == 1);
    assert(g_wifi_calls == 1);

    uint8_t loop_code[] = { TB_OP_NOP, TB_OP_LOOP_FOREVER, 0U, 0U };
    uint8_t loop_chk[10U + sizeof(loop_code)] = {'T','B','B','1',1U,7U,2U,0U,4U,0U,TB_OP_NOP,TB_OP_LOOP_FOREVER,0U,0U};
    uint16_t loop_crc = tb_vm_crc16_ccitt(loop_chk, sizeof(loop_chk));
    uint8_t loop_img[12U + sizeof(loop_code)];
    memcpy(loop_img, loop_chk, 10U);
    loop_img[10] = (uint8_t)(loop_crc & 0xFFU);
    loop_img[11] = (uint8_t)((loop_crc >> 8U) & 0xFFU);
    memcpy(loop_img + 12U, loop_code, sizeof(loop_code));
    assert(tb_vm_load(&vm, loop_img, sizeof(loop_img)));
    assert(tb_vm_step(&vm, &hal));
    assert(tb_vm_step(&vm, &hal));
    assert(vm.pc == 0U && !vm.halted);
    assert(g_sleep_calls == 2);

    assert(tb_vm_decode_hex_line("@TBVM 0010 DEAD", decoded, sizeof(decoded)) == 0U);
    decoded[0] = 'X';
    assert(!tb_vm_load(&vm, decoded, decoded_len));
    decoded[0] = 'T';
    decoded[4] = 9U;
    assert(!tb_vm_load(&vm, decoded, decoded_len));
    decoded[4] = 1U;
    decoded[12] ^= 0xFFU;
    assert(!tb_vm_load(&vm, decoded, decoded_len));
    printf("TB_VM_C_SMOKE_OK\n");
    return 0;
}
