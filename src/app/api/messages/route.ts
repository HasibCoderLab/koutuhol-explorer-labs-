import { NextResponse } from "next/server";
import { isCategoryId } from "@/content/categories";
import {
  checkRateLimit,
  claimSubmission,
  getClientIp,
  releaseSubmission,
} from "@/lib/abuse";
import { getEmailConfig, sendMessageEmail } from "@/lib/email";
import {
  isSubmissionTimingValid,
  MIN_FORM_FILL_MS,
  messageSchema,
} from "@/lib/validation";

// Note: route segment config like `runtime` is not allowed while
// `cacheComponents` is enabled; route handlers already run on the Node.js runtime.

type ApiErrorCode =
  | "invalid"
  | "forbidden"
  | "rate_limited"
  | "too_fast"
  | "too_large"
  | "not_configured"
  | "send_failed";

const MAX_BODY_BYTES = 16 * 1024;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function fail(code: ApiErrorCode, status: number, headers?: Record<string, string>) {
  return NextResponse.json(
    { ok: false, code },
    { status, headers: { ...NO_STORE_HEADERS, ...headers } },
  );
}

function ok() {
  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}

function addOrigin(origins: Set<string>, value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return;
  try {
    const withScheme = trimmed.includes("://") ? trimmed : `https://${trimmed}`;
    const url = new URL(withScheme);
    if (url.protocol === "http:" || url.protocol === "https:") {
      origins.add(url.origin);
    }
  } catch {
    // Ignore malformed configuration rather than trusting a bad origin.
  }
}

function isAllowedOrigin(request: Request) {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return false;

  let origin: string;
  try {
    const parsed = new URL(originHeader);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    origin = parsed.origin;
  } catch {
    return false;
  }

  const allowed = new Set<string>();
  try {
    addOrigin(allowed, new URL(request.url).origin);
  } catch {
    // Fall through to env-based origins.
  }
  addOrigin(allowed, process.env.NEXT_PUBLIC_SITE_URL);
  addOrigin(allowed, process.env.VERCEL_URL);

  return allowed.has(origin);
}

function isJsonContentType(request: Request) {
  const contentType = request.headers.get("content-type");
  if (!contentType) return false;
  return contentType.split(";", 1)[0]?.trim().toLowerCase() === "application/json";
}

type BodyReadResult =
  | { ok: true; value: unknown }
  | { ok: false; code: "invalid" | "too_large" };

async function readJsonBody(request: Request): Promise<BodyReadResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const length = Number(contentLength);
    if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
      return { ok: false, code: "too_large" };
    }
  }

  if (!request.body) return { ok: false, code: "invalid" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, code: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, code: "invalid" };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, code: "invalid" };
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return fail("forbidden", 403);
  }

  const rateLimit = checkRateLimit(getClientIp(request));
  if (!rateLimit.allowed) {
    return fail("rate_limited", 429, {
      "Retry-After": String(rateLimit.retryAfterSeconds ?? 60),
    });
  }

  if (!isJsonContentType(request)) {
    return fail("invalid", 415);
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return body.code === "too_large" ? fail("too_large", 413) : fail("invalid", 400);
  }

  const parsed = messageSchema.safeParse(body.value);
  if (!parsed.success) {
    return fail("invalid", 400);
  }

  const data = parsed.data;

  if (data.kind === "question" && !isCategoryId(data.category)) {
    return fail("invalid", 400);
  }

  // Honeypot triggered: answer like a success so bots do not learn anything,
  // but never send an email.
  if (data.website && data.website.trim().length > 0) {
    return ok();
  }

  // Too-fast submissions (likely automated, or an accidental instant submit)
  // get an honest retryable error instead of a fake success.
  if (!isSubmissionTimingValid(data.formStartedAt)) {
    return fail("too_fast", 429, {
      "Retry-After": String(Math.max(1, Math.ceil(MIN_FORM_FILL_MS / 1000))),
    });
  }

  const config = getEmailConfig();
  if (!config) {
    return fail("not_configured", 503);
  }

  // Double-submit guard: the same submissionId is only delivered once.
  if (!claimSubmission(data.submissionId)) {
    return ok();
  }

  try {
    const result = await sendMessageEmail(config, data);
    if (!result.ok) {
      releaseSubmission(data.submissionId);
      console.error(`[messages] Email delivery failed (${result.errorName})`);
      return fail("send_failed", 502);
    }
  } catch {
    releaseSubmission(data.submissionId);
    console.error("[messages] Unexpected email delivery failure");
    return fail("send_failed", 502);
  }

  return ok();
}

function methodNotAllowed() {
  return NextResponse.json(
    { ok: false, code: "method_not_allowed" },
    { status: 405, headers: { Allow: "POST", ...NO_STORE_HEADERS } },
  );
}

export function GET() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}

export function OPTIONS() {
  return methodNotAllowed();
}

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { Allow: "POST", ...NO_STORE_HEADERS },
  });
}
