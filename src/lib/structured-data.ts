import { siteConfig } from "@/content/site";
import { asLocale } from "@/content/types";
import type { ContentSummary } from "@/lib/content/types";

/** Article JSON-LD for story and blog detail pages. Only real fields are emitted. */
export function buildArticleJsonLd(entry: ContentSummary) {
  const locale = asLocale(entry.locale);
  const brandName = locale === "en" ? siteConfig.name.en : siteConfig.name.bn;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${siteConfig.url}${entry.href}#article`,
    headline: entry.title,
    description: entry.excerpt ?? entry.summary ?? "",
    inLanguage: locale === "bn" ? "bn-BD" : "en-US",
    url: `${siteConfig.url}${entry.href}`,
    mainEntityOfPage: `${siteConfig.url}${entry.href}`,
    articleSection: entry.categoryName,
    ...(entry.publishedAt ? { datePublished: entry.publishedAt } : {}),
    image: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/brand/YT-Logo-Same.png`,
      width: 1237,
      height: 1237,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: brandName,
      url: siteConfig.url,
    },
  };
}
