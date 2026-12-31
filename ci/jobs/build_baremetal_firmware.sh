#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUTPUT_DIR="${OUTPUT_DIR:-${ROOT_DIR}/firmware/dist}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

mkdir -p "${OUTPUT_DIR}"

command -v avr-gcc >/dev/null 2>&1 || {
  echo "avr-gcc not found; install gcc-avr binutils-avr avr-libc." >&2
  exit 1
}
command -v arm-none-eabi-gcc >/dev/null 2>&1 || {
  echo "arm-none-eabi-gcc not found; install gcc-arm-none-eabi binutils-arm-none-eabi." >&2
  exit 1
}

build_avr() {
  local demo_id="$1"
  local mcu="$2"
  local f_cpu="$3"
  local baud="$4"
  local board_name="$5"
  local elf="${TMP_DIR}/${demo_id}.elf"

  echo "==> Building AVR ${demo_id} (${mcu})"
  avr-gcc -Os -std=c11 -Wall -Wextra -Werror \
    -mmcu="${mcu}" -DF_CPU="${f_cpu}UL" \
    -DTINYBLOOD_DEMO_ID_STR="\"${demo_id}\"" \
    -DTINYBLOOD_BOARD_NAME_STR="\"${board_name}\"" \
    -DTINYBLOOD_BAUD="${baud}UL" \
    "${ROOT_DIR}/firmware/avr/tinyblood_avr.c" \
    -o "${elf}"
  avr-objcopy -O ihex -R .eeprom "${elf}" "${OUTPUT_DIR}/${demo_id}.hex"
  avr-objcopy -O binary -R .eeprom "${elf}" "${OUTPUT_DIR}/${demo_id}.bin"
}

build_arm() {
  local demo_id="$1"
  local cpu="$2"
  local flash_origin="$3"
  local flash_len="$4"
  local ram_origin="$5"
  local ram_len="$6"
  local board_name="$7"
  local extra_def="$8"
  local uf2_family="$9"

  local ld="${TMP_DIR}/${demo_id}.ld"
  local elf="${TMP_DIR}/${demo_id}.elf"
  local bin="${OUTPUT_DIR}/${demo_id}.bin"

  sed \
    -e "s/__FLASH_ORIGIN__/${flash_origin}/g" \
    -e "s/__FLASH_LENGTH__/${flash_len}/g" \
    -e "s/__RAM_ORIGIN__/${ram_origin}/g" \
    -e "s/__RAM_LENGTH__/${ram_len}/g" \
    "${ROOT_DIR}/firmware/arm/linker.ld.in" > "${ld}"

  echo "==> Building ARM ${demo_id} (${cpu}, flash=${flash_origin})"
  local extra_flags=()
  if [ -n "${extra_def}" ]; then
    extra_flags+=("-D${extra_def}=1")
  fi

  arm-none-eabi-gcc -Os -std=c11 -Wall -Wextra -Werror \
    -mcpu="${cpu}" -mthumb -ffreestanding -nostdlib \
    -ffunction-sections -fdata-sections -Wl,--gc-sections \
    -T "${ld}" \
    -DTINYBLOOD_DEMO_ID_STR="\"${demo_id}\"" \
    -DTINYBLOOD_BOARD_NAME_STR="\"${board_name}\"" \
    -DTINYBLOOD_SRAM_BYTES="${ram_len}U" \
    -DTINYBLOOD_FLASH_BYTES="${flash_len}U" \
    "${extra_flags[@]}" \
    "${ROOT_DIR}/firmware/arm/tinyblood_arm.c" \
    -o "${elf}"

  arm-none-eabi-objcopy -O binary "${elf}" "${bin}"
  arm-none-eabi-objcopy -O ihex "${elf}" "${OUTPUT_DIR}/${demo_id}.hex"

  if [ -n "${uf2_family}" ]; then
    python3 "${ROOT_DIR}/ci/jobs/bin_to_uf2.py" "${bin}" "${OUTPUT_DIR}/${demo_id}.uf2" \
      --base "${flash_origin}" --family "${uf2_family}"
  fi
}

build_avr "arduino_uno_blink_relay" "atmega328p" "16000000" "9600" "Arduino Uno"
build_avr "arduino_uno_modbus_rs485" "atmega328p" "16000000" "9600" "Arduino Uno"
build_avr "arduino_mega_cnc_stepper" "atmega2560" "16000000" "115200" "Arduino Mega 2560"
build_avr "arduino_nano_ultrasonic_radar" "atmega328p" "16000000" "9600" "Arduino Nano"
build_avr "arduino_leonardo_usb_macropad" "atmega32u4" "16000000" "115200" "Arduino Leonardo"
build_avr "attiny85_sleep_thermometer" "attiny85" "8000000" "9600" "ATtiny85"

build_arm "arduino_due_dac_waveform" "cortex-m3" "0x00080000" "524288" "0x20070000" "98304" "Arduino Due" "" ""
build_arm "arduino_uno_r4_led_matrix" "cortex-m4" "0x00000000" "262144" "0x20000000" "32768" "Arduino Uno R4" "" ""
build_arm "arduino_mkr_wifi1010_mqtt_env" "cortex-m0plus" "0x00002000" "262144" "0x20000000" "32768" "Arduino MKR WiFi 1010" "" ""
build_arm "raspberry_pi_pico_pio_neopixel" "cortex-m0plus" "0x10000000" "2097152" "0x20000000" "270336" "Raspberry Pi Pico" "" "0xE48BFF56"
build_arm "raspberry_pi_pico_w_http_telemetry" "cortex-m0plus" "0x10000000" "2097152" "0x20000000" "270336" "Raspberry Pi Pico W" "" "0xE48BFF56"
build_arm "raspberry_pi_pico_rotary_hid_deck" "cortex-m0plus" "0x10000000" "2097152" "0x20000000" "270336" "Raspberry Pi Pico" "" "0xE48BFF56"
build_arm "stm32f103_can_bus_sniffer" "cortex-m3" "0x08000000" "65536" "0x20000000" "20480" "STM32F103 (Blue Pill)" "TINYBLOOD_STM32F1" ""
build_arm "stm32f411_imu_flight_filter" "cortex-m4" "0x08000000" "524288" "0x20000000" "131072" "STM32F411 (Black Pill)" "TINYBLOOD_STM32F4" ""
build_arm "stm32f411_bms_cell_balancer" "cortex-m4" "0x08000000" "524288" "0x20000000" "131072" "STM32F411 (Black Pill)" "TINYBLOOD_STM32F4" ""
build_arm "adafruit_feather_m4_audio_synth" "cortex-m4" "0x00004000" "524288" "0x20000000" "196608" "Adafruit Feather M4" "" "0x55114460"
build_arm "adafruit_feather_nrf52840_ble_hr" "cortex-m4" "0x00000000" "1048576" "0x20000000" "262144" "Adafruit Feather nRF52840" "" "0xADA52840"
build_arm "teensy41_dsp_audio_fft" "cortex-m7" "0x60000000" "8388608" "0x20000000" "1048576" "Teensy 4.1" "" ""

echo "BUILD_BAREMETAL_FIRMWARE_OK avr=6 arm=12 out=${OUTPUT_DIR}"
