import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Locale } from "@/data/content";
import {
  COMPARISON_ROWS,
  FAQ_ITEMS,
  FEATURE_SPOTLIGHTS,
  MARKETING_COPY,
  type FaqCategory,
} from "@/data/marketing";

const FAQ_CATEGORIES: Array<{
  id: "all" | FaqCategory;
  labelZh: string;
  labelEn: string;
}> = [
  { id: "all", labelZh: "全部问答", labelEn: "All" },
  { id: "architecture", labelZh: "架构与基准", labelEn: "Architecture & Benchmarks" },
  { id: "hardware", labelZh: "硬件与安全", labelEn: "Hardware & Safety" },
  { id: "workflow", labelZh: "烧录与工作流", labelEn: "Flashing & Workflow" },
  { id: "ecosystem", labelZh: "协议与生态", labelEn: "License & Ecosystem" },
];

interface MarketingProps {
  locale: Locale;
}

export function FeatureShowcaseSection({ locale }: MarketingProps) {
  const m = MARKETING_COPY[locale];

  return (
    <section id="features" className="border-b border-border/70 bg-muted/15 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-14">
        <div className="max-w-3xl space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="size-4" />
            <span>{m.whyEyebrow}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {m.whyTitle}
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base leading-relaxed">
            {m.whySubtitle}
          </p>
        </div>

        <div className="space-y-12">
          {FEATURE_SPOTLIGHTS.map((item, idx) => {
            const reversed = idx % 2 === 1;
            const bullets = locale === "zh" ? item.bulletsZh : item.bulletsEn;
            return (
              <div
                key={item.id}
                className="grid items-center gap-8 lg:grid-cols-12"
              >
                <div
                  className={`space-y-4 lg:col-span-5 ${
                    reversed ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {locale === "zh" ? item.eyebrowZh : item.eyebrowEn}
                  </Badge>
                  <h3 className="text-xl font-bold tracking-tight sm:text-2xl leading-snug">
                    {locale === "zh" ? item.titleZh : item.titleEn}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {locale === "zh" ? item.descZh : item.descEn}
                  </p>
                  <ul className="space-y-2.5 pt-1">
                    {bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm text-foreground/90"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <Button asChild variant="outline" size="sm">
                      <a href={item.ctaHref}>
                        {locale === "zh" ? item.ctaZh : item.ctaEn}
                        <ArrowRight className="size-3.5" />
                      </a>
                    </Button>
                  </div>
                </div>

                <div
                  className={`lg:col-span-7 ${
                    reversed ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <figure className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-md">
                    <img
                      src={item.image}
                      alt={locale === "zh" ? item.imageAltZh : item.imageAltEn}
                      width={1344}
                      height={756}
                      loading="lazy"
                      decoding="async"
                      className="aspect-video w-full object-cover"
                    />
                  </figure>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-5 pt-4">
          <div className="max-w-3xl space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <ShieldCheck className="size-4" />
              <span>{m.compareTitle}</span>
            </div>
            <p className="text-sm text-muted-foreground">{m.compareSubtitle}</p>
          </div>

          <Card className="overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>{m.colCapability}</TableHead>
                  <TableHead className="text-primary font-bold">
                    {m.colTinyBlood}
                  </TableHead>
                  <TableHead>{m.colArduino}</TableHead>
                  <TableHead>{m.colMicroPython}</TableHead>
                  <TableHead>{m.colPlatformIO}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {COMPARISON_ROWS.map((row) => (
                  <TableRow key={row.capabilityEn}>
                    <TableCell className="font-medium text-foreground">
                      {locale === "zh" ? row.capabilityZh : row.capabilityEn}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" className="font-medium">
                        {locale === "zh" ? row.tinybloodZh : row.tinybloodEn}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {locale === "zh" ? row.arduinoIdeZh : row.arduinoIdeEn}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {locale === "zh" ? row.micropythonZh : row.micropythonEn}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {locale === "zh" ? row.platformioZh : row.platformioEn}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ locale }: MarketingProps) {
  const m = MARKETING_COPY[locale];
  const [category, setCategory] = useState<"all" | FaqCategory>("all");
  const [openId, setOpenId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const hashId = window.location.hash.replace(/^#/, "");
      if (FAQ_ITEMS.some((item) => item.id === hashId)) {
        return hashId;
      }
    }
    return FAQ_ITEMS[0].id;
  });
  const [copiedId, setCopiedId] = useState<string>("");

  const visibleItems =
    category === "all"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === category);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncHash = () => {
      const hashId = window.location.hash.replace(/^#/, "");
      if (FAQ_ITEMS.some((item) => item.id === hashId)) {
        setCategory("all");
        setOpenId(hashId);
      }
    };
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const handleSelectCategory = (next: "all" | FaqCategory) => {
    setCategory(next);
    const filtered =
      next === "all"
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter((item) => item.category === next);
    if (filtered.length > 0 && !filtered.some((item) => item.id === openId)) {
      setOpenId(filtered[0].id);
    }
  };

  const handleCopyAnchor = async (id: string) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? "" : prev));
      }, 1800);
    } catch {
      window.location.hash = id;
    }
  };

  return (
    <section id="faq" className="border-t border-border/70 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <HelpCircle className="size-4" />
            <span>{m.faqEyebrow}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {m.faqTitle}
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            {m.faqSubtitle}
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FAQ_CATEGORIES.map((tab) => {
            const count =
              tab.id === "all"
                ? FAQ_ITEMS.length
                : FAQ_ITEMS.filter((item) => item.category === tab.id).length;
            const active = category === tab.id;
            return (
              <Button
                key={tab.id}
                type="button"
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectCategory(tab.id)}
                className="h-8 gap-1.5 text-xs"
              >
                <span>{locale === "zh" ? tab.labelZh : tab.labelEn}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="divide-y divide-border/80 rounded-2xl border border-border/80 bg-card shadow-sm">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            const badge = locale === "zh" ? item.badgeZh : item.badgeEn;
            const points = locale === "zh" ? item.pointsZh : item.pointsEn;
            const links = item.links;
            return (
              <div
                key={item.id}
                id={item.id}
                className="scroll-mt-24 px-5 py-4 sm:px-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    className="flex flex-1 flex-col items-start gap-1.5 text-left cursor-pointer"
                  >
                    {badge && (
                      <Badge
                        variant="outline"
                        className="border-primary/40 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                      >
                        {badge}
                      </Badge>
                    )}
                    <h3 className="text-sm font-semibold text-foreground sm:text-base">
                      {locale === "zh" ? item.qZh : item.qEn}
                    </h3>
                  </button>
                  <div className="flex items-center gap-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyAnchor(item.id)}
                      aria-label={
                        locale === "zh" ? "复制该问答直链" : "Copy direct link to this FAQ"
                      }
                      title={
                        locale === "zh" ? "复制该问答直链" : "Copy direct link"
                      }
                      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="size-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={
                        locale === "zh"
                          ? isOpen
                            ? "收起回答"
                            : "展开回答"
                          : isOpen
                            ? "Collapse answer"
                            : "Expand answer"
                      }
                      onClick={() => setOpenId(isOpen ? "" : item.id)}
                      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      <ChevronDown
                        className={`size-4 shrink-0 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-primary" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {isOpen && (
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <p>{locale === "zh" ? item.aZh : item.aEn}</p>
                    {points && points.length > 0 && (
                      <ul className="space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3.5 sm:p-4">
                        {points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground/90 sm:text-sm"
                          >
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {links && links.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                          >
                            <span>{locale === "zh" ? link.labelZh : link.labelEn}</span>
                            <ExternalLink className="size-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
