import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import type { CategoryId } from "@/content/categories";
import type { ResearchTierKey } from "@/content/research";
import type { AppLocale } from "@/i18n/routing";

export interface ContentReference {
  title: string;
  url: string;
  publisher?: string;
}

/** Metadata exported by every localized MDX file under `content/`. */
export interface MdxFrontmatter {
  slug: string;
  kind: "story" | "blog";
  locale: AppLocale;
  category: CategoryId;
  title: string;
  summary?: string;
  excerpt?: string;
  claimType?: ResearchTierKey;
  publishedAt?: string;
  readingMinutes?: number;
  /** Samples are clearly marked in the UI and never presented as real output. */
  sample: boolean;
  youtubeId?: string;
  featuredImage?: string;
  references: ContentReference[];
}

export type MdxBody = ComponentType<MDXProps>;

/** Plain, serializable metadata safe to pass from server to client components. */
export interface ContentSummary extends MdxFrontmatter {
  /** Locale-prefixed absolute path, e.g. `/bn/stories/<slug>`. */
  href: string;
  /** Locale-agnostic path for next-intl `<Link>`, e.g. `/stories/<slug>`. */
  path: string;
  categoryName: string;
}

/** Full content entry, including the compiled MDX body (server rendering only). */
export interface ContentEntry extends ContentSummary {
  Body: MdxBody;
}

export interface MdxModule {
  default: MdxBody;
  frontmatter: MdxFrontmatter;
}
