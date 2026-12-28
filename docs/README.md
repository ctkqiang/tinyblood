# TinyBlood 安装文档与在线沙盒演练场

> 默认语言：**中文** ｜ English documentation: [README.en.md](./README.en.md)

本目录包含 TinyBlood 的静态文档与交互式沙盒网站（React + TypeScript + Vite + Tailwind CSS + shadcn/ui），支持直接部署至 **GitHub Pages** 或 **AWS S3**。

## 1. 安装 TinyBlood

### 前置条件

仅需安装 Blood CLI（开始编写和测试无需手动安装 LLVM、Arduino IDE 或 PlatformIO）：

```bash
blood --help
```

### 在你的 Blood 项目中添加依赖

从 [GitHub Releases](https://github.com/ctkqiang/tinyblood/releases/latest) 获取最新的 GitHub Actions 发布版本号（文档站点会自动同步最新 `@version`）：

```bash
blood new my-firmware
cd my-firmware
blood pkg add github:ctkqiang/tinyblood@<latest-release>
blood pkg lock
```

或直接克隆本仓库并在本地验证：

```bash
blood check
blood test
blood lint
```

## 2. 在线沙盒演练场与内置演示

文档站点下方内置了 **虚拟硬件沙盒演练场**，用户无需连接真实开发板即可在线编辑 Blood 代码并模拟运行：

- 切换目标开发板（`ESP8266` / `ESP32` / `ESP32-C3` / `Arduino Uno` / `Adafruit Feather M4`）
- 体验 **ESP8266 WiFi 扫描器**、**引脚过压告警（4.95V -> 3.30V）** 与 **20MB 固件写入 4MB Flash 溢出拦截**
- 直接触发 `r` 热重载、`R` 热重启、硬件工程师表视图与内存汇总

如需在本地终端运行完整交互演示：

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
blood run
```

## 3. 本地预览与静态部署（GitHub Pages / AWS S3）

```bash
cd docs
npm install
npm run dev
```

生成生产静态文件到 `docs/dist/`（相对路径 `base: "./"`）：

```bash
cd docs
npm run build
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
