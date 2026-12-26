import type { AppLocale } from "@/i18n/routing";

export type LocalizedText = Record<AppLocale, string>;

export function pickLocalized(text: LocalizedText, locale: string): string {
  return text[locale === "en" ? "en" : "bn"];
}

export function asLocale(locale: string): AppLocale {
  return locale === "en" ? "en" : "bn";
}
