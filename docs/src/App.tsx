import { useEffect, useState } from "react";
import {
  ArrowRight,
  CloudUpload,
  Cpu,
  Download,
  ExternalLink,
  Keyboard,
  Languages,
  Moon,
  Sun,
  Terminal,
  Usb,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { TerminalDemo } from "@/components/TerminalDemo";
import { TinyBloodLogo } from "@/components/TinyBloodLogo";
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
import { REPO_NAME, REPO_OWNER, useLatestRelease } from "@/lib/release";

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
  const [locale, setLocale] = useState<Locale>("zh");
  const [dark, setDark] = useState(true);
  const [selectedFamily, setSelectedFamily] = useState<"All" | BoardFamily>("All");
  const release = useLatestRelease();
  const pkgSpec = `github:${REPO_OWNER}/${REPO_NAME}@${release.tag}`;
  const t = COPY[locale];
  const purchaseSources = PURCHASE_SOURCES[locale];
  const visibleBoards =
    selectedFamily === "All"
      ? BOARD_SPECS
      : BOARD_SPECS.filter((board) => board.badge === selectedFamily);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  }, [locale]);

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

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#install" className="transition-colors hover:text-foreground">
              {t.navInstall}
            </a>
            <a href="#playground" className="transition-colors hover:text-foreground">
              {t.navPlayground}
            </a>
            <a href="#flasher" className="transition-colors hover:text-foreground">
              {t.navFlasher}
            </a>
            <a href="#shortcuts" className="transition-colors hover:text-foreground">
              {t.navShortcuts}
            </a>
            <a href="#boards" className="transition-colors hover:text-foreground">
              {t.navBoards}
            </a>
            <a href="#deploy" className="transition-colors hover:text-foreground">
              {t.navDeploy}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocale((prev) => (prev === "zh" ? "en" : "zh"))}
            >
              <Languages className="size-3.5" />
              <span>{locale === "zh" ? "中文 / EN" : "EN / 中文"}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setDark((prev) => !prev)}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-border/70 bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="max-w-4xl space-y-6">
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
              <div className="pt-4 max-w-3xl">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {t.quickInstallLabel}
                </p>
                <CodeBlock
                  label={`install (${release.tag})`}
                  code={`blood new my-firmware\ncd my-firmware\nblood pkg add ${pkgSpec}\nblood pkg lock`}
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </div>
            </div>
          </div>
        </section>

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
                  label="check blood cli"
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
                  label="verify toolchain"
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
                  label="ESP8266 WiFi Scanner Demo"
                  code="blood run tinyblood.demo.esp8266_wifi_scanner.main"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
                <CodeBlock
                  label="ESP32-C3 Controller Demo"
                  code="blood run"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>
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
                        <div className="flex items-center gap-2.5">
                          {purchaseSources.map((source) => (
                            <a
                              key={source.id}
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </section>

        <section id="deploy" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <CloudUpload className="size-4" />
              <span>{t.navDeploy}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.deployTitle}
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              {t.deploySubtitle}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>GitHub Pages / Static Build</CardTitle>
                <CardDescription>
                  {locale === "zh"
                    ? "生成静态文件至 docs/dist，可直接发布到 GitHub Pages。"
                    : "Builds static assets into docs/dist ready for GitHub Pages."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label="docs build"
                  code={"cd docs\nnpm install\nnpm run build"}
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AWS S3 Sync</CardTitle>
                <CardDescription>
                  {locale === "zh"
                    ? "将编译后的静态 HTML/JS/CSS 同步到 S3 存储桶。"
                    : "Syncs compiled static HTML, JS, and CSS directly to an S3 bucket."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock
                  label="aws s3"
                  code="aws s3 sync docs/dist s3://<your-bucket-name> --delete"
                  copyText={t.copy}
                  copiedText={t.copied}
                />
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 py-8">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 text-center text-xs text-muted-foreground sm:px-6">
          <TinyBloodLogo className="size-5" />
          <span>{t.footerNote}</span>
        </div>
      </footer>
    </div>
  );
}
