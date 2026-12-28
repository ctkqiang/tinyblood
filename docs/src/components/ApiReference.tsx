import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  Cpu,
  FileCode2,
  ListTree,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ALL_API_DOCS, API_NAMESPACES } from "@/data/apiDocs";
import {
  API_UI_COPY,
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

function ParamTable({
  params,
  locale,
}: {
  params: ApiParamDoc[];
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];

  if (params.length === 0) {
    return (
      <div className="rounded-lg border border-border/70 bg-muted/20 px-3.5 py-2.5 text-xs text-muted-foreground">
        {ui.noParams}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/80">
      <Table>
        <TableHeader className="bg-muted/45">
          <TableRow>
            <TableHead className="w-[170px]">{ui.colParam}</TableHead>
            <TableHead className="w-[210px]">{ui.colType}</TableHead>
            <TableHead className="w-[90px]">{ui.colPassing}</TableHead>
            <TableHead>{ui.colDesc}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {params.map((param) => (
            <TableRow key={param.name}>
              <TableCell className="font-mono text-xs font-semibold text-foreground">
                {param.name}
              </TableCell>
              <TableCell className="font-mono text-xs text-primary">
                {param.type}
              </TableCell>
              <TableCell>
                <span
                  className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                    param.passing === "mut"
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {param.passing}
                </span>
              </TableCell>
              <TableCell className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                {locale === "zh" ? param.descZh : param.descEn}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ReturnBox({
  returns,
  locale,
}: {
  returns: ApiReturnDoc;
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];
  return (
    <div className="rounded-lg border border-border/80 bg-muted/20 p-3.5">
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {ui.returnsTitle}
        </span>
        <code className="rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
          {returns.type}
        </code>
      </div>
      <p className="text-xs leading-relaxed text-foreground/90 sm:text-[13px]">
        {locale === "zh" ? returns.descZh : returns.descEn}
      </p>
    </div>
  );
}

function EffectsPanel({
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
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Zap className="size-3.5" />
            <span>{ui.needsTitle}</span>
          </div>
          <ul className="space-y-2">
            {needs.map((item) => (
              <li key={item.name} className="text-xs leading-relaxed">
                <code className="mr-1.5 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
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
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
            <AlertTriangle className="size-3.5" />
            <span>{ui.failsTitle}</span>
          </div>
          <ul className="space-y-2">
            {fails.map((item) => (
              <li key={item.name} className="text-xs leading-relaxed">
                <code className="mr-1.5 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[11px] text-rose-300">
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

function MethodCard({
  method,
  locale,
}: {
  method: ApiMethodDoc;
  locale: Locale;
}) {
  const ui = API_UI_COPY[locale];
  const t = COPY[locale];
  const behavior = locale === "zh" ? method.behaviorZh : method.behaviorEn;

  return (
    <div
      id={`api-${method.id}`}
      className="scroll-mt-24 rounded-xl border border-border/80 bg-card/60 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-mono text-sm font-bold text-foreground sm:text-base">
          {method.name}
        </h4>
        <Badge variant="outline" className="font-mono text-[11px]">
          fn
        </Badge>
      </div>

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
        <div className="rounded-lg border border-border/70 bg-muted/30 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <span className="mr-1.5 font-semibold text-foreground">
            {ui.behaviorTitle}:
          </span>
          {behavior}
        </div>
      )}

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {ui.paramsTitle}
        </div>
        <ParamTable params={method.params} locale={locale} />
      </div>

      <ReturnBox returns={method.returns} locale={locale} />
      <EffectsPanel needs={method.needs} fails={method.fails} locale={locale} />

      {method.example && (
        <div className="space-y-1.5">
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
        </div>
      )}
    </div>
  );
}

function matchesSearch(item: ApiDocItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const fieldsText = (item.fields ?? [])
    .map((f) => `${f.name} ${f.type} ${f.descZh} ${f.descEn}`)
    .join(" ");
  const variantsText = (item.variants ?? [])
    .map((v) => `${v.name} ${v.payload ?? ""} ${v.descZh} ${v.descEn}`)
    .join(" ");
  const paramsText = (item.params ?? [])
    .map((p) => `${p.name} ${p.type} ${p.descZh} ${p.descEn}`)
    .join(" ");
  const methodsText = (item.methods ?? [])
    .map(
      (m) =>
        `${m.name} ${m.signature} ${m.summaryZh} ${m.summaryEn} ${m.params
          .map((p) => `${p.name} ${p.type} ${p.descZh} ${p.descEn}`)
          .join(" ")}`
    )
    .join(" ");

  const haystack = [
    item.namespace,
    item.name,
    item.kind,
    item.sourceFile,
    item.summaryZh,
    item.summaryEn,
    fieldsText,
    variantsText,
    paramsText,
    methodsText,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export function ApiReference({ locale }: ApiReferenceProps) {
  const [selectedNs, setSelectedNs] = useState<"all" | ApiNamespaceId>("all");
  const [selectedKind, setSelectedKind] = useState<"all" | ApiKind>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(ALL_API_DOCS[0].id);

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

  return (
    <div className="space-y-6">
      <Card className="border-border/80">
        <CardContent className="space-y-4 pt-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ListTree className="size-4 text-primary" />
              <span className="font-mono font-semibold text-foreground">
                {filteredItems.length}
              </span>
              <span>{ui.symbolsCount}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedNs("all")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedNs === "all"
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {ui.allNamespaces}
            </button>
            {API_NAMESPACES.map((ns) => (
              <button
                key={ns.id}
                type="button"
                onClick={() => setSelectedNs(ns.id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  selectedNs === ns.id
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {ns.id}
              </button>
            ))}

            <span className="mx-1 hidden h-4 w-px bg-border sm:inline-block" />

            {API_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKind(kind)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  selectedKind === kind
                    ? "border-primary/70 bg-primary/10 text-primary"
                    : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {kind === "all" ? ui.allKinds : kind}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {ui.noMatches}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-xl border border-border/80 bg-card p-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="space-y-4">
              {groupedSidebar.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <div className="px-2 pt-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {group.id}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const isActive = activeItem?.id === item.id;
                      return (
                        <div key={item.id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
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

                          {isActive && item.methods && item.methods.length > 0 && (
                            <div className="ml-3 space-y-0.5 border-l border-border/80 pl-2.5">
                              {item.methods.map((method) => (
                                <a
                                  key={method.id}
                                  href={`#api-${method.id}`}
                                  className="block truncate rounded py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-primary"
                                >
                                  .{method.name.split(".").slice(1).join(".") || method.name}()
                                </a>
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
            <Card className="overflow-hidden border-border/80">
              <CardHeader className="border-b border-border/70 bg-muted/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={kindBadgeVariant(activeItem.kind)} className="font-mono">
                      {activeItem.kind}
                    </Badge>
                    <span className="font-mono text-xs text-primary">
                      {activeItem.namespace}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <FileCode2 className="size-3.5" />
                    <span>{activeItem.sourceFile}</span>
                  </div>
                </div>

                <div>
                  <CardTitle className="font-mono text-xl sm:text-2xl break-words">
                    {activeItem.name}
                  </CardTitle>
                  <CardDescription className="mt-2 text-sm leading-relaxed text-foreground/85">
                    {locale === "zh" ? activeItem.summaryZh : activeItem.summaryEn}
                  </CardDescription>
                </div>

                {activeItem.derives && activeItem.derives.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="mr-1 text-xs text-muted-foreground">
                      {ui.derivesLabel}:
                    </span>
                    {activeItem.derives.map((trait) => (
                      <Badge key={trait} variant="outline" className="font-mono text-[11px]">
                        @derive({trait})
                      </Badge>
                    ))}
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Box className="size-3.5 text-primary" />
                    <span>{ui.declarationLabel}</span>
                  </div>
                  <CodeBlock
                    label={activeItem.sourceFile}
                    language="blood"
                    code={activeItem.declaration}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />
                </div>

                {activeItem.fields && activeItem.fields.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Cpu className="size-3.5 text-primary" />
                      <span>{ui.fieldsTitle}</span>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-border/80">
                      <Table>
                        <TableHeader className="bg-muted/45">
                          <TableRow>
                            <TableHead className="w-[180px]">{ui.colField}</TableHead>
                            <TableHead className="w-[210px]">{ui.colType}</TableHead>
                            <TableHead className="w-[80px]">{ui.colVisibility}</TableHead>
                            <TableHead>{ui.colDesc}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activeItem.fields.map((field) => (
                            <TableRow key={field.name}>
                              <TableCell className="font-mono text-xs font-semibold text-foreground">
                                {field.name}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-primary">
                                {field.type}
                              </TableCell>
                              <TableCell>
                                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                  {field.visibility}
                                </span>
                              </TableCell>
                              <TableCell className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                                {locale === "zh" ? field.descZh : field.descEn}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {activeItem.variants && activeItem.variants.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Sparkles className="size-3.5 text-primary" />
                      <span>{ui.variantsTitle}</span>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-border/80">
                      <Table>
                        <TableHeader className="bg-muted/45">
                          <TableRow>
                            <TableHead className="w-[210px]">{ui.colVariant}</TableHead>
                            <TableHead className="w-[220px]">{ui.colPayload}</TableHead>
                            <TableHead>{ui.colDesc}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activeItem.variants.map((variant) => (
                            <TableRow key={variant.name}>
                              <TableCell className="font-mono text-xs font-semibold text-primary">
                                {variant.name}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-muted-foreground">
                                {variant.payload ?? "—"}
                              </TableCell>
                              <TableCell className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                                {locale === "zh" ? variant.descZh : variant.descEn}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {activeItem.params && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {ui.paramsTitle}
                    </div>
                    <ParamTable params={activeItem.params} locale={locale} />
                  </div>
                )}

                {activeItem.returns && (
                  <ReturnBox returns={activeItem.returns} locale={locale} />
                )}

                <EffectsPanel
                  needs={activeItem.needs}
                  fails={activeItem.fails}
                  locale={locale}
                />

                {activeItem.example && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {ui.exampleTitle}
                    </div>
                    <CodeBlock
                      label="example.blood"
                      language="blood"
                      code={activeItem.example}
                      copyText={t.copy}
                      copiedText={t.copied}
                    />
                  </div>
                )}

                {activeItem.methods && activeItem.methods.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-border/70 pb-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                        {ui.methodsTitle} ({activeItem.methods.length})
                      </h3>
                    </div>
                    <div className="space-y-4">
                      {activeItem.methods.map((method) => (
                        <MethodCard
                          key={method.id}
                          method={method}
                          locale={locale}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
