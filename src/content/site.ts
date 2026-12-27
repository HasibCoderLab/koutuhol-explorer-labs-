import { isSafeHttpUrl } from "@/lib/url";

const FALLBACK_SITE_URL = "http://localhost:3000";
const rawYoutubeUrl = process.env.NEXT_PUBLIC_YOUTUBE_URL?.trim() || "";
const youtubeUrl = isSafeHttpUrl(rawYoutubeUrl) ? rawYoutubeUrl : "";

/**
 * Central site configuration.
 *
 * The YouTube URL is intentionally stored in ONE place. No channel link is
 * invented: until NEXT_PUBLIC_YOUTUBE_URL is set to the real Koutuhol Explorer
 * Labs channel, YouTube buttons and the `sameAs` structured-data field stay
 * hidden. Every other social link stays hidden until a real URL exists: add it
 * to `socialLinks` only when you have the real URL.
 */
export const siteConfig = {
  name: {
    bn: "কৌতূহল Explorer Labs",
    en: "Koutuhol Explorer Labs",
  },
  tagline: "Question. Explore. Discover.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL).replace(/\/$/, ""),
  youtubeUrl,
  // Only include real, confirmed profiles here. Empty list = nothing rendered.
  socialLinks: [] as Array<{ label: string; href: string }>,
  textures: {
    source: "Solar System Scope",
    url: "https://www.solarsystemscope.com/textures/",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
} as const;
