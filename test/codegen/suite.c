#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

uint32_t tb_check_flash_budget(uint64_t used_bytes, uint64_t limit_bytes) {
    return used_bytes <= limit_bytes ? 0u : 1u;
}

uint32_t tb_check_sram_budget(uint64_t used_bytes, uint64_t limit_bytes) {
    return used_bytes <= limit_bytes ? 0u : 1u;
}

uint32_t tb_is_high_memory(uint64_t used_bytes, uint64_t limit_bytes, uint64_t threshold_pct) {
    if (limit_bytes == 0u) {
        return 1u;
    }
    if (used_bytes >= limit_bytes) {
        return 1u;
    }
    uint64_t scaled = used_bytes / limit_bytes;
    uint64_t rem = used_bytes % limit_bytes;
    uint64_t pct = scaled * 100u + (rem * 100u) / limit_bytes;
    return pct >= threshold_pct ? 1u : 0u;
}

uint32_t tb_check_pin_overvoltage(uint32_t voltage_mv, uint32_t logic_voltage_mv) {
    return voltage_mv > logic_voltage_mv ? 1u : 0u;
}

int64_t tb_memory_delta(uint64_t current_bytes, uint64_t previous_bytes) {
    if (current_bytes >= previous_bytes) {
        uint64_t diff = current_bytes - previous_bytes;
        return diff > (uint64_t)INT64_MAX ? INT64_MAX : (int64_t)diff;
    }
    uint64_t diff = previous_bytes - current_bytes;
    return diff > (uint64_t)INT64_MAX ? INT64_MIN : -(int64_t)diff;
}

uint64_t tb_board_flash_limit(uint32_t board_index) {
    switch (board_index) {
        case 0u: return 32256ull;
        case 1u: return 253952ull;
        case 2u: return 30720ull;
        case 3u: return 28672ull;
        case 4u: return 524288ull;
        case 5u: return 262144ull;
        case 6u: return 262144ull;
        case 7u: return 4194304ull;
        case 8u: return 4194304ull;
        case 9u: return 8388608ull;
        case 10u: return 4194304ull;
        case 11u: return 4194304ull;
        case 12u: return 2097152ull;
        case 13u: return 2097152ull;
        case 14u: return 65536ull;
        case 15u: return 524288ull;
        case 16u: return 524288ull;
        case 17u: return 1048576ull;
        case 18u: return 8388608ull;
        case 19u: return 8192ull;
        default: return 0ull;
    }
}

uint16_t tb_crc16_ccitt(const uint8_t *data, size_t len) {
    uint16_t crc = 0xFFFFu;
    for (size_t i = 0; i < len; ++i) {
        crc ^= (uint16_t)((uint16_t)data[i] << 8);
        for (int b = 0; b < 8; ++b) {
            if ((crc & 0x8000u) != 0u) {
                crc = (uint16_t)((crc << 1) ^ 0x1021u);
            } else {
                crc = (uint16_t)(crc << 1);
            }
        }
    }
    return crc;
}
