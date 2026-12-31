import type { Locale } from "@/data/content";
import { FAQ_ITEMS } from "@/data/marketing";

export const SITE_ORIGIN = "https://tinyblood-docs.pages.dev";
export const REPO_URL = "https://github.com/ctkqiang/tinyblood";
export const GITLAB_REPO_URL = "https://gitlab.com/ctkqiang/tinyblood";
export const GITEE_REPO_URL = "https://gitee.com/ctkqiang/tinyblood";
export const GITEA_REPO_URL = "https://gitea.com/ctkqiang/tinyblood";
export const OG_IMAGE_URL = `${SITE_ORIGIN}/images/og-card.jpg?v=2`;

interface SeoLocaleMeta {
  title: string;
  socialTitle: string;
  socialDescription: string;
  description: string;
  keywords: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  imageAlt: string;
  canonicalUrl: string;
  howToName: string;
  howToSteps: Array<{ name: string; text: string }>;
  featureList: string[];
}

export const SEO_META: Record<Locale, SeoLocaleMeta> = {
  zh: {
    title: "Blood 编程语言嵌入式系统与单片机固件开发包 — TinyBlood | ESP32 / Arduino / STM32 / Pico",
    socialTitle: "TinyBlood — Blood 嵌入式固件与硬件 SDK",
    socialDescription:
      "20 款开发板与 35 个固件示例：逐行 SRAM/Flash 分析、CH340/CH343/FTDI 自动芯片识别烧录、tinyblood.ui 屏幕 UI 与纯 Blood C 头文件互操作。",
    description:
      "想用 Blood 编程语言开发嵌入式系统、单片机固件或底层硬件？TinyBlood（github.com/ctkqiang/tinyblood）是面向 Blood 语言的开源嵌入式开发包：内置 20 款开发板规格、35 个可运行固件示例、逐行 SRAM/Flash 内存分析、硬件电压/PIO/PID 表、烧录前溢出与过压拦截、tinyblood.ui 屏幕 UI、C 头文件互操作与浏览器 WebSerial 自动识别烧录（支持 Windows / macOS / Linux / Android Termux）。",
    keywords:
      "Blood编程语言嵌入式系统,Blood语言固件开发,Blood底层硬件开发,TinyBlood,嵌入式开发,单片机固件,ESP32,ESP32-S3,ESP8266,LILYGO T-Deck,M5Stack C1,Arduino,STM32,Raspberry Pi Pico,Adafruit,Teensy,CH340,CH343,FTDI,Termux串口烧录,C头文件互操作,tinyblood.ui,WebSerial烧录,串口监视器,热重载,内存分析,过压告警,AI Agent Skills,开源嵌入式工具链",
    ogLocale: "zh_CN",
    ogLocaleAlternate: "en_US",
    imageAlt: "TinyBlood 嵌入式 Blood 固件开发包硬件展示图",
    canonicalUrl: `${SITE_ORIGIN}/?lang=zh`,
    howToName: "如何安装 TinyBlood 并开始编写嵌入式 Blood 固件",
    howToSteps: [
      {
        name: "检查 Blood CLI 环境",
        text: "在终端运行 blood --help 确认 Blood 编译器工具链可用，无需手动安装 LLVM 或 Arduino IDE。",
      },
      {
        name: "添加 TinyBlood 包依赖",
        text: "运行 blood new my-firmware 并执行 blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi 与 blood pkg lock。",
      },
      {
        name: "校验类型与内置硬件模拟测试",
        text: "执行 blood check、blood test 与 blood lint，验证所有权、硬件基线与容量溢出守卫。",
      },
      {
        name: "编写固件入口或通过 WebSerial 烧录演示",
        text: "调用 tinyblood.monitor.MonitorSession 记录逐行内存与引脚电压，或直接在浏览器使用 WebSerial 烧录 20 款官方演示固件。",
      },
    ],
    featureList: [
      "内置 20 款开发板精确 SRAM、Flash、逻辑耐压与电流规格",
      "逐行 SRAM/Flash 内存占用与正负字节增量分析",
      "硬件工程师实时引脚/PIO/PID/电压/电流表视图",
      "烧录前 20MB 闪存溢出与 3.3V 引脚过压源码级拦截",
      "r 热重载与 Shift+R 热重启交互式串口监视器",
      "浏览器 WebSerial (esptool-js) 一键烧录 20 个官方示例固件",
      "支持 11 款主流 AI 编程智能体的双语 Agent Skills",
    ],
  },
  en: {
    title: "Blood Programming Language Embedded Systems & Firmware SDK — TinyBlood | ESP32, Arduino, STM32 & Pico",
    socialTitle: "TinyBlood — Embedded Firmware SDK for Blood",
    socialDescription:
      "20 boards & 35 /demo firmwares (ESP32-S3, LILYGO T-Deck, M5Stack C1, Arduino, STM32, Pico): tinyblood.ui screen UI, C header interop, and USB auto-detect WebSerial flashing.",
    description:
      "Code embedded systems, microcontroller firmware, and low-level hardware in the Blood programming language using TinyBlood (github.com/ctkqiang/tinyblood). Install one package for 20 board guard profiles, 35 runnable /demo firmwares (including LILYGO T-Deck & M5Stack C1), per-line SRAM/Flash profiling, pin/voltage/PIO/PID telemetry tables, pure-Blood tinyblood.ui screen UI, C header interop, and USB auto-detect WebSerial flashing across Windows, macOS, Linux, and Android Termux.",
    keywords:
      "Blood programming language embedded systems,Blood language firmware,low-level hardware in Blood,TinyBlood,embedded firmware,microcontroller SDK,TinyGo alternative,ESP32,ESP32-S3,ESP8266,LILYGO T-Deck,M5Stack C1,Arduino,STM32,Raspberry Pi Pico,Adafruit Feather,Teensy,CH340,CH343,FTDI,Termux USB flasher,C header interop,tinyblood.ui,WebSerial flasher,esptool-js,serial monitor,hot reload,SRAM profiler,over-voltage guard,AI Agent Skills",
    ogLocale: "en_US",
    ogLocaleAlternate: "zh_CN",
    imageAlt: "TinyBlood embedded Blood firmware package hardware showcase",
    canonicalUrl: `${SITE_ORIGIN}/?lang=en`,
    howToName: "How to install TinyBlood and build embedded Blood firmware",
    howToSteps: [
      {
        name: "Verify Blood CLI",
        text: "Run blood --help in your shell to confirm the Blood toolchain is ready with zero manual LLVM or Arduino IDE setup.",
      },
      {
        name: "Install the TinyBlood Package",
        text: "Create a Blood project and run blood pkg add github:ctkqiang/tinyblood@v0.1.0 --allow-ffi followed by blood pkg lock.",
      },
      {
        name: "Validate Types and Hardware Guards",
        text: "Execute blood check, blood test, and blood lint to verify ownership, memory budgets, and simulated hardware suites.",
      },
      {
        name: "Run Firmware or Flash via WebSerial",
        text: "Use tinyblood.monitor.MonitorSession for live telemetry and hot reload, or flash any of the 20 official /demo firmwares straight from your browser.",
      },
    ],
    featureList: [
      "20 built-in microcontroller profiles with exact SRAM, Flash, voltage, and current limits",
      "Per-line SRAM and Flash byte-delta memory profiler with hotspot detection",
      "Hardware-engineer real-time PIN, PIO/peripheral, PID, voltage, and current table view",
      "Pre-flash overflow blocking and electrical over-voltage pin diagnostics with file:line pointers",
      "Interactive serial monitor with r hot reload and Shift+R hot restart shortcuts",
      "Browser WebSerial (esptool-js) firmware installer and live serial console for 20 /demo projects",
      "Standards-compliant bilingual AI Agent Skills for 11 coding harnesses",
    ],
  },
};

