import { API_I18N_DOCS } from "@/data/apiI18n";
import { API_LOGGER_DOCS } from "@/data/apiLogger";
import { API_MONITOR_DOCS } from "@/data/apiMonitor";
import { API_UI_DOCS } from "@/data/apiUi";
import type { ApiDocItem, ApiNamespaceId } from "@/data/apiTypes";

export const API_NAMESPACES: Array<{
  id: ApiNamespaceId;
  descZh: string;
  descEn: string;
}> = [
  {
    id: "tinyblood.monitor",
    descZh: "串口监视器会话、20 款开发板规格、硬件烧录服务抽象与事件模型",
    descEn: "Serial monitor session, 20 board specs, Uploader/SerialPort services, and events",
  },
  {
    id: "tinyblood.logger",
    descZh: "逐行内存占用分析、热点行报告、容量溢出与引脚过压源码诊断、硬件表视图",
    descEn: "Per-line memory profiler, hotspot reports, overflow/over-voltage diagnostics, and hardware table",
  },
  {
    id: "tinyblood.ui",
    descZh: "Material 风格低内存声明式嵌入式屏幕 UI、自动浅/深色主题、空闲调暗与 16 行条带渲染管线",
    descEn: "Material-style low-RAM declarative embedded screen UI, auto light/dark theme, idle dimmer, and strip renderer",
  },
  {
    id: "tinyblood.i18n",
    descZh: "默认中文、辅助英文的强类型双语消息词条与运行时切换函数",
    descEn: "Chinese-default, English-secondary typed message catalog and locale helpers",
  },
];

export const ALL_API_DOCS: ApiDocItem[] = [
  ...API_MONITOR_DOCS,
  ...API_LOGGER_DOCS,
  ...API_UI_DOCS,
  ...API_I18N_DOCS,
];
