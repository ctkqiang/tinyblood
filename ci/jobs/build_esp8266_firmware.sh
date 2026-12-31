#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PROJECT_DIR="${ROOT_DIR}/firmware/esp8266-rtos"
OUTPUT_DIR="${OUTPUT_DIR:-${ROOT_DIR}/firmware/dist}"
ESP_WORKDIR="${ESP_WORKDIR:-/tmp/tinyblood-esp8266-sdk}"

mkdir -p "${OUTPUT_DIR}" "${ESP_WORKDIR}"
OUTPUT_DIR="$(cd "${OUTPUT_DIR}" && pwd)"

if [ ! -d "${ESP_WORKDIR}/xtensa-lx106-elf" ]; then
  TOOLCHAIN_TGZ="${ESP_WORKDIR}/xtensa-lx106-elf.tar.gz"
  curl --retry 5 --retry-delay 3 --retry-all-errors -fsSL \
    "https://dl.espressif.com/dl/xtensa-lx106-elf-gcc8_4_0-esp-2020r3-linux-amd64.tar.gz" \
    -o "${TOOLCHAIN_TGZ}"
  tar -xzf "${TOOLCHAIN_TGZ}" -C "${ESP_WORKDIR}"
  rm -f "${TOOLCHAIN_TGZ}"
fi

if [ ! -d "${ESP_WORKDIR}/ESP8266_RTOS_SDK" ]; then
  for attempt in 1 2 3; do
    if git clone --branch v3.4 --depth 1 https://github.com/espressif/ESP8266_RTOS_SDK.git \
      "${ESP_WORKDIR}/ESP8266_RTOS_SDK"; then
      break
    fi
    rm -rf "${ESP_WORKDIR}/ESP8266_RTOS_SDK"
    if [ "${attempt}" -eq 3 ]; then
      echo "Failed to clone ESP8266_RTOS_SDK after 3 attempts" >&2
      exit 1
    fi
    sleep 3
  done
fi

export PATH="${ESP_WORKDIR}/xtensa-lx106-elf/bin:${PATH}"
export IDF_PATH="${ESP_WORKDIR}/ESP8266_RTOS_SDK"

python3 -m pip install --quiet --retries 5 -r "${IDF_PATH}/requirements.txt" "esptool<5"

build_esp8266_demo() {
  local demo_id="$1"
  echo "==> Building ESP8266 ${demo_id}.bin"
  rm -rf "${PROJECT_DIR}/build/main" "${PROJECT_DIR}/build/tinyblood_esp8266.bin" "${PROJECT_DIR}/build/tinyblood_esp8266.elf"
  if [ ! -f "${PROJECT_DIR}/sdkconfig" ]; then
    make -C "${PROJECT_DIR}" PYTHON=python3 defconfig
  fi
  if [ ! -f "${PROJECT_DIR}/build/bootloader/bootloader.bin" ]; then
    make -C "${PROJECT_DIR}" PYTHON=python3 -j1 bootloader
  fi
  if ! make -C "${PROJECT_DIR}" PYTHON=python3 -j"$(nproc)" EXTRA_CFLAGS="-DTINYBLOOD_DEMO_ID=${demo_id}"; then
    echo "Parallel make hit an ESP8266_RTOS_SDK v3.4 dependency race; retrying serially (-j1)..." >&2
    make -C "${PROJECT_DIR}" PYTHON=python3 -j1 EXTRA_CFLAGS="-DTINYBLOOD_DEMO_ID=${demo_id}"
  fi
  local part_bin="${PROJECT_DIR}/build/partitions_singleapp.bin"
  if [ ! -f "${part_bin}" ]; then
    part_bin="$(find "${PROJECT_DIR}/build" -maxdepth 2 -name '*partition*.bin' | head -n 1)"
  fi
  python3 -m esptool --chip esp8266 merge_bin \
    -o "${OUTPUT_DIR}/${demo_id}.bin" \
    --flash_mode dio --flash_freq 40m --flash_size 4MB \
    0x0000 "${PROJECT_DIR}/build/bootloader/bootloader.bin" \
    0x8000 "${part_bin}" \
    0x10000 "${PROJECT_DIR}/build/tinyblood_esp8266.bin"
  ls -lh "${OUTPUT_DIR}/${demo_id}.bin"
}

build_esp8266_demo "esp8266_wifi_scanner"
build_esp8266_demo "esp8266_ir_ac_blaster"

echo "BUILD_ESP8266_FIRMWARE_OK demos=2 out=${OUTPUT_DIR}"