function upsertMeta(attr: "name" | "property" | "itemprop", key: string, content: string): void {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string): void {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function buildStructuredDataGraph(locale: Locale): Record<string, unknown> {
  const meta = SEO_META[locale];
  const langTag = locale === "zh" ? "zh-CN" : "en";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: "TinyBlood",
        inLanguage: ["zh-CN", "en"],
        description: meta.description,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_ORIGIN}/#software`,
        name: "TinyBlood",
        url: meta.canonicalUrl,
        image: OG_IMAGE_URL,
        screenshot: `${SITE_ORIGIN}/images/hero-workbench.jpg`,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "Embedded Firmware Engineering Toolkit",
        operatingSystem: "macOS, Linux, Windows, Android (Termux)",
        softwareVersion: "0.1.0",
        inLanguage: langTag,
        description: meta.description,
        featureList: meta.featureList,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        downloadUrl: `${REPO_URL}/releases`,
        codeRepository: REPO_URL,
        sameAs: [REPO_URL, GITLAB_REPO_URL, GITEE_REPO_URL, GITEA_REPO_URL],
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${SITE_ORIGIN}/#source`,
        name: "TinyBlood",
        codeRepository: REPO_URL,
        sameAs: [REPO_URL, GITLAB_REPO_URL, GITEE_REPO_URL, GITEA_REPO_URL],
        programmingLanguage: "Blood",
        targetProduct: {
          "@id": `${SITE_ORIGIN}/#software`,
        },
        description: meta.description,
      },
      {
        "@type": "HowTo",
        "@id": `${SITE_ORIGIN}/#howto`,
        name: meta.howToName,
        inLanguage: langTag,
        step: meta.howToSteps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.name,
          text: step.text,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_ORIGIN}/#faq`,
        inLanguage: langTag,
        mainEntity: FAQ_ITEMS.map((item) => {
          const base = locale === "zh" ? item.aZh : item.aEn;
          const points = locale === "zh" ? item.pointsZh : item.pointsEn;
          const fullAnswer =
            points && points.length > 0 ? `${base} ${points.join(" ")}` : base;
          return {
            "@type": "Question",
            name: locale === "zh" ? item.qZh : item.qEn,
            acceptedAnswer: {
              "@type": "Answer",
              text: fullAnswer,
            },
          };
        }),
      },
    ],
  };
}

