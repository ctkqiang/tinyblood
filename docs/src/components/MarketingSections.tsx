import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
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
} from "@/data/marketing";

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
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="border-t border-border/70 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 space-y-2">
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

        <div className="divide-y divide-border/80 rounded-2xl border border-border/80 bg-card shadow-sm">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="px-5 py-4 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? "" : item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <h3 className="text-sm font-semibold text-foreground sm:text-base">
                    {locale === "zh" ? item.qZh : item.qEn}
                  </h3>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {locale === "zh" ? item.aZh : item.aEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
