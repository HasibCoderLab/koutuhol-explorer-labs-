/**
 * Story / documentary content access point.
 *
 * Authored MDX lives in `content/stories/<slug>/{bn,en}.mdx`, registered in
 * `src/lib/content/registry.ts` and loaded through `src/lib/content/`.
 * No story is hardcoded inside a page component.
 */
export {
  getStories as getPublishedStories,
  getStory,
  getStorySummaries,
  getRelatedContent,
} from "@/lib/content";
export type {
  ContentEntry as Story,
  ContentSummary as StorySummary,
  ContentReference as Reference,
} from "@/lib/content";
