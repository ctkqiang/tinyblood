import rawBaseline from "../../../benchmark/baseline.json";

export interface EngineMetric {
  iterations: number;
  samples: number;
  median_ns_per_op: number;
  min_ns_per_op: number;
  max_ns_per_op: number;
  cv_percent: number;
  ops_per_sec: number;
  checksum: number;
  samples_ns_per_op: number[];
}

export interface BenchmarkBaselinePayload {
  meta: {
    os: string;
    cpu: string;
    cores: number;
    seed: number;
    warmup: number;
    samples: number;
    divisor: number;
  };
  versions: {
    blood: string;
    c: string;
    python: string;
  };
  compile_ms: {
    blood: number;
    c: number;
    python: number;
  };
  equivalence_verified: boolean;
  results: {
    blood: Record<string, EngineMetric>;
    c: Record<string, EngineMetric>;
    python: Record<string, EngineMetric>;
  };
}

export interface BenchmarkCaseMeta {
  id: string;
  labelZh: string;
  labelEn: string;
  scopeZh: string;
  scopeEn: string;
}

export interface EvidenceClaim {
  id: string;
  categoryZh: string;
  categoryEn: string;
  claimZh: string;
  claimEn: string;
  evidenceFile: string;
  evidenceUrl: string;
  verifyCmd: string;
}

export const BENCHMARK_BASELINE = rawBaseline as BenchmarkBaselinePayload;

export const BENCHMARK_CASES: BenchmarkCaseMeta[] = [
  {
    id: "board_spec_lookup",
    labelZh: "20 款开发板规格与内存快照",
    labelEn: "Board Spec & Memory Snapshot",
    scopeZh: "随机遍历 20 款 BoardTarget，计算 SRAM/Flash 占比与剩余字节",
    scopeEn: "Random lookup across all 20 BoardTarget specs and MemorySnapshot math",
  },
  {
    id: "budget_guard_check",
    labelZh: "烧录前溢出与过压守卫",
    labelEn: "Budget & Voltage Guard",
    scopeZh: "混合正常与溢出/过压样本，构造带源码定位的 LineDiagnostic",
    scopeEn: "Mixed valid/overflow Flash/SRAM & over-voltage checks with diagnostics",
  },
  {
    id: "logger_record_format",
    labelZh: "逐行内存日志格式化",
    labelEn: "Per-Line Memory Log Format",
    scopeZh: "写入 LogEntry、计算正负字节差值并格式化 UTF-8 日志行",
    scopeEn: "LogEntry recording, signed byte deltas, and UTF-8 localized log lines",
  },
  {
    id: "hardware_table_render",
    labelZh: "10 列硬件工程师表渲染",
    labelEn: "10-Column Hardware Table Render",
    scopeZh: "交替中/英文渲染 6 引脚 10 列硬件表（含 CJK 全角宽度对齐）",
    scopeEn: "Alternating zh/en 6-pin 10-column table with CJK display-width padding",
  },
  {
    id: "session_event_pipeline",
    labelZh: "事件溯源会话全链路",
    labelEn: "Session Event Pipeline",
    scopeZh: "引脚去重、过压告警、实时时钟日志、热重载事件与热点报告扫描",
    scopeEn: "Pin upsert, over-voltage alert, clocked logs, hot reload & report scan",
  },
  {
    id: "ui_theme_dimmer_tick",
    labelZh: "UI 自动浅深色与 PWM 调暗",
    labelEn: "UI Auto Theme & Dimmer Tick",
    scopeZh: "±25 lux 迟滞、RTC 回退、整数 PWM 调暗、定点 Tween 与 6 款屏幕条带估算",
    scopeEn: "±25 lux hysteresis, RTC fallback, integer PWM dimmer, Tween & 6 presets",
  },
  {
    id: "ui_strip_budget_guard",
    labelZh: "UI 16 行条带 SRAM 预检",
    labelEn: "UI Strip SRAM Budget Guard",
    scopeZh: "跨 20 款开发板与 6 款屏幕预设校验 UI + 固件总 SRAM/Flash 预算",
    scopeEn: "Pre-flash UI + firmware SRAM/Flash budget checks across 20 boards & 6 screens",
  },
  {
    id: "pin_electrical_guard_scan",
    labelZh: "全板引脚电气与冲突扫描",
    labelEn: "Pin Electrical & Conflict Scan",
    scopeZh: "联合检测过压、max_current_ma 过流、ESP32 GPIO34–39 仅输入脚与模式冲突",
    scopeEn: "Over-voltage, max_current_ma over-current, ESP32 GPIO34–39 & conflict checks",
  },
  {
    id: "tbb1_crc16_verify",
    labelZh: "TBB1 字节码 CRC16 校验",
    labelEn: "TBB1 CRC16-CCITT Verify",
    scopeZh: "对 32B 片上字节码载荷执行 CRC16-CCITT (多项式 0x1021) 逐位完整性验证",
    scopeEn: "Bit-level CRC16-CCITT (poly 0x1021) integrity verification over 32B TBB1 frames",
  },
  {
    id: "slip_frame_codec",
    labelZh: "ESP SLIP 帧编解码往返",
    labelEn: "ESP SLIP Frame Codec",
    scopeZh: "对含 0xC0/0xDB/0xDC/0xDD 转义字节的 24B 报文执行原生 SLIP 编解码往返",
    scopeEn: "Native USB EspSlip encode/decode round-trip over 24B frames with escape bytes",
  },
  {
    id: "uf2_block_pack",
    labelZh: "RP2040 512B UF2 打包",
    labelEn: "UF2 512B Block Packer",
    scopeZh: "将 280B 固件切片打包为 2 块 512B UF2 镜像（含魔数头、块序号与家族 ID）",
    scopeEn: "Pack 280B firmware payload into dual 512B UF2 blocks with magic headers & family ID",
  },
  {
    id: "elf_section_sizing",
    labelZh: "ELF32 节头容量剖析",
    labelEn: "ELF32 Section Sizing",
    scopeZh: "零外部依赖解析 ELF32 .text/.data/.bss 节头并计算烧录前 Flash/SRAM 占用",
    scopeEn: "Zero-dependency ELF32 .text/.data/.bss header parser for pre-flash sizing",
  },
];

