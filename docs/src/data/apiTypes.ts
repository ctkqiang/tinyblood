import type { Locale } from "@/data/content";

export type ApiNamespaceId =
  | "tinyblood.monitor"
  | "tinyblood.logger"
  | "tinyblood.ui"
  | "tinyblood.i18n";

export type ApiKind = "struct" | "enum" | "service" | "layer" | "fn";

export interface ApiCrossRef {
  id: string;
  label: string;
}

export interface ApiParamDoc {
  name: string;
  type: string;
  passing: "read" | "mut";
  constraint?: string;
  descZh: string;
  descEn: string;
}

export interface ApiReturnDoc {
  type: string;
  descZh: string;
  descEn: string;
}

export interface ApiEffectDoc {
  name: string;
  descZh: string;
  descEn: string;
}

export interface ApiFieldDoc {
  name: string;
  type: string;
  visibility: "pub" | "priv";
  unit?: string;
  descZh: string;
  descEn: string;
}

export interface ApiVariantDoc {
  name: string;
  payload?: string;
  descZh: string;
  descEn: string;
}

export interface ApiMethodDoc {
  id: string;
  name: string;
  shortDescZh: string;
  shortDescEn: string;
  signature: string;
  summaryZh: string;
  summaryEn: string;
  behaviorZh?: string;
  behaviorEn?: string;
  pitfallZh?: string;
  pitfallEn?: string;
  params: ApiParamDoc[];
  returns: ApiReturnDoc;
  needs?: ApiEffectDoc[];
  fails?: ApiEffectDoc[];
  example: string;
  exampleOutputZh?: string;
  exampleOutputEn?: string;
  seeAlso?: ApiCrossRef[];
}

export interface ApiDocItem {
  id: string;
  namespace: ApiNamespaceId;
  name: string;
  kind: ApiKind;
  sourceFile: string;
  derives?: string[];
  declaration: string;
  summaryZh: string;
  summaryEn: string;
  remarksZh?: string;
  remarksEn?: string;
  pitfallZh?: string;
  pitfallEn?: string;
  fields?: ApiFieldDoc[];
  variants?: ApiVariantDoc[];
  methods?: ApiMethodDoc[];
  params?: ApiParamDoc[];
  returns?: ApiReturnDoc;
  needs?: ApiEffectDoc[];
  fails?: ApiEffectDoc[];
  example?: string;
  exampleOutputZh?: string;
  exampleOutputEn?: string;
  seeAlso?: ApiCrossRef[];
}

export const API_UI_COPY: Record<
  Locale,
  {
    archTitle: string;
    archDesc: string;
    searchPlaceholder: string;
    allNamespaces: string;
    allKinds: string;
    symbolsCount: string;
    sourceLabel: string;
    derivesLabel: string;
    declarationLabel: string;
    remarksTitle: string;
    pitfallTitle: string;
    fieldsTitle: string;
    variantsTitle: string;
    methodSummaryTitle: string;
    methodsTitle: string;
    paramsTitle: string;
    returnsTitle: string;
    needsTitle: string;
    failsTitle: string;
    behaviorTitle: string;
    exampleTitle: string;
    outputTitle: string;
    seeAlsoTitle: string;
    colParam: string;
    colType: string;
    colPassing: string;
    colConstraint: string;
    colField: string;
    colVisibility: string;
    colUnit: string;
    colVariant: string;
    colPayload: string;
    colMethod: string;
    colReturn: string;
    colDesc: string;
    noMatches: string;
    noParams: string;
  }
> = {
  zh: {
    archTitle: "包架构与标准调用生命周期",
    archDesc:
      "点击下方任意核心符号直接跳转至完整文档。TinyBlood 按分层设计：BoardTarget 提供硬件基线，MonitorSession 驱动事件溯源会话，FirmwareLogger 负责逐行内存分析与诊断，Uploader / SerialPort 通过 Blood service/layer 解耦底层传输。",
    searchPlaceholder:
      "搜索类型、方法、字段或参数名（如 MonitorSession、record_pin_telemetry、voltage_mv、Uploader）...",
    allNamespaces: "全部命名空间",
    allKinds: "全部类型",
    symbolsCount: "个公开符号",
    sourceLabel: "源码位置",
    derivesLabel: "派生特征",
    declarationLabel: "类型 / 函数声明",
    remarksTitle: "设计语义与不变量",
    pitfallTitle: "注意事项与常见误区",
    fieldsTitle: "字段属性 (Fields)",
    variantsTitle: "枚举变体 (Variants)",
    methodSummaryTitle: "方法速览 (Method Summary)",
    methodsTitle: "方法详解 (Method Details)",
    paramsTitle: "参数规格 (Parameters)",
    returnsTitle: "返回值说明 (Returns)",
    needsTitle: "能力依赖 (needs)",
    failsTitle: "可能抛出的错误 (fails)",
    behaviorTitle: "运行行为、状态变更与发射事件",
    exampleTitle: "完整调用示例",
    outputTitle: "预期输出",
    seeAlsoTitle: "相关接口 (See Also)",
    colParam: "参数名",
    colType: "类型",
    colPassing: "传递",
    colConstraint: "单位 / 约束",
    colField: "字段名",
    colVisibility: "可见性",
    colUnit: "单位 / 范围",
    colVariant: "枚举变体",
    colPayload: "关联载荷",
    colMethod: "方法",
    colReturn: "返回类型",
    colDesc: "详细说明",
    noMatches: "未找到匹配的符号、方法或参数，请尝试其他关键字。",
    noParams: "无参数",
  },
  en: {
    archTitle: "Package Architecture & Standard Call Lifecycle",
    archDesc:
      "Click any symbol below to jump straight to its full specification. BoardTarget supplies hardware guard baselines, MonitorSession runs the event-sourced state machine, FirmwareLogger handles per-line profiling and diagnostics, and Uploader / SerialPort decouple hardware transports via Blood service/layer DI.",
    searchPlaceholder:
      "Search types, methods, fields, or parameters (e.g. MonitorSession, record_pin_telemetry, voltage_mv, Uploader)...",
    allNamespaces: "All Namespaces",
    allKinds: "All Kinds",
    symbolsCount: "public symbols",
    sourceLabel: "Source",
    derivesLabel: "Derives",
    declarationLabel: "Declaration",
    remarksTitle: "Design Semantics & Invariants",
    pitfallTitle: "Caveats & Common Pitfalls",
    fieldsTitle: "Fields",
    variantsTitle: "Enum Variants",
    methodSummaryTitle: "Method Summary",
    methodsTitle: "Method Details",
    paramsTitle: "Parameters",
    returnsTitle: "Returns",
    needsTitle: "Required Capabilities (needs)",
    failsTitle: "Possible Errors (fails)",
    behaviorTitle: "Runtime Behavior, Mutations & Emitted Events",
    exampleTitle: "Complete Usage Example",
    outputTitle: "Expected Output",
    seeAlsoTitle: "See Also",
    colParam: "Parameter",
    colType: "Type",
    colPassing: "Passing",
    colConstraint: "Unit / Constraint",
    colField: "Field",
    colVisibility: "Visibility",
    colUnit: "Unit / Range",
    colVariant: "Variant",
    colPayload: "Payload",
    colMethod: "Method",
    colReturn: "Returns",
    colDesc: "Description",
    noMatches: "No matching symbols, methods, or parameters found.",
    noParams: "No parameters",
  },
};
