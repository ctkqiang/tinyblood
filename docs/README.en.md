# TinyBlood Documentation & Demo Guide

> Primary documentation (Chinese): [README.md](./README.md)

This directory contains the static documentation website for TinyBlood built with **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**, ready to deploy to **GitHub Pages** or **AWS S3**.

## 1. Prerequisites

- Blood toolchain (`blood check`, `blood test`, `blood run`)
- Node.js 20+ (only required for previewing or building the static docs site)

## 2. Test & Run the ESP8266 WiFi Scanner Demo

From the repository root:

```bash
blood check
blood test
blood lint
```

Launch the ESP8266 2.4GHz WiFi scanner demo:

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

Launch the default serial monitor demo:

```bash
blood run
```

## 3. Interactive Monitor Shortcuts (Flutter-Style)

| Key | Action | Behavior |
|---|---|---|
| `r` | Hot Reload | Incremental firmware sync preserving monitor log history |
| `R` (`Shift+R`) | Hot Restart | Full rebuild and re-upload resetting monitor state |
| `t` | Hardware Table View | Displays PIN, PIO/Peripheral, PID, Voltage, Current, Signal, RAM, and Source Location |
| `m` | Memory Summary | Reports total lines, peak SRAM/Flash, and the heaviest allocating source line |
| `l` | Toggle Language | Switches live between Chinese (default) and English |
| `c` | Clear | Clears log buffer |
| `h` | Help | Prints key command guide |
| `q` | Quit | Stops serial monitor session |

## 4. Preview & Static Build (GitHub Pages / AWS S3)

```bash
cd docs
npm install
npm run dev
```

Build static assets into `docs/dist/` (configured with `base: "./"` for root or subpath hosting):

```bash
cd docs
npm run build
```

Deploy to AWS S3:

```bash
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
