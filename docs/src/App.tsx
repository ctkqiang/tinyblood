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
  Menu,
  MonitorSmartphone,
  Moon,
  Sun,
  Terminal,
  Usb,
  X,
} from "lucide-react";
import { AgentSkillsSection } from "@/components/AgentSkillsSection";
import { ApiReference } from "@/components/ApiReference";
import { BenchmarkSection } from "@/components/BenchmarkSection";
import { CodeBlock } from "@/components/CodeBlock";
import { Footer } from "@/components/Footer";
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
import { REPO_NAME, REPO_OWNER, useLatestRelease } from "@/lib/release";
import { GITEA_REPO_URL, GITEE_REPO_URL, GITLAB_REPO_URL, REPO_URL, syncDocumentSeo } from "@/lib/seo";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function GitLabIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22.65 14.39 12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94Z" />
    </svg>
  );
}

function GiteeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296Z" />
    </svg>
  );
}

function GiteaIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.204 4.918c-1.855 0-3.377.968-3.924 2.52-.542 1.542-.298 3.635.756 5.286.993 1.555 2.456 2.677 4.212 3.095.925 2.095 2.138 3.263 4.028 3.263h7.367c2.905 0 4.66-2.507 5.66-5.222 1.07-2.906 1.652-6.774 1.696-8.463a.457.457 0 0 0-.457-.479H4.204Zm0 2.103h.986c-.094 2.313-.035 4.434.477 6.325-.997-.39-1.894-1.15-2.52-2.13-.704-1.102-.868-2.448-.535-3.395.214-.607.723-.8 1.592-.8Zm9.78 1.028a.486.486 0 0 1 .486.486v1.69a1.48 1.48 0 0 1 .93.93h1.69a.486.486 0 1 1 0 .972h-1.69a1.48 1.48 0 0 1-.93.93v1.69a.486.486 0 1 1-.972 0v-1.69a1.48 1.48 0 0 1-.93-.93h-1.69a.486.486 0 1 1 0-.972h1.69a1.48 1.48 0 0 1 .93-.93v-1.69a.486.486 0 0 1 .486-.486Z" />
    </svg>
  );
}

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sectionByKey: Record<string, string> = {
      "1": "features",
      "2": "benchmarks",
      "3": "install",
      "4": "playground",
      "5": "flasher",
      "6": "faq",
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      const editing =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);
      const mod = event.metaKey || event.ctrlKey;

      if (event.key === "Escape") {
        setShortcutsOpen(false);
        setMobileMenuOpen(false);
        if (editing && target) {
          target.blur();
        }
        return;
      }
      if (mod && (event.key === "k" || event.key === "K")) {
        event.preventDefault();
        document.getElementById("api")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (editing || mod || event.altKey) return;
      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (event.key === "l") {
        setLocale((prev) => {
          const next: Locale = prev === "zh" ? "en" : "zh";
          persistLocaleOverride(next);
          return next;
        });
      } else if (event.key === "d") {
        const nextResolved: ResolvedTheme = dark ? "light" : "dark";
        const nextPref: ThemePreference =
          nextResolved === systemTheme ? "system" : nextResolved;
        setThemePref(nextPref);
        persistThemePreference(nextPref);
      } else if (sectionByKey[event.key]) {
        document
          .getElementById(sectionByKey[event.key])
          ?.scrollIntoView({ behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dark, systemTheme]);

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
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <TinyBloodLogo className="size-8 shrink-0 sm:size-9" />
            <div className="flex flex-col">
              <span className="whitespace-nowrap text-sm font-bold tracking-tight">TinyBlood</span>
              <span className="hidden whitespace-nowrap text-[11px] text-muted-foreground 2xl:block">{t.brandSub}</span>
            </div>
          </a>

          <nav className="hidden items-center gap-3.5 text-[13px] font-medium text-muted-foreground xl:flex">
            <a href="#features" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navFeatures}
            </a>
            <a href="#benchmarks" className="whitespace-nowrap transition-colors hover:text-foreground">
              {locale === "zh" ? "实测基准" : "Benchmarks"}
            </a>
            <a href="#install" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navInstall}
            </a>
            <a href="#api" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navApi}
            </a>
            <a href="#playground" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navPlayground}
            </a>
            <a href="#ui-playground" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navUiPlayground}
            </a>
            <a href="#flasher" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navFlasher}
            </a>
            <a href="#boards" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navBoards}
            </a>
            <a href="#skills" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navSkills}
            </a>
            <a href="#faq" className="whitespace-nowrap transition-colors hover:text-foreground">
              {t.navFaq}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              title="GitHub: github.com/ctkqiang/tinyblood"
              className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border border-border/80 bg-card/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:inline-flex"
            >
              <GitHubIcon className="size-3.5 shrink-0" />
              <span>GitHub</span>
            </a>
            <a
              href={GITLAB_REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              title="GitLab: gitlab.com/ctkqiang/tinyblood"
              className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border border-border/80 bg-card/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-orange-500/60 hover:text-orange-500 sm:inline-flex"
            >
              <GitLabIcon className="size-3.5 shrink-0 text-orange-500" />
              <span>GitLab</span>
            </a>
            <a
              href={GITEE_REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              title="Gitee: gitee.com/ctkqiang/tinyblood"
              className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border border-border/80 bg-card/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-red-600/60 hover:text-red-600 2xl:inline-flex"
            >
              <GiteeIcon className="size-3.5 shrink-0 text-red-600" />
              <span>Gitee</span>
            </a>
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
                locale === "zh" ? "快捷键帮助 (?)" : "Keyboard shortcuts (?)"
              }
              title={
                locale === "zh"
                  ? "跨平台快捷键 (?)"
                  : "Keyboard shortcuts (?)"
              }
              onClick={() => setShortcutsOpen((prev) => !prev)}
            >
              <Keyboard className="size-4" />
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
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden"
              aria-expanded={mobileMenuOpen}
              aria-label={
                locale === "zh"
                  ? mobileMenuOpen
                    ? "关闭导航菜单"
                    : "打开导航菜单"
                  : mobileMenuOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
              }
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
        {mobileMenuOpen ? (
          <nav className="border-t border-border/80 bg-background/95 px-4 py-3 backdrop-blur-md xl:hidden">
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <GitHubIcon className="size-3.5 shrink-0" />
                <span>GitHub</span>
              </a>
              <a
                href={GITLAB_REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-orange-500/35 bg-orange-500/10 px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-orange-500/60"
              >
                <GitLabIcon className="size-3.5 shrink-0 text-orange-500" />
                <span>GitLab</span>
              </a>
              <a
                href={GITEE_REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-red-600/35 bg-red-600/10 px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-red-600/60"
              >
                <GiteeIcon className="size-3.5 shrink-0 text-red-600" />
                <span>Gitee</span>
              </a>
              <a
                href={GITEA_REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-lime-600/35 bg-lime-600/10 px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-lime-600/60"
              >
                <GiteaIcon className="size-3.5 shrink-0 text-lime-600" />
                <span>Gitea</span>
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { href: "#features", label: t.navFeatures },
                { href: "#benchmarks", label: locale === "zh" ? "实测基准" : "Benchmarks" },
                { href: "#install", label: t.navInstall },
                { href: "#api", label: t.navApi },
                { href: "#playground", label: t.navPlayground },
                { href: "#ui-playground", label: t.navUiPlayground },
                { href: "#flasher", label: t.navFlasher },
                { href: "#boards", label: t.navBoards },
                { href: "#skills", label: t.navSkills },
                { href: "#faq", label: t.navFaq },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-border/70 bg-card/80 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        ) : null}
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-border/70 bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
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
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-xl border border-border/90 bg-card/90 px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    <GitHubIcon className="size-4 shrink-0" />
                    <span>{locale === "zh" ? "GitHub 源码仓库" : "GitHub Repository"}</span>
                    <span className="hidden font-mono text-[11px] font-normal text-muted-foreground sm:inline">
                      ctkqiang/tinyblood
                    </span>
                    <ExternalLink className="size-3 opacity-70" />
                  </a>
                  <a
                    href={GITLAB_REPO_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-xl border border-orange-500/35 bg-orange-500/[0.08] px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-orange-500/60"
                  >
                    <GitLabIcon className="size-4 shrink-0 text-orange-500" />
                    <span>{locale === "zh" ? "GitLab 镜像仓库" : "GitLab Mirror"}</span>
                    <span className="hidden font-mono text-[11px] font-normal text-muted-foreground sm:inline">
                      gitlab.com/ctkqiang/tinyblood
                    </span>
                    <ExternalLink className="size-3 opacity-70" />
                  </a>
                  <a
                    href={GITEE_REPO_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-xl border border-red-600/35 bg-red-600/[0.08] px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-red-600/60"
                  >
                    <GiteeIcon className="size-4 shrink-0 text-red-600" />
                    <span>{locale === "zh" ? "Gitee 镜像仓库" : "Gitee Mirror"}</span>
                    <span className="hidden font-mono text-[11px] font-normal text-muted-foreground sm:inline">
                      gitee.com/ctkqiang/tinyblood
                    </span>
                    <ExternalLink className="size-3 opacity-70" />
                  </a>
                  <a
                    href={GITEA_REPO_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-xl border border-lime-600/35 bg-lime-600/[0.08] px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-lime-600/60"
                  >
                    <GiteaIcon className="size-4 shrink-0 text-lime-600" />
                    <span>{locale === "zh" ? "Gitea 镜像仓库" : "Gitea Mirror"}</span>
                    <span className="hidden font-mono text-[11px] font-normal text-muted-foreground sm:inline">
                      gitea.com/ctkqiang/tinyblood
                    </span>
                    <ExternalLink className="size-3 opacity-70" />
                  </a>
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
                    code={`blood new my-firmware\ncd my-firmware\nblood pkg add ${pkgSpec} --allow-ffi\nblood pkg lock`}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />
                </div>
              </div>

              <div className="min-w-0 space-y-4 lg:col-span-5">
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

        <BenchmarkSection locale={locale} />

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
                  code={`blood pkg add ${pkgSpec} --allow-ffi\nblood pkg lock`}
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
              <CardContent className="space-y-4">
                <figure className="overflow-hidden rounded-xl border border-border/80 bg-muted/20">
                  <img
                    src="./images/studio-portal.png"
                    alt={
                      locale === "zh"
                        ? "TinyBlood Studio 纯 Blood 本地硬件工作台实时 USB 遥测界面"
                        : "TinyBlood Studio pure-Blood localhost hardware profiler streaming live USB telemetry"
                    }
                    width={1024}
                    height={518}
                    loading="lazy"
                    className="h-auto w-full object-cover"
                  />
                  <figcaption className="border-t border-border/70 px-3 py-2 text-xs text-muted-foreground">
                    {locale === "zh"
                      ? "TinyBlood Studio 实机截图（127.0.0.1:4177）：自动连接 USB 串口并实时绘制 SRAM 时间线、引脚遥测与热点增量。"
                      : "Live capture of TinyBlood Studio (127.0.0.1:4177) auto-connected over USB, plotting real-time SRAM timeline curves and hardware pin telemetry."}
                  </figcaption>
                </figure>
                <div className="grid gap-4 md:grid-cols-2">
                  <CodeBlock
                    label={
                      locale === "zh"
                        ? "启动纯 Blood 本地门户与跨网分享 (127.0.0.1:4177)"
                        : "Launch Pure-Blood Studio & Remote Tunnel (127.0.0.1:4177)"
                    }
                    code={`make build && ./tinyblood studio\n./tinyblood studio --share`}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />
                  <CodeBlock
                    label={
                      locale === "zh"
                        ? "免硬件试跑官方 /demo 示例"
                        : "Run Built-in /demo Firmwares Locally"
                    }
                    code={`blood run tinyblood.demo.m5stack_c1_wifi_analyzer_ui.main\nblood run tinyblood.demo.esp8266_wifi_scanner.main`}
                    copyText={t.copy}
                    copiedText={t.copied}
                  />
                </div>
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

            <div className="grid gap-3 md:hidden">
              {visibleBoards.map((board) => (
                <Card key={`mobile-${board.key}`} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground">{board.name}</div>
                      <div className="font-mono text-xs text-primary">.{board.key}</div>
                    </div>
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
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-border/70 bg-muted/30 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground">{t.colArch}</span>
                      <div className="font-mono font-medium">{board.arch}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">{t.colSram} / {t.colFlash}</span>
                      <div className="font-mono font-medium">{board.sram} / {board.flash}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">{t.colVolt} / {t.colCurr}</span>
                      <div className="font-mono font-medium">{board.voltage} · {board.maxCurrent}</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">{t.colBaud}</span>
                      <div className="font-mono font-medium">{board.defaultBaud}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5">
                    {purchaseSources.map((source) => (
                      <a
                        key={`mobile-${board.key}-${source.id}`}
                        href={source.searchUrl(
                          locale === "zh" ? `${board.name} 开发板` : board.name,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-foreground"
                      >
                        {source.label}
                        <ExternalLink className="size-3" />
                      </a>
                    ))}
                  </div>
                </Card>
              ))}
            </div>

            <Card className="hidden overflow-hidden md:block">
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

      <Footer locale={locale} />

      {shortcutsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShortcutsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Keyboard className="size-4 text-primary" />
                <span>
                  {locale === "zh"
                    ? "跨平台快捷键 (macOS · Linux · Windows)"
                    : "Keyboard Shortcuts (macOS · Linux · Windows)"}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 font-mono text-xs"
                onClick={() => setShortcutsOpen(false)}
              >
                Esc
              </Button>
            </div>
            <div className="grid gap-2 text-xs">
              {[
                ["1 – 6", locale === "zh" ? "快速跳转核心章节（亮点/基准/安装/沙盒/烧录/FAQ）" : "Jump to sections (Features/Bench/Install/Sandbox/Flash/FAQ)"],
                ["Ctrl/⌘ + K", locale === "zh" ? "跳转到完整 API 参考" : "Jump to API Reference"],
                ["l", locale === "zh" ? "即时切换中文 / English" : "Toggle Chinese / English"],
                ["d", locale === "zh" ? "即时切换深色 / 浅色主题" : "Toggle Dark / Light theme"],
                ["? / Esc", locale === "zh" ? "打开或关闭快捷键说明" : "Toggle shortcuts / Close modal"],
              ].map(([keys, desc]) => (
                <div
                  key={keys}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/40 px-3 py-2"
                >
                  <span className="text-muted-foreground">{desc}</span>
                  <kbd className="shrink-0 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
