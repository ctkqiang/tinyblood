import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpenText,
  Bot,
  Cpu,
  Download,
  ExternalLink,
  Keyboard,
  Languages,
  MonitorSmartphone,
  Moon,
  Sun,
  Terminal,
  Usb,
} from "lucide-react";
import { AgentSkillsSection } from "@/components/AgentSkillsSection";
import { ApiReference } from "@/components/ApiReference";
import { CodeBlock } from "@/components/CodeBlock";
import {
  FaqSection,
  FeatureShowcaseSection,
} from "@/components/MarketingSections";
import { TerminalDemo } from "@/components/TerminalDemo";
import { TinyBloodLogo } from "@/components/TinyBloodLogo";
import { UiPlayground } from "@/components/UiPlayground";
import { WebSerialFlasher } from "@/components/WebSerialFlasher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  BOARD_SPECS,
  COPY,
  PURCHASE_SOURCES,
  SHORTCUTS,
  STARTER_BLOOD_CODE,
  type BoardFamily,
  type Locale,
} from "@/data/content";
import { HERO_METRICS, MARKETING_COPY } from "@/data/marketing";
import { UI_PLAYGROUND_COPY } from "@/lib/uiPlayground";
import {
  applyResolvedTheme,
  detectSystemLocale,
  detectSystemTheme,
  hasExplicitLocalePreference,
  persistLocaleOverride,
  persistThemePreference,
  resolveInitialLocale,
  resolveInitialThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/preferences";
import { RELEASES_URL, REPO_NAME, REPO_OWNER, useLatestRelease } from "@/lib/release";
import { REPO_URL, syncDocumentSeo } from "@/lib/seo";

const BOARD_FAMILIES: Array<"All" | BoardFamily> = [
  "All",
  "Arduino",
  "ESP",
  "Raspberry Pi",
  "STM32",
  "Adafruit",
  "Teensy",
  "AVR",
];

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => resolveInitialLocale());
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    resolveInitialThemePreference()
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    detectSystemTheme()
  );
  const [selectedFamily, setSelectedFamily] = useState<"All" | BoardFamily>("All");
  const release = useLatestRelease();
  const pkgSpec = `github:${REPO_OWNER}/${REPO_NAME}@${release.tag}`;
  const t = COPY[locale];
  const m = MARKETING_COPY[locale];
  const purchaseSources = PURCHASE_SOURCES[locale];
  const resolvedTheme: ResolvedTheme =
    themePref === "system" ? systemTheme : themePref;
  const dark = resolvedTheme === "dark";
  const visibleBoards =
    selectedFamily === "All"
      ? BOARD_SPECS
      : BOARD_SPECS.filter((board) => board.badge === selectedFamily);

  useEffect(() => {
    applyResolvedTheme(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    setSystemTheme(media.matches ? "dark" : "light");
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handleChange);
      return () => media.removeEventListener("change", handleChange);
    }
    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, []);

  useEffect(() => {
    syncDocumentSeo(locale);
  }, [locale]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleLanguageChange = () => {
      if (!hasExplicitLocalePreference()) {
        setLocale(detectSystemLocale());
      }
    };
    window.addEventListener("languagechange", handleLanguageChange);
    return () => window.removeEventListener("languagechange", handleLanguageChange);
  }, []);

  const handleToggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "zh" ? "en" : "zh";
      persistLocaleOverride(next);
      return next;
    });
  };

  const handleToggleTheme = () => {
    const nextResolved: ResolvedTheme = dark ? "light" : "dark";
    const nextPref: ThemePreference =
      nextResolved === systemTheme ? "system" : nextResolved;
    setThemePref(nextPref);
    persistThemePreference(nextPref);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <TinyBloodLogo className="size-9" />
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight">TinyBlood</span>
              <span className="text-[11px] text-muted-foreground">{t.brandSub}</span>
            </div>
          </a>

          <nav className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              {t.navFeatures}
            </a>
            <a href="#install" className="transition-colors hover:text-foreground">
              {t.navInstall}
            </a>
            <a href="#api" className="transition-colors hover:text-foreground">
              {t.navApi}
            </a>
            <a href="#playground" className="transition-colors hover:text-foreground">
              {t.navPlayground}
            </a>
            <a href="#ui-playground" className="transition-colors hover:text-foreground">
              {t.navUiPlayground}
            </a>
            <a href="#flasher" className="transition-colors hover:text-foreground">
              {t.navFlasher}
            </a>
            <a href="#boards" className="transition-colors hover:text-foreground">
              {t.navBoards}
            </a>
            <a href="#skills" className="transition-colors hover:text-foreground">
              {t.navSkills}
            </a>
            <a href="#faq" className="transition-colors hover:text-foreground">
              {t.navFaq}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              aria-label={
                locale === "zh" ? "切换语言" : "Switch language"
              }
              title={
                locale === "zh" ? "切换界面语言" : "Switch documentation language"
              }
              onClick={handleToggleLocale}
            >
              <Languages className="size-3.5" />
              <span>{locale === "zh" ? "中文" : "English"}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={
                locale === "zh"
                  ? dark
                    ? "切换到浅色主题"
                    : "切换到深色主题"
                  : dark
                    ? "Switch to light theme"
                    : "Switch to dark theme"
              }
              title={
                locale === "zh"
                  ? dark
                    ? "切换到浅色主题"
                    : "切换到深色主题"
                  : dark
                    ? "Switch to light theme"
                    : "Switch to dark theme"
              }
              onClick={handleToggleTheme}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-border/70 bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="bg-background/90 px-3 py-1 text-xs">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    {t.heroBadge}
                  </Badge>
                  <a
                    href={release.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-xs font-mono font-medium text-foreground transition-colors hover:bg-primary/20"
                  >
                    <span>
                      {locale === "zh" ? "最新版本" : "Latest Release"}: {release.tag}
                    </span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-5xl leading-[1.15]">
                  {t.heroTitle}
                </h1>
                <p className="text-base text-muted-foreground sm:text-lg leading-relaxed">
                  {t.heroDesc}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button asChild size="lg">
                    <a href="#install">
                      {t.heroPrimaryCta}
                      <ArrowRight className="size-4" />
                    </a>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="bg-background/90">
                    <a href="#playground">{t.heroSecondaryCta}</a>
                  </Button>
                </div>
                <div className="pt-2">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {t.quickInstallLabel}
                  </p>
                  <CodeBlock
                    label={
                      locale === "zh"
                        ? `安装 (${release.tag})`
                        : `install (${release.tag})`
                    }
                    code={`blood new my-firmware\ncd my-firmware\nblood pkg add ${pkgSpec}\nblood pkg lock`}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <figure className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xl">
                  <div className="relative">
                    <img
                      src="./images/hero-workbench.jpg"
                      alt={m.heroImageCaption}
                      width={1344}
                      height={756}
                      fetchPriority="high"
                      decoding="async"
                      className="aspect-video w-full object-cover"
                    />
                    <div className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-zinc-950/75 px-3 py-1 text-[11px] font-mono text-zinc-100 backdrop-blur-md">
                      {m.heroImageBadge}
                    </div>
                  </div>
                  <figcaption className="border-t border-border/70 px-4 py-2.5 text-xs text-muted-foreground">
                    {m.heroImageCaption}
                  </figcaption>
                </figure>

                <div className="grid grid-cols-2 gap-3">
                  {HERO_METRICS.map((metric) => (
                    <div
                      key={metric.labelEn}
                      className="rounded-xl border border-border/80 bg-card/90 p-3.5 shadow-sm backdrop-blur-sm"
                    >
                      <div className="font-mono text-2xl font-bold tracking-tight text-primary">
                        {metric.value}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-foreground">
                        {locale === "zh" ? metric.labelZh : metric.labelEn}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {locale === "zh" ? metric.subZh : metric.subEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <FeatureShowcaseSection locale={locale} />

        <section id="install" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Download className="size-4" />
              <span>{t.navInstall}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.installTitle}</h2>
            <p className="text-sm text-muted-foreground sm:text-base">{t.installSubtitle}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t.installStep1Title}</CardTitle>
                <CardDescription>{t.installStep1Desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label={locale === "zh" ? "检查 Blood CLI" : "check blood cli"}
                  code="blood --help"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.installStep2Title}</CardTitle>
                <CardDescription>{t.installStep2Desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label={`github:${REPO_OWNER}/${REPO_NAME}`}
                  code={`blood pkg add ${pkgSpec}\nblood pkg lock`}
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.installStep3Title}</CardTitle>
                <CardDescription>{t.installStep3Desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label={locale === "zh" ? "验证工具链" : "verify toolchain"}
                  code={"blood check\nblood test\nblood lint"}
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>{t.installStep4Title}</CardTitle>
                <CardDescription>{t.installStep4Desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label="main.blood"
                  code={STARTER_BLOOD_CODE}
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>
          </div>
        </section>

        <section
          id="api"
          className="border-t border-border/70 bg-muted/15 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 max-w-3xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <BookOpenText className="size-4" />
                <span>{t.navApi}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.apiTitle}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {t.apiSubtitle}
              </p>
            </div>

            <ApiReference locale={locale} />
          </div>
        </section>

        <section
          id="playground"
          className="border-y border-border/70 bg-muted/25 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Terminal className="size-4" />
                <span>{t.navPlayground}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.playgroundTitle}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {t.playgroundSubtitle}
              </p>
            </div>

            <TerminalDemo locale={locale} />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t.localDemoTitle}</CardTitle>
                <CardDescription>{t.localDemoDesc}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <CodeBlock
                  label={
                    locale === "zh"
                      ? "ESP8266 WiFi 扫描器演示"
                      : "ESP8266 WiFi Scanner Demo"
                  }
                  code="blood run tinyblood.demo.esp8266_wifi_scanner.main"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
                <CodeBlock
                  label={
                    locale === "zh"
                      ? "ESP32-S3 Material 屏幕 HUD 演示"
                      : "ESP32-S3 Material Screen HUD Demo"
                  }
                  code="blood run tinyblood.demo.esp32_s3_material_hud.main"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>
          </div>
        </section>

        <section
          id="ui-playground"
          className="border-b border-border/70 bg-background py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <MonitorSmartphone className="size-4" />
                <span>{UI_PLAYGROUND_COPY[locale].sectionBadge}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {UI_PLAYGROUND_COPY[locale].title}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {UI_PLAYGROUND_COPY[locale].subtitle}
              </p>
            </div>

            <UiPlayground locale={locale} />
          </div>
        </section>

        <section id="flasher" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Usb className="size-4" />
              <span>{t.navFlasher}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.flasherTitle}
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              {t.flasherSubtitle}
            </p>
          </div>

          <WebSerialFlasher locale={locale} />
        </section>

        <section id="shortcuts" className="border-t border-border/70 bg-muted/20 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Keyboard className="size-4" />
              <span>{t.navShortcuts}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.shortcutsTitle}
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              {t.shortcutsSubtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SHORTCUTS.map((item) => (
              <Card key={item.key} className="hover:border-primary/40">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">
                      {locale === "zh" ? item.titleZh : item.titleEn}
                    </CardTitle>
                    <kbd className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                      {item.key}
                    </kbd>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {locale === "zh" ? item.descZh : item.descEn}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          </div>
        </section>

        <section id="boards" className="border-t border-border/70 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 max-w-3xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Cpu className="size-4" />
                <span>{t.navBoards}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.boardsTitle}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {t.boardsSubtitle}
              </p>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {BOARD_FAMILIES.map((family) => {
                const count =
                  family === "All"
                    ? BOARD_SPECS.length
                    : BOARD_SPECS.filter((b) => b.badge === family).length;
                const active = selectedFamily === family;
                return (
                  <button
                    key={family}
                    type="button"
                    onClick={() => setSelectedFamily(family)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {family === "All" ? t.allFamilies : family} ({count})
                  </button>
                );
              })}
            </div>

            <Card className="overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>{t.colTarget}</TableHead>
                    <TableHead>{t.colBoard}</TableHead>
                    <TableHead>{t.colFamily}</TableHead>
                    <TableHead>{t.colArch}</TableHead>
                    <TableHead>{t.colSram}</TableHead>
                    <TableHead>{t.colFlash}</TableHead>
                    <TableHead>{t.colVolt}</TableHead>
                    <TableHead>{t.colCurr}</TableHead>
                    <TableHead>{t.colBaud}</TableHead>
                    <TableHead>{t.colPurchase}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleBoards.map((board) => (
                    <TableRow key={board.key}>
                      <TableCell className="font-mono text-xs text-primary">
                        .{board.key}
                      </TableCell>
                      <TableCell className="font-semibold">{board.name}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            board.badge === "ESP"
                              ? "default"
                              : board.badge === "Arduino" || board.badge === "AVR"
                                ? "success"
                                : board.badge === "Raspberry Pi" || board.badge === "STM32"
                                  ? "warning"
                                  : "secondary"
                          }
                        >
                          {board.badge}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{board.arch}</TableCell>
                      <TableCell className="font-mono text-xs">{board.sram}</TableCell>
                      <TableCell className="font-mono text-xs">{board.flash}</TableCell>
                      <TableCell className="font-mono text-xs">{board.voltage}</TableCell>
                      <TableCell className="font-mono text-xs">{board.maxCurrent}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {board.defaultBaud}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5 whitespace-nowrap">
                          {purchaseSources.map((source) => (
                            <a
                              key={source.id}
                              href={source.searchUrl(
                                locale === "zh" ? `${board.name} 开发板` : board.name,
                              )}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-primary transition-colors hover:text-foreground"
                            >
                              {source.label}
                              <ExternalLink className="size-3" />
                            </a>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </section>

        <section id="skills" className="border-t border-border/70 bg-muted/15 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 max-w-3xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Bot className="size-4" />
                <span>{t.navSkills}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.skillsTitle}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {t.skillsSubtitle}
              </p>
            </div>

            <AgentSkillsSection locale={locale} />
          </div>
        </section>

        <FaqSection locale={locale} />
      </main>

      <footer className="border-t border-border/70 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <TinyBloodLogo className="size-5" />
            <span>{t.footerNote}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {m.footerRepo}
            </a>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {m.footerReleases}
            </a>
            <a
              href="./llms.txt"
              className="transition-colors hover:text-foreground"
            >
              {m.footerLlms}
            </a>
            <a
              href="./sitemap.xml"
              className="transition-colors hover:text-foreground"
            >
              {m.footerSitemap}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
