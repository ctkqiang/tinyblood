import type { Locale } from "@/data/content";

export type ApiNamespaceId =
  | "tinyblood.monitor"
  | "tinyblood.logger"
  | "tinyblood.i18n";

export type ApiKind = "struct" | "enum" | "service" | "layer" | "fn";

export interface ApiParamDoc {
  name: string;
  type: string;
  passing: "read" | "mut";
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
  signature: string;
  summaryZh: string;
  summaryEn: string;
  behaviorZh?: string;
  behaviorEn?: string;
  params: ApiParamDoc[];
  returns: ApiReturnDoc;
  needs?: ApiEffectDoc[];
  fails?: ApiEffectDoc[];
  example?: string;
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
  fields?: ApiFieldDoc[];
  variants?: ApiVariantDoc[];
  methods?: ApiMethodDoc[];
  params?: ApiParamDoc[];
  returns?: ApiReturnDoc;
  needs?: ApiEffectDoc[];
  fails?: ApiEffectDoc[];
  example?: string;
}

export const API_UI_COPY: Record<
  Locale,
  {
    searchPlaceholder: string;
    allNamespaces: string;
    allKinds: string;
    symbolsCount: string;
    sourceLabel: string;
    derivesLabel: string;
    declarationLabel: string;
    fieldsTitle: string;
    variantsTitle: string;
    methodsTitle: string;
    paramsTitle: string;
    returnsTitle: string;
    needsTitle: string;
    failsTitle: string;
    behaviorTitle: string;
    exampleTitle: string;
    colParam: string;
    colType: string;
    colPassing: string;
    colField: string;
    colVisibility: string;
    colVariant: string;
    colPayload: string;
    colDesc: string;
    noMatches: string;
    noParams: string;
  }
> = {
  zh: {
    searchPlaceholder: "搜索函数、结构体、枚举或参数名（如 record_pin_telemetry、voltage_mv）...",
    allNamespaces: "全部命名空间",
    allKinds: "全部类型",
    symbolsCount: "个公开 API",
    sourceLabel: "源码文件",
    derivesLabel: "派生特征",
    declarationLabel: "声明定义",
    fieldsTitle: "字段属性 (Fields)",
    variantsTitle: "枚举变体 (Variants)",
    methodsTitle: "公开方法 (Methods)",
    paramsTitle: "参数说明 (Parameters)",
    returnsTitle: "返回值 (Returns)",
    needsTitle: "能力依赖 (needs)",
    failsTitle: "可能错误 (fails)",
    behaviorTitle: "运行行为与副作用",
    exampleTitle: "调用示例",
    colParam: "参数名",
    colType: "类型",
    colPassing: "传递方式",
    colField: "字段",
    colVisibility: "可见性",
    colVariant: "变体",
    colPayload: "关联载荷",
    colDesc: "详细说明",
    noMatches: "没有找到匹配的符号或参数，请尝试其他关键字。",
    noParams: "无参数",
  },
  en: {
    searchPlaceholder: "Search functions, structs, enums, or parameters (e.g. record_pin_telemetry, voltage_mv)...",
    allNamespaces: "All Namespaces",
    allKinds: "All Kinds",
    symbolsCount: "public APIs",
    sourceLabel: "Source",
    derivesLabel: "Derives",
    declarationLabel: "Declaration",
    fieldsTitle: "Fields",
    variantsTitle: "Variants",
    methodsTitle: "Methods",
    paramsTitle: "Parameters",
    returnsTitle: "Returns",
    needsTitle: "Capabilities (needs)",
    failsTitle: "Errors (fails)",
    behaviorTitle: "Behavior & Side Effects",
    exampleTitle: "Example",
    colParam: "Parameter",
    colType: "Type",
    colPassing: "Passing",
    colField: "Field",
    colVisibility: "Visibility",
    colVariant: "Variant",
    colPayload: "Payload",
    colDesc: "Description",
    noMatches: "No matching symbols or parameters found.",
    noParams: "No parameters",
  },
};
