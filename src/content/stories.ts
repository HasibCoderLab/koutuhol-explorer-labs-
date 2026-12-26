import type { CategoryId } from "./categories";
import type { LocalizedText } from "./types";

/**
 * Story / documentary content model.
 *
 * No published stories exist yet, so this list is intentionally empty. When
 * real documentaries are ready, add them here (or load MDX files through the
 * same shape) instead of hardcoding content inside page components.
 */
export interface Reference {
  title: string;
  url: string;
  publisher?: string;
}

export interface Story {
  slug: string;
  category: CategoryId;
  title: LocalizedText;
  summary: LocalizedText;
  publishedAt: string;
  youtubeId?: string;
  claimType: "fact" | "hypothesis" | "speculation";
  references: Reference[];
}

export const stories: Story[] = [];

export function getPublishedStories(): Story[] {
  return stories;
}
