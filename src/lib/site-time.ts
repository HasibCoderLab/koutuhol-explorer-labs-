import { cacheLife } from "next/cache";

/**
 * Current build-time timestamp, cached with `"use cache"`.
 *
 * With Cache Components enabled, reading `new Date()` directly during
 * prerendering is treated as an unstable value. Caching it here keeps the
 * footer copyright year and sitemap `lastModified` deterministic per build.
 */
export async function getBuildTimestamp(): Promise<string> {
  "use cache";
  cacheLife("days");
  return new Date().toISOString();
}

export async function getCurrentYear(): Promise<number> {
  const timestamp = await getBuildTimestamp();
  return new Date(timestamp).getUTCFullYear();
}
