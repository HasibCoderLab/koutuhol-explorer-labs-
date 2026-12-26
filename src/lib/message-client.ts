export type SubmitErrorCode =
  | "not_configured"
  | "send_failed"
  | "invalid"
  | "network"
  | "generic";

export type SubmitErrorKey =
  | "notConfigured"
  | "sendFailed"
  | "invalid"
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
    case "network":
      return "network";
    default:
      return "generic";
  }
}

export type SubmitMessageResult =
  | { ok: true }
  | { ok: false; code: SubmitErrorCode };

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
      default:
        return { ok: false, code: "generic" };
    }
  } catch {
    return { ok: false, code: "network" };
  }
}
