idf_component_register(
    SRCS "tinyblood_firmware.c"
    INCLUDE_DIRS "."
    REQUIRES esp_wifi esp_netif esp_event esp_http_server nvs_flash esp_driver_gpio esp_driver_ledc esp_driver_spi esp_driver_i2c esp_lcd esp_timer spi_flash
)

if(DEFINED TINYBLOOD_DEMO_ID)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_DEMO_ID_STR="${TINYBLOOD_DEMO_ID}")
endif()
if(DEFINED TINYBLOOD_DEMO_MODE)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_DEMO_MODE=${TINYBLOOD_DEMO_MODE})
endif()
if(DEFINED TINYBLOOD_UI_PANEL)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_UI_PANEL=${TINYBLOOD_UI_PANEL})
endif()
if(DEFINED TINYBLOOD_BOARD_NAME)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_BOARD_NAME_STR="${TINYBLOOD_BOARD_NAME}")
endif()
if(DEFINED TINYBLOOD_SOURCE_FILE)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_SOURCE_FILE_STR="${TINYBLOOD_SOURCE_FILE}")
endif()
if(DEFINED TINYBLOOD_UI_SPEC)
    target_compile_definitions(${COMPONENT_LIB} PRIVATE TINYBLOOD_UI_SPEC_STR="${TINYBLOOD_UI_SPEC}")
endif()