export const VERIFIED_EVIDENCE_CLAIMS: EvidenceClaim[] = [
  {
    id: "boards-20",
    categoryZh: "开发板基线",
    categoryEn: "Board Profiles",
    claimZh: "内置 20 款开发板精确 SRAM（512 B – 1 MB）、Flash、3.3V/5V 耐压与单脚电流上限。",
    claimEn: "20 built-in board profiles with exact SRAM (512 B – 1 MB), Flash, logic voltage, and max pin current.",
    evidenceFile: "monitor/board.blood",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/blob/main/monitor/board.blood",
    verifyCmd: "blood test",
  },
  {
    id: "demos-33",
    categoryZh: "可运行示例",
    categoryEn: "Runnable Demos",
    claimZh: "33 个官方 /demo 固件（含 LILYGO T-Deck 与 M5Stack C1 纯日志 WebServer 及 UI WiFi 扫描器），全部接入 MonitorSession 与 stage_image 校验。",
    claimEn: "33 official /demo firmwares (including LILYGO T-Deck & M5Stack C1 headless WebServers and UI WiFi scanners), all verified with MonitorSession and stage_image.",
    evidenceFile: "demo/",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/tree/main/demo",
    verifyCmd: "./ci/jobs/unit_fast.sh",
  },
  {
    id: "ui-strip-sram",
    categoryZh: "屏幕 UI 内存",
    categoryEn: "Screen UI SRAM",
    claimZh: "tinyblood.ui 使用 16 行 RGB565 条带缓冲：LILYGO T-Deck / T-Display-S3 为 10,240 B，M5Stack Cardputer 为 7,680 B，M5Stack C1 (160×80) 为 5,120 B，SSD1306 OLED 为 1,024 B。",
    claimEn: "tinyblood.ui uses 16-line strip buffers: 10,240 B on LILYGO T-Deck / T-Display-S3, 7,680 B on Cardputer, 5,120 B on M5Stack C1 (160×80), and 1,024 B on SSD1306 OLED.",
    evidenceFile: "test/ui_tests.blood",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/blob/main/test/ui_tests.blood",
    verifyCmd: "blood test",
  },
  {
    id: "bench-parity",
    categoryZh: "基准校验",
    categoryEn: "Benchmark Parity",
    claimZh: "8/8 项工作负载通过 Blood (--release)、C11 (-O2) 与 Python 3 精确 64 位 Checksum 等价校验；不隐瞒 C11 在硬件表渲染与纯标量调暗循环上的优势。",
    claimEn: "8/8 workloads pass exact 64-bit checksum parity across Blood (--release), C11 (-O2), and Python 3; openly reports the 2/8 workloads where C11 -O2 is faster.",
    evidenceFile: "benchmark/baseline.json",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/blob/main/benchmark/baseline.json",
    verifyCmd: "python3 benchmark/run.py --baseline benchmark/baseline.json --checksum-only",
  },
  {
    id: "capability-audit",
    categoryZh: "能力与零遥测",
    categoryEn: "Capabilities & Privacy",
    claimZh: "全仓库 242 处 Blood 能力声明（needs / provide / service / layer）全部登记在白名单并经自动化审计；MITNC-1.1 协议，零遥测上报。",
    claimEn: "All 242 Blood capability declarations (needs / provide / service / layer) are allowlist-audited in CI; MITNC-1.1 licensed with zero telemetry.",
    evidenceFile: "ci/capability-allowlist.json",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/blob/main/ci/capability-allowlist.json",
    verifyCmd: "python3 ci/jobs/audit_ffi_capabilities.py --mode full",
  },
  {
    id: "scope-honesty",
    categoryZh: "边界诚实声明",
    categoryEn: "Scope Boundaries",
    claimZh: "明确边界：浏览器 WebSerial 烧录（esptool-js）面向 ESP 系列，非 ESP 板使用 WebSerial 实时串口或 CLI --hardware；基准测量的是宿主机编译逻辑而非 MCU 片上周期。",
    claimEn: "Explicit limits: browser esptool-js flashing targets ESP chips (other boards use WebSerial console or CLI --hardware); benchmarks measure host-compiled core logic, not on-chip MCU cycles.",
    evidenceFile: "benchmark/README.md",
    evidenceUrl: "https://github.com/ctkqiang/tinyblood/blob/main/benchmark/README.md",
    verifyCmd: "./ci/jobs/verify_repo.sh",
  },
];
