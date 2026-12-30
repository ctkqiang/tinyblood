import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Info,
  Link2,
  ListTree,
  Search,
  TerminalSquare,
  X,
  Zap,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { Badge } from "@/components/ui/badge";
import { ALL_API_DOCS, API_NAMESPACES } from "@/data/apiDocs";
import {
  API_UI_COPY,
  type ApiCrossRef,
  type ApiDocItem,
  type ApiEffectDoc,
  type ApiKind,
  type ApiMethodDoc,
  type ApiNamespaceId,
  type ApiParamDoc,
  type ApiReturnDoc,
} from "@/data/apiTypes";
import { COPY, type Locale } from "@/data/content";

interface ApiReferenceProps {
  locale: Locale;
}

const API_KINDS: Array<"all" | ApiKind> = [
  "all",
  "struct",
  "enum",
  "service",
  "layer",
  "fn",
];

const LIFECYCLE_NODES: Array<{
  id: string;
  label: string;
}> = [
  { id: "monitor-board-target", label: "BoardTarget" },
  { id: "monitor-session", label: "MonitorSession" },
  { id: "logger-firmware-logger", label: "FirmwareLogger" },
  { id: "logger-check-memory-budget", label: "check_memory_budget" },
  { id: "ui-runtime", label: "UiRuntime" },
  { id: "monitor-uploader", label: "Uploader" },
  { id: "i18n-text", label: "tinyblood.i18n" },
];

function kindBadgeVariant(
  kind: ApiKind
): "default" | "secondary" | "success" | "warning" | "outline" {
  switch (kind) {
    case "struct":
      return "default";
    case "enum":
      return "warning";
    case "service":
      return "success";
    case "layer":
      return "secondary";
    case "fn":
      return "outline";
  }
}

