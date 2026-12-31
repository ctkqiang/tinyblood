#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PROJECT_DIR="${ROOT_DIR}/firmware/esp-idf"
OUTPUT_DIR="${OUTPUT_DIR:-${ROOT_DIR}/firmware/dist}"
TARGET_CHIPS="${TARGET_CHIPS:-esp32,esp32s3,esp32c3,esp32c6}"
MANIFEST_ONLY="${MANIFEST_ONLY:-false}"

mkdir -p "${OUTPUT_DIR}"
OUTPUT_DIR="$(cd "${OUTPUT_DIR}" && pwd)"

if [ "${MANIFEST_ONLY}" != "true" ]; then
  if [ -n "${IDF_PATH:-}" ] && [ -f "${IDF_PATH}/export.sh" ]; then
    # shellcheck disable=SC1091
    source "${IDF_PATH}/export.sh" >/dev/null
  fi

  command -v idf.py >/dev/null 2>&1 || {
    echo "idf.py not found; run inside espressif/idf container." >&2
    exit 1
  }

  build_demo() {
    local chip="$1"
    local demo_id="$2"
    local mode="$3"
    local ui_panel="$4"
    local board_name="$5"
    local src_file="$6"
    local ui_spec="$7"
    local build_dir="${PROJECT_DIR}/build-${chip}"

    echo "==> Building ${demo_id}.bin (${chip}, mode=${mode}, panel=${ui_panel})"
    if [ ! -f "${build_dir}/build.ninja" ]; then
      idf.py -C "${PROJECT_DIR}" -B "${build_dir}" set-target "${chip}"
    fi

    idf.py -C "${PROJECT_DIR}" -B "${build_dir}" \
      -DTINYBLOOD_DEMO_ID="${demo_id}" \
      -DTINYBLOOD_DEMO_MODE="${mode}" \
      -DTINYBLOOD_UI_PANEL="${ui_panel}" \
      -DTINYBLOOD_BOARD_NAME="${board_name}" \
      -DTINYBLOOD_SOURCE_FILE="${src_file}" \
      -DTINYBLOOD_UI_SPEC="${ui_spec}" \
      build

    local out_bin="${OUTPUT_DIR}/${demo_id}.bin"
    (
      cd "${build_dir}"
      python3 -m esptool --chip "${chip}" merge_bin -o "${out_bin}" @flash_args
    )
    ls -lh "${out_bin}"
  }

  IFS=',' read -r -a CHIPS <<< "${TARGET_CHIPS}"
  for chip in "${CHIPS[@]}"; do
    case "${chip}" in
      esp32)
        build_demo "esp32" "m5stack_c1_wifi_analyzer_ui" "1" "1" "M5StickC Plus" "demo/m5stack_c1_wifi_analyzer_ui.blood" "ST7789V2_240x135"
        build_demo "esp32" "m5stack_c1_ussr_anthem_ui" "3" "1" "M5StickC Plus" "demo/m5stack_c1_ussr_anthem_ui.blood" "ST7789V2_240x135+BUZZER"
        build_demo "esp32" "m5stack_c1_webserver_log" "2" "0" "M5StickC Plus" "demo/m5stack_c1_webserver_log.blood" "disabled"
        build_demo "esp32" "esp32_ble_beacon_scanner" "0" "0" "ESP32" "demo/esp32_ble_beacon_scanner.blood" "none"
        build_demo "esp32" "esp32_lora_mesh_node" "0" "0" "ESP32" "demo/esp32_lora_mesh_node.blood" "none"
        ;;
      esp32s3)
        build_demo "esp32s3" "lilygo_tdeck_wifi_analyzer_ui" "1" "2" "LILYGO T-Deck" "demo/lilygo_tdeck_wifi_analyzer_ui.blood" "ST7789_320x240"
        build_demo "esp32s3" "lilygo_tdeck_rickroll_meme_ui" "4" "2" "LILYGO T-Deck" "demo/lilygo_tdeck_rickroll_meme_ui.blood" "ST7789_320x240+MEME"
        build_demo "esp32s3" "lilygo_tdeck_webserver_log" "2" "0" "LILYGO T-Deck" "demo/lilygo_tdeck_webserver_log.blood" "disabled"
        build_demo "esp32s3" "esp32_s3_material_hud" "0" "2" "ESP32-S3 HUD" "demo/esp32_s3_material_hud.blood" "ST7789_320x170"
        build_demo "esp32s3" "esp32_s3_camera_edge_infer" "0" "0" "ESP32-S3" "demo/esp32_s3_camera_edge_infer.blood" "none"
        build_demo "esp32s3" "esp32_s3_i2s_voice_wake" "0" "0" "ESP32-S3" "demo/esp32_s3_i2s_voice_wake.blood" "none"
        ;;
      esp32c3)
        build_demo "esp32c3" "esp32_c3_pwm_motor_pid" "0" "0" "ESP32-C3" "demo/esp32_c3_pwm_motor_pid.blood" "none"
        build_demo "esp32c3" "esp32_c3_oled_i2c_weather" "0" "0" "ESP32-C3" "demo/esp32_c3_oled_i2c_weather.blood" "SSD1306_128x64"
        ;;
      esp32c6)
        build_demo "esp32c6" "esp32_c6_zigbee_smart_plug" "0" "0" "ESP32-C6" "demo/esp32_c6_zigbee_smart_plug.blood" "none"
        build_demo "esp32c6" "esp32_c6_matter_thermostat" "0" "0" "ESP32-C6" "demo/esp32_c6_matter_thermostat.blood" "none"
        ;;
      *)
        echo "Unsupported ESP chip target: ${chip}" >&2
        exit 1
        ;;
    esac
  done
