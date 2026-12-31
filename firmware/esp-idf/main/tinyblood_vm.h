#ifndef TINYBLOOD_VM_H
#define TINYBLOOD_VM_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>

#define TB_VM_MAX_IMAGE_BYTES 4108U
#define TB_VM_MAX_CODE_BYTES 4096U

#define TB_OP_NOP 0x00U
#define TB_OP_GPIO_MODE 0x01U
#define TB_OP_GPIO_WRITE 0x02U
#define TB_OP_GPIO_TOGGLE 0x03U
#define TB_OP_PWM_WRITE 0x04U
#define TB_OP_SLEEP_MS 0x05U
#define TB_OP_LOG_TEXT 0x06U
#define TB_OP_UI_CLEAR 0x07U
#define TB_OP_UI_TEXT 0x08U
#define TB_OP_WIFI_SCAN 0x09U
#define TB_OP_LOOP_FOREVER 0x0AU
#define TB_OP_HALT 0xFFU

typedef struct {
    void (*gpio_mode)(uint8_t pin, uint8_t mode);
    void (*gpio_write)(uint8_t pin, uint8_t level);
    void (*pwm_write)(uint8_t pin, uint8_t duty_pct);
    void (*sleep_ms)(uint16_t ms);
    void (*log_text)(const char *text, size_t len);
    void (*ui_clear)(uint16_t rgb565);
    void (*ui_text)(uint16_t x, uint16_t y, uint16_t rgb565, const char *text, size_t len);
    void (*wifi_scan)(void);
} tb_vm_hal_t;

typedef struct {
    bool loaded;
    bool halted;
    uint8_t board_id;
    uint16_t instruction_count;
    uint16_t code_len;
    uint16_t crc16;
    uint16_t pc;
    uint8_t pin_state[64];
    uint8_t image[TB_VM_MAX_IMAGE_BYTES];
    size_t image_len;
} tb_vm_state_t;

static inline uint16_t tb_vm_read_u16_le(const uint8_t *p) {
    return (uint16_t)((uint16_t)p[0] | ((uint16_t)p[1] << 8U));
}

static inline uint16_t tb_vm_crc16_ccitt(const uint8_t *data, size_t len) {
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

static inline bool tb_vm_verify_image(const uint8_t *img, size_t len, uint16_t *out_crc) {
    if (img == NULL || len < 12U || len > TB_VM_MAX_IMAGE_BYTES) {
        return false;
    }
    if (img[0] != 'T' || img[1] != 'B' || img[2] != 'B' || img[3] != '1' || img[4] != 1U) {
        return false;
    }
    uint16_t code_len = tb_vm_read_u16_le(img + 8U);
    if ((size_t)code_len + 12U != len || code_len > TB_VM_MAX_CODE_BYTES) {
        return false;
    }
    uint16_t expected = tb_vm_read_u16_le(img + 10U);
    uint8_t check_buf[TB_VM_MAX_IMAGE_BYTES];
    memcpy(check_buf, img, 10U);
    if (code_len > 0U) {
        memcpy(check_buf + 10U, img + 12U, code_len);
    }
    uint16_t actual = tb_vm_crc16_ccitt(check_buf, 10U + (size_t)code_len);
    if (actual != expected) {
        return false;
    }
    if (out_crc != NULL) {
        *out_crc = actual;
    }
    return true;
}

static inline bool tb_vm_load(tb_vm_state_t *vm, const uint8_t *img, size_t len) {
    uint16_t crc = 0;
    if (vm == NULL || !tb_vm_verify_image(img, len, &crc)) {
        return false;
    }
    memset(vm, 0, sizeof(*vm));
    memcpy(vm->image, img, len);
    vm->image_len = len;
    vm->board_id = img[5];
    vm->instruction_count = tb_vm_read_u16_le(img + 6U);
    vm->code_len = tb_vm_read_u16_le(img + 8U);
    vm->crc16 = crc;
    vm->pc = 0U;
    vm->loaded = true;
    vm->halted = false;
    return true;
}

static inline int tb_vm_hex_nibble(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'A' && c <= 'F') return c - 'A' + 10;
    if (c >= 'a' && c <= 'f') return c - 'a' + 10;
    return -1;
}

static inline size_t tb_vm_decode_hex_line(const char *line, uint8_t *out, size_t cap) {
    if (line == NULL || strncmp(line, "@TBVM ", 6U) != 0) {
        return 0U;
    }
    const char *p = line + 6;
    while (*p == ' ') p++;
    int l0 = tb_vm_hex_nibble(p[0]);
    int l1 = tb_vm_hex_nibble(p[1]);
    int l2 = tb_vm_hex_nibble(p[2]);
    int l3 = tb_vm_hex_nibble(p[3]);
    if (l0 < 0 || l1 < 0 || l2 < 0 || l3 < 0) {
        return 0U;
    }
    size_t declared = (size_t)((l0 << 12) | (l1 << 8) | (l2 << 4) | l3);
    if (declared < 12U || declared > cap) {
        return 0U;
    }
    p += 4;
    while (*p == ' ') p++;
    for (size_t i = 0; i < declared; i++) {
        int hi = tb_vm_hex_nibble(p[i * 2U]);
        int lo = tb_vm_hex_nibble(p[i * 2U + 1U]);
        if (hi < 0 || lo < 0) {
            return 0U;
        }
        out[i] = (uint8_t)((hi << 4) | lo);
    }
    return declared;
}

