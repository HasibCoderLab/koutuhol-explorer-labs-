/**
 * Editorial blog content access point, separate from `stories.ts`.
 *
 * Authored MDX lives in `content/blog/<slug>/{bn,en}.mdx`, registered in
 * `src/lib/content/registry.ts` and loaded through `src/lib/content/`.
 */
export {
  getBlogPosts,
  getBlogPost,
  getBlogSummaries,
  getRelatedContent,
} from "@/lib/content";
export type {
  ContentEntry as BlogPost,
  ContentSummary as BlogPostSummary,
  ContentReference as Reference,
} from "@/lib/content";
