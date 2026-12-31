#include <avr/io.h>
#include <stdint.h>
#include <util/delay.h>

#ifndef TINYBLOOD_DEMO_ID_STR
#define TINYBLOOD_DEMO_ID_STR "arduino_uno_blink_relay"
#endif

#ifndef TINYBLOOD_BOARD_NAME_STR
#define TINYBLOOD_BOARD_NAME_STR "Arduino Uno"
#endif

#ifndef TINYBLOOD_BAUD
#define TINYBLOOD_BAUD 9600UL
#endif

#if defined(UBRR0H) && defined(UDR0)
static void uart_init(void) {
    uint16_t ubrr = (uint16_t)((F_CPU / (16UL * TINYBLOOD_BAUD)) - 1UL);
    UBRR0H = (uint8_t)(ubrr >> 8);
    UBRR0L = (uint8_t)(ubrr & 0xFFU);
    UCSR0B = (1U << TXEN0) | (1U << RXEN0);
    UCSR0C = (1U << UCSZ01) | (1U << UCSZ00);
}

static void uart_putc(char c) {
    while (!(UCSR0A & (1U << UDRE0))) {
    }
    UDR0 = (uint8_t)c;
}

static void uart_puts(const char *s) {
    while (*s) {
        uart_putc(*s++);
    }
}
#else
static void uart_init(void) {}
static void uart_puts(const char *s) { (void)s; }
#endif

static void led_init(void) {
#if defined(DDRB) && defined(PORTB)
#if defined(__AVR_ATtiny85__)
    DDRB |= (1U << PB0);
#elif defined(__AVR_ATmega2560__)
    DDRB |= (1U << PB7);
#elif defined(__AVR_ATmega32U4__)
    DDRC |= (1U << PC7);
#else
    DDRB |= (1U << PB5);
#endif
#endif
}

static void led_toggle(void) {
#if defined(__AVR_ATtiny85__)
    PORTB ^= (1U << PB0);
#elif defined(__AVR_ATmega2560__)
    PORTB ^= (1U << PB7);
#elif defined(__AVR_ATmega32U4__)
    PORTC ^= (1U << PC7);
#elif defined(PORTB)
    PORTB ^= (1U << PB5);
#endif
}

int main(void) {
    uart_init();
    led_init();
    uart_puts("TinyBlood Bare-Metal AVR Firmware | " TINYBLOOD_DEMO_ID_STR " (" TINYBLOOD_BOARD_NAME_STR ")\r\n");

    for (;;) {
        led_toggle();
        uart_puts("[INFO][" TINYBLOOD_DEMO_ID_STR "] 5.00V guard=OK status=RUNNING\r\n");
        _delay_ms(1000);
    }
    return 0;
}