static inline bool tb_vm_step(tb_vm_state_t *vm, const tb_vm_hal_t *hal) {
    if (vm == NULL || hal == NULL || !vm->loaded || vm->halted || vm->pc >= vm->code_len) {
        return false;
    }
    const uint8_t *code = vm->image + 12U;
    uint8_t op = code[vm->pc++];
    switch (op) {
        case TB_OP_NOP:
            return true;
        case TB_OP_GPIO_MODE: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint8_t pin = code[vm->pc++];
            uint8_t mode = code[vm->pc++];
            if (hal->gpio_mode != NULL) hal->gpio_mode(pin, mode);
            return true;
        }
        case TB_OP_GPIO_WRITE: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint8_t pin = code[vm->pc++];
            uint8_t lvl = code[vm->pc++];
            if (pin < 64U) vm->pin_state[pin] = lvl ? 1U : 0U;
            if (hal->gpio_write != NULL) hal->gpio_write(pin, lvl ? 1U : 0U);
            return true;
        }
        case TB_OP_GPIO_TOGGLE: {
            if ((size_t)vm->pc + 1U > vm->code_len) { vm->halted = true; return false; }
            uint8_t pin = code[vm->pc++];
            uint8_t next = 1U;
            if (pin < 64U) {
                vm->pin_state[pin] = vm->pin_state[pin] ? 0U : 1U;
                next = vm->pin_state[pin];
            }
            if (hal->gpio_write != NULL) hal->gpio_write(pin, next);
            return true;
        }
        case TB_OP_PWM_WRITE: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint8_t pin = code[vm->pc++];
            uint8_t duty = code[vm->pc++];
            if (hal->pwm_write != NULL) hal->pwm_write(pin, duty);
            return true;
        }
        case TB_OP_SLEEP_MS: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint16_t ms = tb_vm_read_u16_le(code + vm->pc);
            vm->pc = (uint16_t)(vm->pc + 2U);
            if (hal->sleep_ms != NULL) hal->sleep_ms(ms);
            return true;
        }
        case TB_OP_LOG_TEXT: {
            if ((size_t)vm->pc + 1U > vm->code_len) { vm->halted = true; return false; }
            uint8_t n = code[vm->pc++];
            if ((size_t)vm->pc + (size_t)n > vm->code_len) { vm->halted = true; return false; }
            if (hal->log_text != NULL) hal->log_text((const char *)(code + vm->pc), n);
            vm->pc = (uint16_t)(vm->pc + n);
            return true;
        }
        case TB_OP_UI_CLEAR: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint16_t color = tb_vm_read_u16_le(code + vm->pc);
            vm->pc = (uint16_t)(vm->pc + 2U);
            if (hal->ui_clear != NULL) hal->ui_clear(color);
            return true;
        }
        case TB_OP_UI_TEXT: {
            if ((size_t)vm->pc + 7U > vm->code_len) { vm->halted = true; return false; }
            uint16_t x = tb_vm_read_u16_le(code + vm->pc);
            uint16_t y = tb_vm_read_u16_le(code + vm->pc + 2U);
            uint16_t color = tb_vm_read_u16_le(code + vm->pc + 4U);
            uint8_t n = code[vm->pc + 6U];
            vm->pc = (uint16_t)(vm->pc + 7U);
            if ((size_t)vm->pc + (size_t)n > vm->code_len) { vm->halted = true; return false; }
            if (hal->ui_text != NULL) hal->ui_text(x, y, color, (const char *)(code + vm->pc), n);
            vm->pc = (uint16_t)(vm->pc + n);
            return true;
        }
        case TB_OP_WIFI_SCAN:
            if (hal->wifi_scan != NULL) hal->wifi_scan();
            return true;
        case TB_OP_LOOP_FOREVER: {
            if ((size_t)vm->pc + 2U > vm->code_len) { vm->halted = true; return false; }
            uint16_t target = tb_vm_read_u16_le(code + vm->pc);
            if (target < vm->code_len) {
                vm->pc = target;
                if (hal->sleep_ms != NULL) hal->sleep_ms(10U);
                return true;
            }
            vm->halted = true;
            return false;
        }
        case TB_OP_HALT:
        default:
            vm->halted = true;
            return false;
    }
}

#endif