export function syncDocumentSeo(locale: Locale): void {
  if (typeof document === "undefined") return;
  const meta = SEO_META[locale];
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  document.title = meta.title;

  upsertMeta("name", "description", meta.description);
  upsertMeta("name", "keywords", meta.keywords);
  upsertMeta("property", "og:title", meta.socialTitle);
  upsertMeta("property", "og:description", meta.socialDescription);
  upsertMeta("property", "og:url", meta.canonicalUrl);
  upsertMeta("property", "og:locale", meta.ogLocale);
  upsertMeta("property", "og:locale:alternate", meta.ogLocaleAlternate);
  upsertMeta("property", "og:image", OG_IMAGE_URL);
  upsertMeta("property", "og:image:url", OG_IMAGE_URL);
  upsertMeta("property", "og:image:secure_url", OG_IMAGE_URL);
  upsertMeta("property", "og:image:type", "image/jpeg");
  upsertMeta("property", "og:image:alt", meta.imageAlt);
  upsertMeta("name", "twitter:site", "@nezha_cyber");
  upsertMeta("name", "twitter:creator", "@nezha_cyber");
  upsertMeta("name", "twitter:url", meta.canonicalUrl);
  upsertMeta("name", "twitter:title", meta.socialTitle);
  upsertMeta("name", "twitter:description", meta.socialDescription);
  upsertMeta("name", "twitter:image", OG_IMAGE_URL);
  upsertMeta("name", "twitter:image:src", OG_IMAGE_URL);
  upsertMeta("name", "twitter:image:alt", meta.imageAlt);
  upsertMeta("itemprop", "name", meta.socialTitle);
  upsertMeta("itemprop", "description", meta.socialDescription);
  upsertMeta("itemprop", "image", OG_IMAGE_URL);

  upsertLink("canonical", meta.canonicalUrl);

  let script = document.getElementById("tinyblood-jsonld");
  if (!script) {
    script = document.createElement("script");
    script.id = "tinyblood-jsonld";
    script.setAttribute("type", "application/ld+json");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(buildStructuredDataGraph(locale));
}