function scrollWithNavbarOffset(el: HTMLElement | null) {
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 88;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

function ParamList({
  params,
  locale,
}: {
  params: ApiParamDoc[];
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];

  if (params.length === 0) {
    return (
      <p className="text-xs italic text-muted-foreground">{ui.noParams}</p>
    );
  }

  return (
    <dl className="divide-y divide-border/60 border-y border-border/70">
      {params.map((param) => (
        <div key={param.name} className="py-2.5 space-y-1">
          <dt className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <code className="font-mono text-xs font-bold text-foreground">
              {param.name}
            </code>
            <code className="font-mono text-xs text-primary break-all">
              {param.type}
            </code>
            <span
              className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                param.passing === "mut"
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                  : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {param.passing}
            </span>
            {param.constraint && (
              <span className="inline-flex rounded border border-border/80 bg-muted/40 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                {param.constraint}
              </span>
            )}
          </dt>
          <dd className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
            {locale === "zh" ? param.descZh : param.descEn}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ReturnBlock({
  returns,
  locale,
}: {
  returns: ApiReturnDoc;
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];
  return (
    <div className="space-y-1 border-l-2 border-primary/60 pl-3.5 py-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {ui.returnsTitle}
        </span>
        <code className="rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary break-all">
          {returns.type}
        </code>
      </div>
      <p className="text-xs leading-relaxed text-foreground/90 sm:text-[13px]">
        {locale === "zh" ? returns.descZh : returns.descEn}
      </p>
    </div>
  );
}

function EffectsBlock({
  needs,
  fails,
  locale,
}: {
  needs?: ApiEffectDoc[];
  fails?: ApiEffectDoc[];
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];
  if ((!needs || needs.length === 0) && (!fails || fails.length === 0)) {
    return null;
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {needs && needs.length > 0 && (
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Zap className="size-3.5" />
            <span>{ui.needsTitle}</span>
          </div>
          <ul className="space-y-1.5">
            {needs.map((item) => (
              <li key={item.name} className="text-xs leading-relaxed">
                <code className="mr-1.5 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[11px] text-sky-800 dark:text-sky-300">
                  {item.name}
                </code>
                <span className="text-muted-foreground">
                  {locale === "zh" ? item.descZh : item.descEn}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fails && fails.length > 0 && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
            <AlertTriangle className="size-3.5" />
            <span>{ui.failsTitle}</span>
          </div>
          <ul className="space-y-1.5">
            {fails.map((item) => (
              <li key={item.name} className="text-xs leading-relaxed">
                <code className="mr-1.5 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[11px] text-rose-800 dark:text-rose-300">
                  {item.name}
                </code>
                <span className="text-muted-foreground">
                  {locale === "zh" ? item.descZh : item.descEn}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function OutputBlock({ output, locale }: { output: string; locale: Locale }) {
  const ui = API_UI_COPY[locale];
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-2 border-b border-zinc-200 bg-zinc-100/80 px-3 py-1.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
        <TerminalSquare className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        <span className="font-medium">{ui.outputTitle}</span>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap break-words p-3.5 font-mono text-xs leading-6 text-zinc-800 dark:text-zinc-200">
        <code>{output}</code>
      </pre>
    </div>
  );
}

function SeeAlsoBar({
  refs,
  locale,
  onJump,
}: {
  refs?: ApiCrossRef[];
  locale: Locale;
  onJump: (id: string) => void;
}) {
  const ui = API_UI_COPY[locale];
  if (!refs || refs.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
        <Link2 className="size-3.5" />
        {ui.seeAlsoTitle}:
      </span>
      {refs.map((ref) => (
        <button
          key={ref.id + ref.label}
          type="button"
          onClick={() => onJump(ref.id)}
          className="rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary transition-colors hover:bg-primary/20 cursor-pointer"
        >
          {ref.label}
        </button>
      ))}
    </div>
  );
}

function methodMatchesQuery(method: ApiMethodDoc, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [
    method.name,
    method.signature,
    method.summaryZh,
    method.summaryEn,
    method.behaviorZh ?? "",
    method.behaviorEn ?? "",
    method.returns.type,
    method.returns.descZh,
    method.returns.descEn,
    ...method.params.map(
      (p) => `${p.name} ${p.type} ${p.constraint ?? ""} ${p.descZh} ${p.descEn}`
    ),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function matchesSearch(item: ApiDocItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (item.methods && item.methods.some((m) => methodMatchesQuery(m, q))) {
    return true;
  }
  const fieldsText = (item.fields ?? [])
    .map((f) => `${f.name} ${f.type} ${f.unit ?? ""} ${f.descZh} ${f.descEn}`)
    .join(" ");
  const variantsText = (item.variants ?? [])
    .map((v) => `${v.name} ${v.payload ?? ""} ${v.descZh} ${v.descEn}`)
    .join(" ");
  const paramsText = (item.params ?? [])
    .map((p) => `${p.name} ${p.type} ${p.constraint ?? ""} ${p.descZh} ${p.descEn}`)
    .join(" ");

  const haystack = [
    item.namespace,
    item.name,
    item.kind,
    item.sourceFile,
    item.summaryZh,
    item.summaryEn,
    item.remarksZh ?? "",
    item.remarksEn ?? "",
    fieldsText,
    variantsText,
    paramsText,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

function MethodSection({
  method,
  locale,
  expanded,
  onToggle,
  onJump,
}: {
  method: ApiMethodDoc;
  locale: Locale;
  expanded: boolean;
  onToggle: () => void;
  onJump: (id: string) => void;
}) {
  const ui = API_UI_COPY[locale];
  const t = COPY[locale];
  const behavior = locale === "zh" ? method.behaviorZh : method.behaviorEn;
  const pitfall = locale === "zh" ? method.pitfallZh : method.pitfallEn;
  const expectedOutput =
    locale === "zh" ? method.exampleOutputZh : method.exampleOutputEn;

  return (
    <div id={`api-${method.id}`} className="scroll-mt-24 py-5 first:pt-2">
      <button
        type="button"
        onClick={onToggle}
        className="group flex w-full items-start justify-between gap-3 text-left cursor-pointer"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {expanded ? (
              <ChevronDown className="size-4 shrink-0 text-primary" />
            ) : (
              <ChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
            )}
            <h4 className="font-mono text-sm font-bold text-foreground group-hover:text-primary sm:text-[15px]">
              {method.name}
            </h4>
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground break-all">
              -&gt; {method.returns.type}
            </code>
          </div>
          <p className="pl-6 text-xs text-muted-foreground sm:text-[13px]">
            {locale === "zh" ? method.shortDescZh : method.shortDescEn}
          </p>
        </div>
        <span className="shrink-0 text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
          {expanded
            ? locale === "zh"
              ? "收起"
              : "Hide"
            : locale === "zh"
              ? "展开详情"
              : "Details"}
        </span>
      </button>

      {expanded && (
        <div className="mt-4 pl-0 sm:pl-6 space-y-4">
          <CodeBlock
            label={method.name}
            language="blood"
            code={method.signature}
            copyText={t.copy}
            copiedText={t.copied}
          />

          <p className="text-sm leading-relaxed text-foreground/90">
            {locale === "zh" ? method.summaryZh : method.summaryEn}
          </p>

          {behavior && (
            <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 px-3.5 py-2.5 text-xs leading-relaxed">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-400">
                <Info className="size-3.5" />
                <span>{ui.behaviorTitle}</span>
              </div>
              <p className="text-foreground/85">{behavior}</p>
            </div>
          )}

          {pitfall && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-relaxed">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                <AlertCircle className="size-3.5" />
                <span>{ui.pitfallTitle}</span>
              </div>
              <p className="text-foreground/85">{pitfall}</p>
            </div>
          )}

          {method.params.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {ui.paramsTitle} ({method.params.length})
              </div>
              <ParamList params={method.params} locale={locale} />
            </div>
          )}

          <ReturnBlock returns={method.returns} locale={locale} />
          <EffectsBlock needs={method.needs} fails={method.fails} locale={locale} />

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {ui.exampleTitle}
            </div>
            <CodeBlock
              label="example.blood"
              language="blood"
              code={method.example}
              copyText={t.copy}
              copiedText={t.copied}
            />
            {expectedOutput && <OutputBlock output={expectedOutput} locale={locale} />}
          </div>

          <SeeAlsoBar refs={method.seeAlso} locale={locale} onJump={onJump} />
        </div>
      )}
    </div>
  );
}

export function ApiReference({ locale }: ApiReferenceProps) {
  const [selectedNs, setSelectedNs] = useState<"all" | ApiNamespaceId>("all");
  const [selectedKind, setSelectedKind] = useState<"all" | ApiKind>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(ALL_API_DOCS[0].id);
  const [expandedMethods, setExpandedMethods] = useState<Record<string, boolean>>({});
  const [showAllMethodsDuringSearch, setShowAllMethodsDuringSearch] = useState(false);

  const detailRef = useRef<HTMLDivElement>(null);
  const sidebarItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const ui = API_UI_COPY[locale];
  const t = COPY[locale];

  const filteredItems = useMemo(
    () =>
      ALL_API_DOCS.filter((item) => {
        if (selectedNs !== "all" && item.namespace !== selectedNs) return false;
        if (selectedKind !== "all" && item.kind !== selectedKind) return false;
        return matchesSearch(item, query);
      }),
    [selectedNs, selectedKind, query]
  );

  const activeItem =
    filteredItems.find((item) => item.id === selectedId) ?? filteredItems[0];

  const groupedSidebar = useMemo(() => {
    return API_NAMESPACES.map((ns) => ({
      ...ns,
      items: filteredItems.filter((item) => item.namespace === ns.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredItems]);

  const trimmedQuery = query.trim();

  const visibleMethods = useMemo(() => {
    if (!activeItem?.methods) return [];
    if (!trimmedQuery || showAllMethodsDuringSearch) {
      return activeItem.methods;
    }
    const matching = activeItem.methods.filter((m) =>
      methodMatchesQuery(m, trimmedQuery)
    );
    return matching.length > 0 ? matching : activeItem.methods;
  }, [activeItem, trimmedQuery, showAllMethodsDuringSearch]);

  useEffect(() => {
    if (!activeItem?.methods || activeItem.methods.length === 0) return;
    const next: Record<string, boolean> = {};
    if (trimmedQuery) {
      for (const m of activeItem.methods) {
        if (methodMatchesQuery(m, trimmedQuery)) {
          next[m.id] = true;
        }
      }
      if (Object.keys(next).length === 0) {
        next[activeItem.methods[0].id] = true;
      }
    } else if (activeItem.methods.length <= 3) {
      for (const m of activeItem.methods) {
        next[m.id] = true;
      }
    } else {
      next[activeItem.methods[0].id] = true;
    }
    setExpandedMethods(next);
    setShowAllMethodsDuringSearch(false);
  }, [activeItem?.id, trimmedQuery]);

  useEffect(() => {
    if (!activeItem) return;
    const btn = sidebarItemRefs.current[activeItem.id];
    if (btn) {
      btn.scrollIntoView({ block: "nearest" });
    }
  }, [activeItem?.id]);

  const jumpToSymbol = (id: string) => {
    setSelectedNs("all");
    setSelectedKind("all");
    setQuery("");
    setSelectedId(id);
    window.setTimeout(() => {
      scrollWithNavbarOffset(detailRef.current);
    }, 30);
  };

  const jumpToMethod = (methodId: string) => {
    setExpandedMethods((prev) => ({ ...prev, [methodId]: true }));
    window.setTimeout(() => {
      const el = document.getElementById(`api-${methodId}`);
      scrollWithNavbarOffset(el);
    }, 40);
  };

  const toggleAllMethods = (expand: boolean) => {
    if (!activeItem?.methods) return;
    const next: Record<string, boolean> = {};
    for (const m of activeItem.methods) {
      next[m.id] = expand;
    }
    setExpandedMethods(next);
  };

  const activeRemarks = activeItem
    ? locale === "zh"
      ? activeItem.remarksZh
      : activeItem.remarksEn
    : undefined;
  const activePitfall = activeItem
    ? locale === "zh"
      ? activeItem.pitfallZh
      : activeItem.pitfallEn
    : undefined;
  const activeOutput = activeItem
    ? locale === "zh"
      ? activeItem.exampleOutputZh
      : activeItem.exampleOutputEn
    : undefined;

  const isFilteredMethods =
    Boolean(trimmedQuery) &&
    Boolean(activeItem?.methods) &&
    !showAllMethodsDuringSearch &&
    visibleMethods.length < (activeItem?.methods?.length ?? 0);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="mr-1 font-semibold text-muted-foreground">
            {locale === "zh" ? "核心链路:" : "Lifecycle:"}
          </span>
          {LIFECYCLE_NODES.map((node, index) => (
            <div key={node.id} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToSymbol(node.id)}
                className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors cursor-pointer ${
                  activeItem?.id === node.id
                    ? "border-primary bg-primary/15 font-semibold text-primary"
                    : "border-border/80 bg-background text-foreground/85 hover:border-primary/50 hover:text-primary"
                }`}
              >
                {node.label}
              </button>
              {index < LIFECYCLE_NODES.length - 1 && (
                <ArrowRight className="size-3 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
            {query && (
              <button
                type="button"
                aria-label={locale === "zh" ? "清除搜索" : "Clear search"}
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedNs("all")}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedNs === "all"
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {ui.allNamespaces}
            </button>
            {API_NAMESPACES.map((ns) => (
              <button
                key={ns.id}
                type="button"
                onClick={() => setSelectedNs(ns.id)}
                className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  selectedNs === ns.id
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {ns.id.replace("tinyblood.", "")}
              </button>
            ))}

            <span className="mx-0.5 hidden h-4 w-px bg-border sm:inline-block" />

            {API_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKind(kind)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedKind === kind
                    ? "border-primary/70 bg-primary/10 text-primary"
                    : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {kind === "all" ? ui.allKinds : kind}
              </button>
            ))}

            <span className="ml-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ListTree className="size-3.5 text-primary" />
              <span className="font-mono font-semibold text-foreground">
                {filteredItems.length}
              </span>
            </span>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card py-12 text-center text-sm text-muted-foreground">
          {ui.noMatches}
        </div>
      ) : (
        <div
          ref={detailRef}
          className="scroll-mt-24 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start"
        >
          <aside className="rounded-xl border border-border/80 bg-card p-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="space-y-4">
              {groupedSidebar.map((group) => (
                <div key={group.id} className="space-y-1">
                  <div className="px-2 pt-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {group.id} ({group.items.length})
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = activeItem?.id === item.id;
                      const sidebarMethods =
                        isActive && item.methods ? visibleMethods : [];
                      return (
                        <div key={item.id} className="space-y-0.5">
                          <button
                            ref={(el) => {
                              sidebarItemRefs.current[item.id] = el;
                            }}
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                              isActive
                                ? "bg-primary/15 font-semibold text-foreground"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            }`}
                          >
                            <span className="truncate font-mono">{item.name}</span>
                            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                              {item.kind}
                            </span>
                          </button>

                          {sidebarMethods.length > 0 && (
                            <div className="ml-3 space-y-0.5 border-l border-border/80 pl-2.5 py-0.5">
                              {sidebarMethods.map((method) => (
                                <button
                                  key={method.id}
                                  type="button"
                                  onClick={() => jumpToMethod(method.id)}
                                  className="block w-full truncate rounded py-0.5 text-left font-mono text-[11px] text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                                >
                                  .{method.name.split(".").slice(1).join(".") || method.name}()
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {activeItem && (
            <article className="min-w-0 rounded-xl border border-border/80 bg-card">
              <div className="border-b border-border/70 px-5 py-5 sm:px-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={kindBadgeVariant(activeItem.kind)} className="font-mono">
                      {activeItem.kind}
                    </Badge>
                    <span className="font-mono text-xs text-primary">
                      {activeItem.namespace}
                    </span>
                    {activeItem.derives &&
                      activeItem.derives.map((trait) => (
                        <Badge key={trait} variant="outline" className="font-mono text-[11px]">
                          @derive({trait})
                        </Badge>
                      ))}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <FileCode2 className="size-3.5" />
                    <span>{activeItem.sourceFile}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-xl font-bold tracking-tight text-foreground sm:text-2xl break-words">
                    {activeItem.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {locale === "zh" ? activeItem.summaryZh : activeItem.summaryEn}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border/70 px-5 sm:px-6">
                <div className="py-5 space-y-4">
                  <CodeBlock
                    label={activeItem.sourceFile}
                    language="blood"
                    code={activeItem.declaration}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />

                  {activeRemarks && (
                    <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]">
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-400">
                        <Info className="size-3.5" />
                        <span>{ui.remarksTitle}</span>
                      </div>
                      <p className="text-foreground/85">{activeRemarks}</p>
                    </div>
                  )}

                  {activePitfall && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]">
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                        <AlertCircle className="size-3.5" />
                        <span>{ui.pitfallTitle}</span>
                      </div>
                      <p className="text-foreground/85">{activePitfall}</p>
                    </div>
                  )}

                  <SeeAlsoBar
                    refs={activeItem.seeAlso}
                    locale={locale}
                    onJump={jumpToSymbol}
                  />
                </div>

                {activeItem.fields && activeItem.fields.length > 0 && (
                  <div className="py-5 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {ui.fieldsTitle} ({activeItem.fields.length})
                    </h4>
                    <dl className="divide-y divide-border/60 border-y border-border/70">
                      {activeItem.fields.map((field) => (
                        <div key={field.name} className="py-2.5 space-y-1">
                          <dt className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              {field.visibility}
                            </span>
                            <code className="font-mono text-xs font-bold text-foreground">
                              {field.name}
                            </code>
                            <code className="font-mono text-xs text-primary break-all">
                              {field.type}
                            </code>
                            {field.unit && (
                              <span className="rounded border border-border/80 bg-muted/40 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                {field.unit}
                              </span>
                            )}
                          </dt>
                          <dd className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                            {locale === "zh" ? field.descZh : field.descEn}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {activeItem.variants && activeItem.variants.length > 0 && (
                  <div className="py-5 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {ui.variantsTitle} ({activeItem.variants.length})
                    </h4>
                    <dl className="divide-y divide-border/60 border-y border-border/70">
                      {activeItem.variants.map((variant) => (
                        <div key={variant.name} className="py-2.5 space-y-1">
                          <dt className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <code className="font-mono text-xs font-bold text-primary">
                              {variant.name}
                            </code>
                            {variant.payload && (
                              <code className="font-mono text-xs text-muted-foreground break-all">
                                {variant.payload}
                              </code>
                            )}
                          </dt>
                          <dd className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                            {locale === "zh" ? variant.descZh : variant.descEn}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {(activeItem.params || activeItem.returns || activeItem.needs || activeItem.fails) && (
                  <div className="py-5 space-y-4">
                    {activeItem.params && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {ui.paramsTitle}
                        </h4>
                        <ParamList params={activeItem.params} locale={locale} />
                      </div>
                    )}
                    {activeItem.returns && (
                      <ReturnBlock returns={activeItem.returns} locale={locale} />
                    )}
                    <EffectsBlock
                      needs={activeItem.needs}
                      fails={activeItem.fails}
                      locale={locale}
                    />
                  </div>
                )}

                {activeItem.example && (
                  <div className="py-5 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {ui.exampleTitle}
                    </h4>
                    <CodeBlock
                      label="example.blood"
                      language="blood"
                      code={activeItem.example}
                      copyText={t.copy}
                      copiedText={t.copied}
                    />
                    {activeOutput && (
                      <OutputBlock output={activeOutput} locale={locale} />
                    )}
                  </div>
                )}

                {activeItem.methods && activeItem.methods.length > 0 && (
                  <div className="py-5 space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {ui.methodSummaryTitle} ({visibleMethods.length}
                          {isFilteredMethods ? ` / ${activeItem.methods.length}` : ""})
                        </h4>
                        <div className="flex items-center gap-2 text-xs">
                          {isFilteredMethods && (
                            <button
                              type="button"
                              onClick={() => setShowAllMethodsDuringSearch(true)}
                              className="text-primary hover:underline cursor-pointer"
                            >
                              {locale === "zh" ? "显示全部方法" : "Show all methods"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleAllMethods(true)}
                            className="text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {locale === "zh" ? "全部展开" : "Expand all"}
                          </button>
                          <span className="text-border">|</span>
                          <button
                            type="button"
                            onClick={() => toggleAllMethods(false)}
                            className="text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {locale === "zh" ? "全部收起" : "Collapse all"}
                          </button>
                        </div>
                      </div>

                      <div className="divide-y divide-border/60 rounded-lg border border-border/70">
                        {visibleMethods.map((method) => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => jumpToMethod(method.id)}
                            className="flex w-full flex-col gap-1 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 cursor-pointer"
                          >
                            <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                              <code className="font-mono text-xs font-semibold text-primary">
                                {method.name}()
                              </code>
                              <code className="font-mono text-[11px] text-muted-foreground break-all">
                                -&gt; {method.returns.type}
                              </code>
                            </div>
                            <span className="text-xs text-muted-foreground sm:text-right">
                              {locale === "zh" ? method.shortDescZh : method.shortDescEn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="divide-y divide-border/70">
                      {visibleMethods.map((method) => (
                        <MethodSection
                          key={method.id}
                          method={method}
                          locale={locale}
                          expanded={Boolean(expandedMethods[method.id])}
                          onToggle={() =>
                            setExpandedMethods((prev) => ({
                              ...prev,
                              [method.id]: !prev[method.id],
                            }))
                          }
                          onJump={jumpToSymbol}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
