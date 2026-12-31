#include <stdint.h>

#ifndef TINYBLOOD_DEMO_ID_STR
#define TINYBLOOD_DEMO_ID_STR "stm32f411_imu_flight_filter"
#endif

#ifndef TINYBLOOD_BOARD_NAME_STR
#define TINYBLOOD_BOARD_NAME_STR "STM32F411 (Black Pill)"
#endif

#ifndef TINYBLOOD_SRAM_BYTES
#define TINYBLOOD_SRAM_BYTES 131072U
#endif

#ifndef TINYBLOOD_FLASH_BYTES
#define TINYBLOOD_FLASH_BYTES 524288U
#endif

extern uint32_t _estack;
extern uint32_t _sidata;
extern uint32_t _sdata;
extern uint32_t _edata;
extern uint32_t _sbss;
extern uint32_t _ebss;

void Reset_Handler(void);
void Default_Handler(void);

typedef struct {
    char magic[12];
    uint32_t sram_limit;
    uint32_t flash_limit;
    const char *demo_id;
    const char *board_name;
} tinyblood_fw_header_t;

__attribute__((section(".rodata.tinyblood_hdr"), used))
const tinyblood_fw_header_t TINYBLOOD_FW_HDR = {
    "TINYBLOOD01",
    TINYBLOOD_SRAM_BYTES,
    TINYBLOOD_FLASH_BYTES,
    TINYBLOOD_DEMO_ID_STR,
    TINYBLOOD_BOARD_NAME_STR,
};

__attribute__((section(".isr_vector"), used))
const uint32_t g_isr_vectors[16] = {
    (uint32_t)&_estack,
    (uint32_t)Reset_Handler,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
    0U,
    0U,
    0U,
    0U,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
    0U,
    (uint32_t)Default_Handler,
    (uint32_t)Default_Handler,
};

static volatile uint32_t g_heartbeat = 0U;

static void delay_cycles(uint32_t count) {
    for (volatile uint32_t i = 0U; i < count; i++) {
        __asm__ volatile("nop");
    }
}

#if defined(TINYBLOOD_STM32F1)
static void board_led_init(void) {
    volatile uint32_t *rcc_apb2enr = (volatile uint32_t *)0x40021018U;
    volatile uint32_t *gpioc_crh = (volatile uint32_t *)0x40011004U;
    *rcc_apb2enr |= (1U << 4);
    *gpioc_crh &= ~(0xFU << 20);
    *gpioc_crh |= (0x2U << 20);
}

static void board_led_toggle(void) {
    volatile uint32_t *gpioc_odr = (volatile uint32_t *)0x4001100CU;
    *gpioc_odr ^= (1U << 13);
}
#elif defined(TINYBLOOD_STM32F4)
static void board_led_init(void) {
    volatile uint32_t *rcc_ahb1enr = (volatile uint32_t *)0x40023830U;
    volatile uint32_t *gpioc_moder = (volatile uint32_t *)0x40020800U;
    *rcc_ahb1enr |= (1U << 2);
    *gpioc_moder &= ~(0x3U << 26);
    *gpioc_moder |= (0x1U << 26);
}

static void board_led_toggle(void) {
    volatile uint32_t *gpioc_odr = (volatile uint32_t *)0x40020814U;
    *gpioc_odr ^= (1U << 13);
}
#else
static void board_led_init(void) {}
static void board_led_toggle(void) { g_heartbeat++; }
#endif

void Reset_Handler(void) {
    uint32_t *src = &_sidata;
    uint32_t *dst = &_sdata;
    while (dst < &_edata) {
        *dst++ = *src++;
    }
    dst = &_sbss;
    while (dst < &_ebss) {
        *dst++ = 0U;
    }

    board_led_init();
    for (;;) {
        board_led_toggle();
        g_heartbeat += (uint32_t)TINYBLOOD_FW_HDR.magic[0];
        delay_cycles(400000U);
    }
}

void Default_Handler(void) {
    for (;;) {
        __asm__ volatile("nop");
    }
}
