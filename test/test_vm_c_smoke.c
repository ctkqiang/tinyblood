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
    (void)ms;
}

static void mock_log(const char *text, size_t len) {
    assert(len == 2U && memcmp(text, "OK", 2U) == 0);
    g_log_calls++;
}

static void mock_wifi(void) {
    g_wifi_calls++;
}

int main(void) {
    uint8_t code[] = {
        TB_OP_GPIO_MODE, 2U, 1U,
        TB_OP_GPIO_WRITE, 2U, 1U,
        TB_OP_GPIO_TOGGLE, 2U,
        TB_OP_PWM_WRITE, 4U, 75U,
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
    check_buf[6] = 7U;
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

    char hex_line[256];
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
        .ui_clear = NULL,
        .ui_text = NULL,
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
    assert(g_log_calls == 1);
    assert(g_wifi_calls == 1);

    decoded[12] ^= 0xFFU;
    assert(!tb_vm_load(&vm, decoded, decoded_len));
    printf("TB_VM_C_SMOKE_OK\n");
    return 0;
}
