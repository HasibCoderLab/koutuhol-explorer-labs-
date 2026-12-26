import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { routing, type AppLocale } from "@/i18n/routing";
import type { LocalizedText } from "@/content/types";

const OG_IMAGE = {
  url: "/brand/YT-Logo-Same.png",
  width: 1237,
  height: 1237,
};

export function localizedPath(locale: AppLocale, path: string) {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

interface PageMetadataInput {
  locale: AppLocale;
  /** Path without locale prefix, e.g. "/" or "/explore". */
  path: string;
  title: string;
  description: string;
  /** Set to make the title absolute instead of using the layout template. */
  absoluteTitle?: boolean;
  ogAlt: string;
}

/**
 * Builds localized metadata with canonical + hreflang alternates and Open
 * Graph / Twitter tags. Keeping this in one helper means every page gets the
 * same bilingual SEO treatment.
 */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle = false,
  ogAlt,
}: PageMetadataInput): Metadata {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l === "bn" ? "bn-BD" : "en-US", localizedPath(l, path)]),
  );

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: {
        ...languages,
        "x-default": localizedPath(routing.defaultLocale, path),
      },
    },
    openGraph: {
      type: "website",
      siteName: locale === "bn" ? siteConfig.name.bn : siteConfig.name.en,
      title,
      description,
      url: localizedPath(locale, path),
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
      images: [{ ...OG_IMAGE, alt: ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ ...OG_IMAGE, alt: ogAlt }],
    },
  };
}

export function pick(text: LocalizedText, locale: AppLocale) {
  return text[locale];
}
