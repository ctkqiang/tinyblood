# TinyBlood Installation Docs & Interactive Sandbox Playground

> Primary documentation (Chinese): [README.md](./README.md)

This directory contains the static documentation and interactive sandbox site for TinyBlood built with **React + TypeScript + Vite + Tailwind CSS + shadcn/ui**, ready for **GitHub Pages** or **AWS S3**.

## 1. Install TinyBlood

### Prerequisite

Only the Blood CLI is required (no manual LLVM, Arduino IDE, or PlatformIO setup needed to start):

```bash
blood --help
```

### Add TinyBlood to Your Blood Project

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:<owner>/tinyblood@v0.1.0
blood pkg lock
```

Or clone this repository and verify locally:

```bash
blood check
blood test
blood lint
```

## 2. Interactive Sandbox Playground & Built-in Demos

Beneath the installation guide, the docs site embeds a **virtual hardware sandbox** where developers can edit and run Blood firmware code in the browser:

- Switch target boards (`ESP8266`, `ESP32`, `ESP32-C3`, `Arduino Uno`, `Adafruit Feather M4`)
- Load presets including the **ESP8266 WiFi Scanner**, **4.95V Over-Voltage Alert**, and **20MB-on-4MB Flash Overflow Guard**
- Trigger live `r` Hot Reload, `R` Hot Restart, Hardware Engineer Table View, and Memory Summary

To run the real CLI demos locally from the repo root:

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 3. Preview & Static Deploy (GitHub Pages / AWS S3)

```bash
cd docs
npm install
npm run dev
```

Build static files into `docs/dist/` (relative `base: "./"`):

```bash
cd docs
npm run build
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
