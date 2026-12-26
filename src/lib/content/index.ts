import { getCategory } from "@/content/categories";
import type { AppLocale } from "@/i18n/routing";
import { localizedPath } from "@/lib/metadata";
import { mdxModules } from "./registry";
import type { ContentEntry, ContentSummary, MdxModule } from "./types";

export type {
  ContentEntry,
  ContentReference,
  ContentSummary,
  MdxBody,
  MdxFrontmatter,
} from "./types";

function kindPath(kind: "story" | "blog"): string {
  return kind === "story" ? "stories" : "blog";
}

function toEntry(mod: MdxModule): ContentEntry {
  const frontmatter = mod.frontmatter;
  const category = getCategory(frontmatter.category);

  const path = `/${kindPath(frontmatter.kind)}/${frontmatter.slug}`;

  return {
    ...frontmatter,
    href: localizedPath(frontmatter.locale, path),
    path,
    categoryName: category.name[frontmatter.locale],
    Body: mod.default,
  };
}

/** All localized MDX entries, resolved once from the central registry. */
export const contentEntries: ContentEntry[] = mdxModules.map(toEntry);

/** Strips the MDX component so the result can cross into client components. */
export function toSummary(entry: ContentEntry): ContentSummary {
  const { Body: _body, ...summary } = entry;
  void _body;
  return summary;
}

export function getStories(locale: AppLocale): ContentEntry[] {
  return contentEntries.filter(
    (entry) => entry.kind === "story" && entry.locale === locale,
  );
}

export function getStory(slug: string, locale: AppLocale): ContentEntry | undefined {
  return getStories(locale).find((entry) => entry.slug === slug);
}

export function getBlogPosts(locale: AppLocale): ContentEntry[] {
  return contentEntries.filter(
    (entry) => entry.kind === "blog" && entry.locale === locale,
  );
}

export function getBlogPost(slug: string, locale: AppLocale): ContentEntry | undefined {
  return getBlogPosts(locale).find((entry) => entry.slug === slug);
}

export function getStorySummaries(locale: AppLocale): ContentSummary[] {
  return getStories(locale).map(toSummary);
}

export function getBlogSummaries(locale: AppLocale): ContentSummary[] {
  return getBlogPosts(locale).map(toSummary);
}

/** Same-category entries first, then remaining entries in the same locale. */
export function getRelatedContent(
  entry: ContentEntry,
  locale: AppLocale,
  limit = 3,
): ContentSummary[] {
  return contentEntries
    .filter((item) => item.locale === locale && item.slug !== entry.slug)
    .sort((a, b) => {
      const score = (item: ContentEntry) =>
        (item.category === entry.category ? 2 : 0) +
        (item.kind === entry.kind ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, limit)
    .map(toSummary);
}

export function getAllContentRoutes(): Array<{
  locale: AppLocale;
  kind: "story" | "blog";
  slug: string;
}> {
  return contentEntries.map((entry) => ({
    locale: entry.locale,
    kind: entry.kind,
    slug: entry.slug,
  }));
}
