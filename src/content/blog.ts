import type { CategoryId } from "./categories";
import type { LocalizedText } from "./types";

/**
 * Editorial blog content model.
 *
 * Kept separate from `stories.ts` (documentaries). Empty for now — no
 * placeholder articles are shown. Future MDX posts can be loaded into this
 * shape.
 */
export interface BlogPost {
  slug: string;
  category: CategoryId;
  title: LocalizedText;
  excerpt: LocalizedText;
  publishedAt: string;
  readingMinutes?: number;
}

export const blogPosts: BlogPost[] = [];
