import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Globe,
  HeartHandshake,
  Mail,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { TinyBloodLogo } from "@/components/TinyBloodLogo";
import { Badge } from "@/components/ui/badge";
import { COPY, type Locale } from "@/data/content";
import { MARKETING_COPY } from "@/data/marketing";
import {
  MAINTAINER_CONTACTS,
  OPEN_SOURCE_STANCE_COPY,
  SUPPORT_CAMPAIGN_URL,
  type ContactLink,
} from "@/data/stance";
import { RELEASES_URL } from "@/lib/release";
import { GITEA_REPO_URL, GITEE_REPO_URL, GITLAB_REPO_URL, REPO_URL } from "@/lib/seo";

interface FooterProps {
  locale: Locale;
}

function renderDirectIcon(id: ContactLink["id"]) {
  if (id === "email") {
    return <Mail className="size-3.5 shrink-0 text-primary" />;
  }
  if (id === "website") {
    return <Globe className="size-3.5 shrink-0 text-primary" />;
  }
  return <Code2 className="size-3.5 shrink-0 text-primary" />;
}

export function Footer({ locale }: FooterProps) {
  const t = COPY[locale];
  const m = MARKETING_COPY[locale];
  const stance = OPEN_SOURCE_STANCE_COPY[locale];
  const directContacts = MAINTAINER_CONTACTS.filter(
    (item) => item.group === "direct",
  );
  const socialContacts = MAINTAINER_CONTACTS.filter(
    (item) => item.group === "social",
  );

  return (
    <footer className="border-t border-border/80 bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-primary/30 bg-primary/[0.06] p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <HeartHandshake className="size-4" />
                <span>{stance.eyebrow}</span>
              </div>
              <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                {stance.headline}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {stance.body}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <a
                href={SUPPORT_CAMPAIGN_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <span>{stance.supportLabel}:</span>
                <span className="font-mono underline decoration-primary-foreground/60 underline-offset-2">
                  {stance.supportUrlText}
                </span>
                <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href="#faq-open-source-stance"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/90 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span>{stance.readFaqLabel}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-10 py-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <a href="#top" className="inline-flex items-center gap-2.5">
              <TinyBloodLogo className="size-8" />
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-foreground">
                  TinyBlood
                </span>
                <span className="text-xs text-muted-foreground">
                  {t.footerNote}
                </span>
              </div>
            </a>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1.5 font-mono text-[11px]">
                <ShieldCheck className="size-3 text-emerald-500" />
                <span>MITNC-1.1</span>
              </Badge>
              <Badge variant="secondary" className="text-[11px]">
                {locale === "zh" ? "零遥测 · 开源优先" : "Zero Telemetry · Open Source"}
              </Badge>
            </div>

            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {stance.projectHeading}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-between gap-1.5 rounded-lg border border-border/80 bg-card/90 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <span className="truncate">{m.footerRepo}</span>
                  <ExternalLink className="size-3 shrink-0" />
                </a>
                <a
                  href={GITLAB_REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-between gap-1.5 rounded-lg border border-orange-500/35 bg-orange-500/[0.08] px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-orange-500/60"
                >
                  <span className="truncate">{m.footerGitlab}</span>
                  <ExternalLink className="size-3 shrink-0 text-orange-500" />
                </a>
                <a
                  href={GITEE_REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-between gap-1.5 rounded-lg border border-red-600/35 bg-red-600/[0.08] px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-red-600/60"
                >
                  <span className="truncate">{m.footerGitee}</span>
                  <ExternalLink className="size-3 shrink-0 text-red-600" />
                </a>
                <a
                  href={GITEA_REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-between gap-1.5 rounded-lg border border-lime-600/35 bg-lime-600/[0.08] px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-lime-600/60"
                >
                  <span className="truncate">{m.footerGitea}</span>
                  <ExternalLink className="size-3 shrink-0 text-lime-600" />
                </a>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  <span>{m.footerReleases}</span>
                  <ExternalLink className="size-3" />
                </a>
                <a
                  href="#faq"
                  className="transition-colors hover:text-foreground"
                >
                  {t.navFaq}
                </a>
                <a
                  href="./llms.txt"
                  className="transition-colors hover:text-foreground"
                >
                  {m.footerLlms}
                </a>
                <a
                  href="./llms-full.txt"
                  className="transition-colors hover:text-foreground"
                >
                  {locale === "zh" ? "完整 AI 文档 (llms-full.txt)" : "Full AI Docs (llms-full.txt)"}
                </a>
                <a
                  href="./sitemap.xml"
                  className="transition-colors hover:text-foreground"
                >
                  {m.footerSitemap}
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {stance.contactsHeading}
              </h3>
              <p className="text-xs text-muted-foreground">
                {stance.contactsSub}
              </p>
            </div>
            <ul className="space-y-2">
              {directContacts.map((contact) => {
                const isMail = contact.href.startsWith("mailto:");
                return (
                  <li key={contact.id}>
                    <a
                      href={contact.href}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noreferrer noopener"}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/80 px-3 py-2 text-xs transition-colors hover:border-primary/40 hover:bg-card"
                    >
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        {renderDirectIcon(contact.id)}
                        <span>
                          {locale === "zh" ? contact.labelZh : contact.labelEn}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors group-hover:text-primary">
                        <span>{contact.handle}</span>
                        {!isMail && <ExternalLink className="size-3" />}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center gap-1.5">
              <MessageSquare className="size-3.5 text-primary" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {stance.socialHeading}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {socialContacts.map((contact) => (
                <a
                  key={contact.id}
                  href={contact.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/80 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  <span className="font-medium text-foreground">
                    {locale === "zh" ? contact.labelZh : contact.labelEn}
                  </span>
                  {contact.handle !== contact.labelZh &&
                    contact.handle !== contact.labelEn && (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {contact.handle}
                      </span>
                    )}
                  <ExternalLink className="size-3 shrink-0 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>{stance.copyright}</span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>{stance.openSourceMotto}</span>
            <span aria-hidden="true">·</span>
            <a
              href={SUPPORT_CAMPAIGN_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 font-mono font-medium text-primary transition-colors hover:underline"
            >
              <span>{stance.supportUrlText}</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
