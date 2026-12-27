/**
 * Best-effort in-memory abuse controls for the form endpoint.
 *
 * IMPORTANT: In-memory state is per server instance and is unreliable on
 * serverless platforms such as Vercel (cold starts, multiple regions/instances).
 * For production-grade limits, configure Vercel Firewall or a shared store
 * such as Upstash Redis. These checks still help locally and on a single
 * long-lived Node server, and add a second layer of double-submit protection.
 */

const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const SUBMISSION_TTL_MS = 10 * 60 * 1000;
const MAX_TRACKED_KEYS = 5000;
const MAX_IP_LENGTH = 64;

const rateLimitBuckets = new Map<string, number[]>();
const seenSubmissions = new Map<string, number>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, MAX_IP_LENGTH);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, MAX_IP_LENGTH);
  return "unknown";
}

function pruneRateLimitBuckets(now: number) {
  for (const [key, hits] of rateLimitBuckets) {
    const fresh = hits.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);
    if (fresh.length === 0) {
      rateLimitBuckets.delete(key);
    } else {
      rateLimitBuckets.set(key, fresh);
    }
  }
}

function makeRoomForRateLimitBucket(now: number) {
  pruneRateLimitBuckets(now);
  while (rateLimitBuckets.size >= MAX_TRACKED_KEYS) {
    const oldestKey = rateLimitBuckets.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitBuckets.delete(oldestKey);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

export function checkRateLimit(ip: string, now = Date.now()): RateLimitResult {
  const existing = rateLimitBuckets.get(ip);
  const recent = (existing ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  if (existing !== undefined) {
    // Re-insert so the Map order approximates least-recently-used for eviction.
    rateLimitBuckets.delete(ip);
  } else if (rateLimitBuckets.size >= MAX_TRACKED_KEYS) {
    makeRoomForRateLimitBucket(now);
  }
  rateLimitBuckets.set(ip, recent);
  return { allowed: true };
}

function pruneSeenSubmissions(now: number) {
  for (const [id, expiresAt] of seenSubmissions) {
    if (expiresAt <= now) seenSubmissions.delete(id);
  }
}

/**
 * Claims an idempotency key. Returns false when the same submission is already
 * in flight or was already delivered within the TTL.
 */
export function claimSubmission(id: string, now = Date.now()): boolean {
  const existing = seenSubmissions.get(id);
  if (existing !== undefined && existing > now) return false;

  if (existing !== undefined) {
    seenSubmissions.delete(id);
  } else if (seenSubmissions.size >= MAX_TRACKED_KEYS) {
    // If the bounded map is full, reclaim expired entries; if it is still full,
    // evict the oldest keys so memory stays bounded even under random IDs.
    pruneSeenSubmissions(now);
    while (seenSubmissions.size >= MAX_TRACKED_KEYS) {
      const oldestKey = seenSubmissions.keys().next().value;
      if (oldestKey === undefined) break;
      seenSubmissions.delete(oldestKey);
    }
  }

  seenSubmissions.set(id, now + SUBMISSION_TTL_MS);
  return true;
}

/** Release a claim when delivery failed so the visitor can retry. */
export function releaseSubmission(id: string) {
  seenSubmissions.delete(id);
}