fi

python3 - "${OUTPUT_DIR}" <<'PY'
import hashlib, json, os, pathlib, shutil, sys

out_dir = pathlib.Path(sys.argv[1])
hashed_dir = out_dir / "hashed"
if hashed_dir.exists():
    shutil.rmtree(hashed_dir)
hashed_dir.mkdir(parents=True, exist_ok=True)


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

META = {
    "m5stack_c1_wifi_analyzer_ui": ("esp32", "Esp32", "0x0", "merged", "esptool-js", "esptool.py --chip esp32 write_flash 0x0 m5stack_c1_wifi_analyzer_ui.bin"),
    "m5stack_c1_ussr_anthem_ui": ("esp32", "Esp32", "0x0", "merged", "esptool-js", "esptool.py --chip esp32 write_flash 0x0 m5stack_c1_ussr_anthem_ui.bin"),
    "m5stack_c1_webserver_log": ("esp32", "Esp32", "0x0", "merged", "esptool-js", "esptool.py --chip esp32 write_flash 0x0 m5stack_c1_webserver_log.bin"),
    "esp32_ble_beacon_scanner": ("esp32", "Esp32", "0x0", "merged", "esptool-js", "esptool.py --chip esp32 write_flash 0x0 esp32_ble_beacon_scanner.bin"),
    "esp32_lora_mesh_node": ("esp32", "Esp32", "0x0", "merged", "esptool-js", "esptool.py --chip esp32 write_flash 0x0 esp32_lora_mesh_node.bin"),
    "lilygo_tdeck_wifi_analyzer_ui": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 lilygo_tdeck_wifi_analyzer_ui.bin"),
    "lilygo_tdeck_rickroll_meme_ui": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 lilygo_tdeck_rickroll_meme_ui.bin"),
    "lilygo_tdeck_webserver_log": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 lilygo_tdeck_webserver_log.bin"),
    "esp32_s3_material_hud": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 esp32_s3_material_hud.bin"),
    "esp32_s3_camera_edge_infer": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 esp32_s3_camera_edge_infer.bin"),
    "esp32_s3_i2s_voice_wake": ("esp32s3", "Esp32S3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32s3 write_flash 0x0 esp32_s3_i2s_voice_wake.bin"),
    "esp32_c3_pwm_motor_pid": ("esp32c3", "Esp32C3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32c3 write_flash 0x0 esp32_c3_pwm_motor_pid.bin"),
    "esp32_c3_oled_i2c_weather": ("esp32c3", "Esp32C3", "0x0", "merged", "esptool-js", "esptool.py --chip esp32c3 write_flash 0x0 esp32_c3_oled_i2c_weather.bin"),
    "esp32_c6_zigbee_smart_plug": ("esp32c6", "Esp32C6", "0x0", "merged", "esptool-js", "esptool.py --chip esp32c6 write_flash 0x0 esp32_c6_zigbee_smart_plug.bin"),
    "esp32_c6_matter_thermostat": ("esp32c6", "Esp32C6", "0x0", "merged", "esptool-js", "esptool.py --chip esp32c6 write_flash 0x0 esp32_c6_matter_thermostat.bin"),
    "esp8266_wifi_scanner": ("esp8266", "Esp8266", "0x0", "merged", "esptool-js", "esptool.py --chip esp8266 write_flash 0x0 esp8266_wifi_scanner.bin"),
    "esp8266_ir_ac_blaster": ("esp8266", "Esp8266", "0x0", "merged", "esptool-js", "esptool.py --chip esp8266 write_flash 0x0 esp8266_ir_ac_blaster.bin"),
    "arduino_uno_blink_relay": ("atmega328p", "ArduinoUno", "0x0", "hex", "avrdude", "avrdude -p atmega328p -c arduino -P <PORT> -b 115200 -U flash:w:arduino_uno_blink_relay.hex"),
    "arduino_uno_modbus_rs485": ("atmega328p", "ArduinoUno", "0x0", "hex", "avrdude", "avrdude -p atmega328p -c arduino -P <PORT> -b 115200 -U flash:w:arduino_uno_modbus_rs485.hex"),
    "arduino_mega_cnc_stepper": ("atmega2560", "ArduinoMega", "0x0", "hex", "avrdude", "avrdude -p atmega2560 -c wiring -P <PORT> -b 115200 -D -U flash:w:arduino_mega_cnc_stepper.hex"),
    "arduino_nano_ultrasonic_radar": ("atmega328p", "ArduinoNano", "0x0", "hex", "avrdude", "avrdude -p atmega328p -c arduino -P <PORT> -b 57600 -U flash:w:arduino_nano_ultrasonic_radar.hex"),
    "arduino_leonardo_usb_macropad": ("atmega32u4", "ArduinoLeonardo", "0x0", "hex", "avrdude", "avrdude -p atmega32u4 -c avr109 -P <PORT> -b 57600 -U flash:w:arduino_leonardo_usb_macropad.hex"),
    "attiny85_sleep_thermometer": ("attiny85", "Attiny85", "0x0", "hex", "avrdude", "avrdude -p attiny85 -c usbasp -U flash:w:attiny85_sleep_thermometer.hex"),
    "arduino_due_dac_waveform": ("cortex-m3", "ArduinoDue", "0x00080000", "bin", "bossac", "bossac -p <PORT> -e -w -v -b arduino_due_dac_waveform.bin -R"),
    "arduino_uno_r4_led_matrix": ("cortex-m4", "ArduinoUnoR4", "0x00000000", "bin", "bossac", "bossac -p <PORT> -e -w -v arduino_uno_r4_led_matrix.bin -R"),
    "arduino_mkr_wifi1010_mqtt_env": ("cortex-m0plus", "ArduinoMkrWifi1010", "0x00002000", "bin", "bossac", "bossac -p <PORT> -e -w -v -o 0x2000 arduino_mkr_wifi1010_mqtt_env.bin -R"),
    "raspberry_pi_pico_pio_neopixel": ("rp2040", "RaspberryPiPico", "0x10000000", "uf2", "uf2", "Copy raspberry_pi_pico_pio_neopixel.uf2 to RPI-RP2 USB drive (or picotool load -f)"),
    "raspberry_pi_pico_w_http_telemetry": ("rp2040", "RaspberryPiPicoW", "0x10000000", "uf2", "uf2", "Copy raspberry_pi_pico_w_http_telemetry.uf2 to RPI-RP2 USB drive (or picotool load -f)"),
    "raspberry_pi_pico_rotary_hid_deck": ("rp2040", "RaspberryPiPico", "0x10000000", "uf2", "uf2", "Copy raspberry_pi_pico_rotary_hid_deck.uf2 to RPI-RP2 USB drive (or picotool load -f)"),
    "stm32f103_can_bus_sniffer": ("stm32f103", "Stm32F103", "0x08000000", "bin", "stm32flash", "stm32flash -w stm32f103_can_bus_sniffer.bin -v -g 0x08000000 <PORT>"),
    "stm32f411_imu_flight_filter": ("stm32f411", "Stm32F411", "0x08000000", "bin", "stm32flash", "stm32flash -w stm32f411_imu_flight_filter.bin -v -g 0x08000000 <PORT>"),
    "stm32f411_bms_cell_balancer": ("stm32f411", "Stm32F411", "0x08000000", "bin", "stm32flash", "stm32flash -w stm32f411_bms_cell_balancer.bin -v -g 0x08000000 <PORT>"),
    "adafruit_feather_m4_audio_synth": ("samd51", "AdafruitFeather", "0x00004000", "uf2", "uf2", "Copy adafruit_feather_m4_audio_synth.uf2 to FEATHERBOOT USB drive"),
    "adafruit_feather_nrf52840_ble_hr": ("nrf52840", "AdafruitFeatherNrf52840", "0x00000000", "uf2", "uf2", "Copy adafruit_feather_nrf52840_ble_hr.uf2 to FTHR840BOOT USB drive"),
    "teensy41_dsp_audio_fft": ("imxrt1062", "Teensy41", "0x60000000", "hex", "teensy_loader_cli", "teensy_loader_cli --mcu=TEENSY41 -w teensy41_dsp_audio_fft.hex"),
}

