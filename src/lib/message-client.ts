export type SubmitErrorCode =
  | "not_configured"
  | "send_failed"
  | "invalid"
  | "forbidden"
  | "rate_limited"
  | "too_fast"
  | "too_large"
  | "network"
  | "generic";

export type SubmitErrorKey =
  | "notConfigured"
  | "sendFailed"
  | "invalid"
  | "forbidden"
  | "rateLimited"
  | "tooFast"
  | "tooLarge"
  | "network"
  | "generic";

export function submitErrorKey(code: SubmitErrorCode): SubmitErrorKey {
  switch (code) {
    case "not_configured":
      return "notConfigured";
    case "send_failed":
      return "sendFailed";
    case "invalid":
      return "invalid";
    case "forbidden":
      return "forbidden";
    case "rate_limited":
      return "rateLimited";
    case "too_fast":
      return "tooFast";
    case "too_large":
      return "tooLarge";
    case "network":
      return "network";
    default:
      return "generic";
  }
}

export type SubmitMessageResult =
  | { ok: true }
  | { ok: false; code: SubmitErrorCode };

/** Creates a non-empty idempotency key for one form submission. */
export function createSubmissionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  return `submission-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Small fetch wrapper shared by the question and contact forms. Turns network
 * failures and unexpected responses into stable error codes the UI can localize.
 */
export async function submitMessage(payload: Record<string, unknown>): Promise<SubmitMessageResult> {
  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
    });

    let data: { ok?: boolean; code?: string } | null = null;
    try {
      data = (await response.json()) as { ok?: boolean; code?: string };
    } catch {
      data = null;
    }

    if (response.ok && data?.ok) {
      return { ok: true };
    }

    switch (data?.code) {
      case "not_configured":
        return { ok: false, code: "not_configured" };
      case "send_failed":
        return { ok: false, code: "send_failed" };
      case "invalid":
        return { ok: false, code: "invalid" };
      case "forbidden":
        return { ok: false, code: "forbidden" };
      case "rate_limited":
        return { ok: false, code: "rate_limited" };
      case "too_fast":
        return { ok: false, code: "too_fast" };
      case "too_large":
        return { ok: false, code: "too_large" };
      default:
        if (response.status === 429) return { ok: false, code: "rate_limited" };
        if (response.status === 413) return { ok: false, code: "too_large" };
        if (response.status === 403) return { ok: false, code: "forbidden" };
        return { ok: false, code: "generic" };
    }
  } catch {
    return { ok: false, code: "network" };
  }
}
