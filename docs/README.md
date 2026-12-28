# TinyBlood 文档与演示运行指南

> 默认语言：**中文** ｜ English documentation: [README.en.md](./README.en.md)

本目录包含 TinyBlood 的静态文档站点源码（React + TypeScript + Vite + Tailwind CSS + shadcn/ui），可直接构建并部署到 **GitHub Pages** 或 **AWS S3**。

## 1. 环境要求

- Blood 工具链（`blood check` / `blood test` / `blood run`）
- Node.js 20+（仅用于本地预览或构建静态文档站点）

## 2. 测试并运行 ESP8266 WiFi 扫描器演示

在仓库根目录依次执行：

```bash
blood check
blood test
blood lint
```

运行 ESP8266 2.4GHz WiFi 扫描器演示：

```bash
blood run tinyblood.demo.esp8266_wifi_scanner.main
```

运行默认控制器监视器演示：

```bash
blood run
```

## 3. 监视器交互快捷键（Flutter 风格）

| 快捷键 | 动作 | 说明 |
|---|---|---|
| `r` | 热重载（Hot Reload） | 增量同步固件更新到设备，保留日志历史 |
| `R` (`Shift+R`) | 热重启（Hot Restart） | 全量重编并烧录固件，重置监视器状态 |
| `t` | 硬件遥测表格视图 | 展示引脚、PIO/外设、PID、电压、电流、信号、内存与源码位置 |
| `m` | 固件内存汇总报告 | 统计总行数、峰值 SRAM / Flash 与最高内存消耗行 |
| `l` | 语言切换 | 中文（默认）与 English 实时切换 |
| `c` | 清屏 | 清空当前日志缓冲 |
| `h` | 帮助 | 打印快捷键列表 |
| `q` | 退出 | 结束串口监视器会话 |

## 4. 本地预览与静态构建（GitHub Pages / AWS S3）

```bash
cd docs
npm install
npm run dev
```

构建生产静态产物到 `docs/dist/`（已配置相对路径 `base: "./"`，兼容任意子路径和对象存储）：

```bash
cd docs
npm run build
```

部署到 AWS S3 示例：

```bash
aws s3 sync docs/dist s3://<your-bucket-name> --delete
```