entries = []
for bin_path in sorted(out_dir.glob("*.bin")):
    demo_id = bin_path.stem
    chip, board_key, flash_addr, primary_fmt, method, flash_cmd = META.get(
        demo_id, ("esp32", "Esp32", "0x0", "merged", "esptool-js", "")
    )
    bin_sha = sha256_file(bin_path)
    bin_hashed_name = f"{demo_id}-{bin_sha[:12]}.bin"
    shutil.copy2(bin_path, hashed_dir / bin_hashed_name)
    bin_url = f"./firmware/hashed/{bin_hashed_name}"
    downloads = [{
        "format": "bin",
        "file": bin_path.name,
        "url": bin_url,
        "size_bytes": bin_path.stat().st_size,
        "sha256": bin_sha,
    }]
    for extra_ext in ("uf2", "hex"):
        extra = out_dir / f"{demo_id}.{extra_ext}"
        if extra.is_file():
            extra_sha = sha256_file(extra)
            extra_hashed_name = f"{demo_id}-{extra_sha[:12]}.{extra_ext}"
            shutil.copy2(extra, hashed_dir / extra_hashed_name)
            downloads.append({
                "format": extra_ext,
                "file": extra.name,
                "url": f"./firmware/hashed/{extra_hashed_name}",
                "size_bytes": extra.stat().st_size,
                "sha256": extra_sha,
            })
    entries.append({
        "id": demo_id,
        "binary": bin_path.name,
        "url": bin_url,
        "chip": chip,
        "board_key": board_key,
        "flash_address": flash_addr,
        "image_kind": primary_fmt,
        "flash_method": method,
        "flash_cmd": flash_cmd,
        "size_bytes": bin_path.stat().st_size,
        "sha256": bin_sha,
        "downloads": downloads,
    })

manifest = {
    "build_sha": (os.environ.get("GITHUB_SHA") or os.environ.get("CI_COMMIT_SHA") or "local")[:12],
    "toolchains": [
        "espressif/idf:v5.3.2",
        "espressif/ESP8266_RTOS_SDK:v3.4",
        "gcc-avr",
        "gcc-arm-none-eabi",
    ],
    "binaries": entries,
}
(out_dir / "firmware-manifest.json").write_text(
    json.dumps(manifest, indent=2) + "\n",
    encoding="utf-8",
)
print(f"BUILD_ESP_FIRMWARE_OK binaries={len(entries)} out={out_dir}")
PY
