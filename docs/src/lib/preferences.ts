import type { Locale } from "@/data/content";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const LOCALE_STORAGE_KEY = "tinyblood.locale";
export const THEME_STORAGE_KEY = "tinyblood.theme";

export function normalizeLocaleTag(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const lower = tag.trim().toLowerCase();
  if (lower === "zh" || lower.startsWith("zh-") || lower.startsWith("zh_")) {
    return "zh";
  }
  if (lower === "en" || lower.startsWith("en-") || lower.startsWith("en_")) {
    return "en";
  }
  return null;
}

export function detectSystemLocale(): Locale {
  if (typeof navigator === "undefined") {
    return "zh";
  }
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];
  for (const tag of candidates) {
    const matched = normalizeLocaleTag(tag);
    if (matched) {
      return matched;
    }
  }
  return "zh";
}

export function readQueryLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  return normalizeLocaleTag(params.get("lang"));
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeLocaleTag(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function resolveInitialLocale(): Locale {
  return readQueryLocale() ?? readStoredLocale() ?? detectSystemLocale();
}

export function persistLocaleOverride(next: Locale): void {
  if (typeof window === "undefined") return;
  try {
    if (next === detectSystemLocale()) {
      window.localStorage.removeItem(LOCALE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    }
  } catch {
    return;
  }
}

export function hasExplicitLocalePreference(): boolean {
  return readQueryLocale() !== null || readStoredLocale() !== null;
}

export function detectSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function readQueryTheme(): ResolvedTheme | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("theme");
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === "dark" || lower === "light") {
    return lower;
  }
  return null;
}

export function readStoredTheme(): ResolvedTheme | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "dark" || raw === "light") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveInitialThemePreference(): ThemePreference {
  return readQueryTheme() ?? readStoredTheme() ?? "system";
}

export function persistThemePreference(pref: ThemePreference): void {
  if (typeof window === "undefined") return;
  try {
    if (pref === "system") {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, pref);
    }
  } catch {
    return;
  }
}

export function applyResolvedTheme(theme: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function documentTitleForLocale(locale: Locale): string {
  return locale === "zh"
    ? "TinyBlood 文档 — 嵌入式 Blood 固件包与 API 参考"
    : "TinyBlood Docs — Embedded Blood Firmware Package & API Reference";
}

export function applyDocumentLocale(locale: Locale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  document.title = documentTitleForLocale(locale);
}
