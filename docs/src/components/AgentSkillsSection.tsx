import { useState } from "react";
import { Bot, FolderGit2, Layers, Terminal } from "lucide-react";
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
import {
  OPENCODE_JSON_SNIPPET,
  SCRIPT_INSTALL_SNIPPET,
  SKILL_HARNESSES,
  SKILLS_COPY,
  SKILLS_VALIDATION_SOURCES,
  UNIVERSAL_CLI_SNIPPET,
} from "@/data/skills";

interface AgentSkillsSectionProps {
  locale: Locale;
}

export function AgentSkillsSection({ locale }: AgentSkillsSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(SKILL_HARNESSES[0].id);
  const t = COPY[locale];
  const s = SKILLS_COPY[locale];
  const active =
    SKILL_HARNESSES.find((item) => item.id === selectedId) ?? SKILL_HARNESSES[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{s.universalTitle}</CardTitle>
            <CardDescription>{s.universalDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              label="npx skills CLI"
              code={UNIVERSAL_CLI_SNIPPET}
              copyText={t.copy}
              copiedText={t.copied}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{s.scriptTitle}</CardTitle>
            <CardDescription>{s.scriptDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              label="skills/install.sh"
              code={SCRIPT_INSTALL_SNIPPET}
              copyText={t.copy}
              copiedText={t.copied}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{s.opencodeConfigTitle}</CardTitle>
            <CardDescription>{s.opencodeConfigDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              label="opencode.json"
              code={OPENCODE_JSON_SNIPPET}
              copyText={t.copy}
              copiedText={t.copied}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-border/80">
        <CardHeader className="border-b border-border/70 bg-muted/25">
          <div className="flex items-center gap-2">
            <Terminal className="size-4 text-primary" />
            <CardTitle className="text-base">{s.pickerTitle}</CardTitle>
          </div>
          <CardDescription>{s.pickerDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          <div className="flex flex-wrap gap-2">
            {SKILL_HARNESSES.map((harness) => {
              const isSelected = harness.id === active.id;
              return (
                <button
                  key={harness.id}
                  type="button"
                  onClick={() => setSelectedId(harness.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary/15 text-foreground shadow-sm"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {harness.name}
                </button>
              );
            })}
          </div>

          <div className="space-y-4 rounded-xl border border-border/80 bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="size-4 text-primary" />
                <span className="text-sm font-bold text-foreground">
                  {active.name}
                </span>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {active.id}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                {locale === "zh" ? active.noteZh : active.noteEn}
              </span>
            </div>

            <CodeBlock
              label={
                locale === "zh"
                  ? `${active.name} 安装命令`
                  : `${active.name} install`
              }
              code={active.command}
              copyText={t.copy}
              copiedText={t.copied}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border/70 bg-background/80 px-3.5 py-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {s.projectPathLabel}
                </div>
                <code className="mt-1 block font-mono text-xs text-primary">
                  {active.projectPath}
                </code>
              </div>
              <div className="rounded-lg border border-border/70 bg-background/80 px-3.5 py-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {s.globalPathLabel}
                </div>
                <code className="mt-1 block font-mono text-xs text-primary">
                  {active.globalPath}
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-primary" />
              <CardTitle className="text-base">{s.bundleTitle}</CardTitle>
            </div>
            <CardDescription>{s.bundleDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {s.bundleItems.map((item) => (
              <div
                key={item.path}
                className="rounded-lg border border-border/70 bg-muted/20 p-3 space-y-1"
              >
                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
                  <FolderGit2 className="size-3.5 shrink-0" />
                  <span className="truncate">{item.path}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{s.tableTitle}</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>{s.colHarness}</TableHead>
                <TableHead>{s.colProject}</TableHead>
                <TableHead>{s.colGlobal}</TableHead>
                <TableHead>{s.colCommand}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SKILL_HARNESSES.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold whitespace-nowrap">
                    {row.name}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {row.projectPath}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {row.globalPath}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-primary">
                    {row.command}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t border-border/70 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {s.tableNote}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-[11px] text-muted-foreground">
        <span className="font-semibold uppercase tracking-wider">
          {s.sourcesTitle}
        </span>
        {SKILLS_VALIDATION_SOURCES.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            {source.label}
          </a>
        ))}
      </div>
    </div>
  );
}
