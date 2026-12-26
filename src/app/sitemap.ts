import type { MetadataRoute } from "next";
import { categories } from "@/content/categories";
import { siteConfig } from "@/content/site";
import { routing } from "@/i18n/routing";
import { getAllContentRoutes } from "@/lib/content";
import { getBuildTimestamp } from "@/lib/site-time";

const STATIC_PATHS = [
  "",
  "/explore",
  "/categories",
  "/blog",
  "/about",
  "/research-policy",
  "/contact",
];

function urlFor(locale: string, path: string) {
  return `${siteConfig.url}/${locale}${path}`;
}

function languagesFor(path: string) {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale === "bn" ? "bn-BD" : "en-US", urlFor(locale, path)]),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date(await getBuildTimestamp());
  const paths = [
    ...STATIC_PATHS,
    ...categories.map((category) => `/categories/${category.slug}`),
    ...getAllContentRoutes().map((route) =>
      route.kind === "story"
        ? `/stories/${route.slug}`
        : `/blog/${route.slug}`,
    ),
  ];

  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: urlFor(locale, path),
      lastModified,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : path.startsWith("/categories") ? 0.7 : 0.6,
      alternates: { languages: languagesFor(path) },
    })),
  );
}
