import { useState } from "react";
import { BookOpen, TerminalSquare } from "lucide-react";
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
import { COPY, type Locale } from "@/data/content";
import { API_SYMBOLS, USAGE_COPY, USAGE_RECIPES } from "@/data/usage";

interface UsageReferenceProps {
  locale: Locale;
}

export function UsageReference({ locale }: UsageReferenceProps) {
  const [activeId, setActiveId] = useState<string>(USAGE_RECIPES[0].id);
  const t = COPY[locale];
  const u = USAGE_COPY[locale];
  const active =
    USAGE_RECIPES.find((recipe) => recipe.id === activeId) ?? USAGE_RECIPES[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {USAGE_RECIPES.map((recipe, idx) => {
          const isSelected = recipe.id === active.id;
          return (
            <button
              key={recipe.id}
              type="button"
              onClick={() => setActiveId(recipe.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "border-primary bg-primary/15 text-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span className="font-mono text-[11px] text-primary">
                0{idx + 1}
              </span>
              <span>{locale === "zh" ? recipe.titleZh : recipe.titleEn}</span>
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden border-border/80">
        <CardHeader className="border-b border-border/70 bg-muted/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{active.badge}</Badge>
              <span className="font-mono text-xs text-muted-foreground">
                {active.namespace}
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {active.fileLabel}
            </span>
          </div>
          <CardTitle className="pt-1 text-lg sm:text-xl">
            {locale === "zh" ? active.titleZh : active.titleEn}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {locale === "zh" ? active.summaryZh : active.summaryEn}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          <CodeBlock
            label={active.fileLabel}
            language="blood"
            code={active.code}
            copyText={t.copy}
            copiedText={t.copied}
          />

          <div className="overflow-hidden rounded-xl border border-border bg-zinc-950 text-zinc-100">
            <div className="flex items-center gap-2 border-b border-zinc-800/90 bg-zinc-900/80 px-3.5 py-2 text-xs text-zinc-400">
              <TerminalSquare className="size-3.5 text-emerald-400" />
              <span className="font-medium">{u.outputLabel}</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-zinc-200">
              <code>{locale === "zh" ? active.outputZh : active.outputEn}</code>
            </pre>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            <CardTitle className="text-base">{u.apiTableTitle}</CardTitle>
          </div>
          <CardDescription>{u.apiTableDesc}</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>{u.colNamespace}</TableHead>
              <TableHead>{u.colSymbol}</TableHead>
              <TableHead>{u.colPurpose}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {API_SYMBOLS.map((row) => (
              <TableRow key={row.symbol}>
                <TableCell className="font-mono text-xs text-primary whitespace-nowrap">
                  {row.namespace}
                </TableCell>
                <TableCell className="font-mono text-xs font-medium text-foreground">
                  {row.symbol}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground sm:text-sm">
                  {locale === "zh" ? row.descZh : row.descEn}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
