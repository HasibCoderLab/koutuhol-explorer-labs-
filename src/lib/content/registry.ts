import * as sampleStoryBn from "../../../content/stories/sample-from-question-to-evidence/bn.mdx";
import * as sampleStoryEn from "../../../content/stories/sample-from-question-to-evidence/en.mdx";
import * as sampleBlogBn from "../../../content/blog/sample-reading-a-science-claim/bn.mdx";
import * as sampleBlogEn from "../../../content/blog/sample-reading-a-science-claim/en.mdx";
import type { MdxModule } from "./types";

/**
 * Central registry of MDX content. To publish a new story or blog article:
 * 1. Create `content/{stories|blog}/<slug>/bn.mdx` and `en.mdx` with a
 *    `frontmatter` export matching `MdxFrontmatter`.
 * 2. Import and add both modules here. Every listing, detail page, related
 *    section, sitemap and metadata helper then picks them up automatically.
 *
 * No runtime filesystem access: static imports work with Cache Components and
 * Turbopack, and both languages are type-checked at build time.
 */
export const mdxModules: MdxModule[] = [
  sampleStoryBn,
  sampleStoryEn,
  sampleBlogBn,
  sampleBlogEn,
];
