import { Resend } from "resend";
import { getCategory, isCategoryId } from "@/content/categories";
import type { MessageOutput } from "@/lib/validation";

/**
 * Server-only email configuration and formatting for form submissions.
 * Never import this module from a client component.
 */
export interface EmailConfig {
  apiKey: string;
  to: string;
  from: string;
}

const HEADER_CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/;
const HEADER_CONTROL_CHARS_GLOBAL = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g;
const MAX_ADDRESS_LENGTH = 320;

/**
 * Sender and recipient must come only from environment variables. Missing or
 * malformed configuration is reported honestly as `not_configured`.
 */
export function getEmailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.RESEND_FROM?.trim();

  if (!apiKey || !to || !from) return null;
  if (to.length > MAX_ADDRESS_LENGTH || from.length > MAX_ADDRESS_LENGTH) return null;
  if (HEADER_CONTROL_CHARS.test(to) || HEADER_CONTROL_CHARS.test(from)) return null;

  return { apiKey, to, from };
}

/** Strip CR/LF and other control characters from values used in headers. */
export function sanitizeHeaderValue(value: string): string {
  return value
    .replace(HEADER_CONTROL_CHARS_GLOBAL, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Escape user-supplied text before placing it in the HTML email body. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function htmlLines(lines: string[]) {
  return lines.map((line) => escapeHtml(line)).join("<br />");
}

function buildEmail(data: MessageOutput): { subject: string; text: string; html: string } {
  if (data.kind === "question") {
    if (!isCategoryId(data.category)) {
      throw new Error("Invalid category");
    }
    const category = getCategory(data.category);
    const subject = sanitizeHeaderValue(
      `[Question][${category.name.en}] ${data.name}`,
    );
    const categoryLabel = `${category.name.en} / ${category.name.bn}`;
    const text = [
      "New audience question — Koutuhol Explorer Labs",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Topic: ${categoryLabel}`,
      "",
      "Question:",
      data.question,
    ].join("\n");
    const html = [
      "<div>",
      "<p><strong>New audience question — Koutuhol Explorer Labs</strong></p>",
      "<p>",
      htmlLines([
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Topic: ${categoryLabel}`,
      ]),
      "</p>",
      "<p><strong>Question:</strong><br />",
      htmlLines(data.question.split(/\r\n|\r|\n/)),
      "</p>",
      "</div>",
    ].join("");

    return { subject, text, html };
  }

  const subject = sanitizeHeaderValue(`[Contact] ${data.subject} — ${data.name}`);
  const text = [
    "New contact message — Koutuhol Explorer Labs",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Subject: ${data.subject}`,
    "",
    "Message:",
    data.message,
  ].join("\n");
  const html = [
    "<div>",
    "<p><strong>New contact message — Koutuhol Explorer Labs</strong></p>",
    "<p>",
    htmlLines([
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Subject: ${data.subject}`,
    ]),
    "</p>",
    "<p><strong>Message:</strong><br />",
    htmlLines(data.message.split(/\r\n|\r|\n/)),
    "</p>",
    "</div>",
  ].join("");

  return { subject, text, html };
}

export type SendMessageResult =
  | { ok: true }
  | { ok: false; errorName: string };

/**
 * Sends one notification email to the configured recipient. The visitor email
 * is used only as `replyTo`; no auto-reply is sent.
 */
export async function sendMessageEmail(
  config: EmailConfig,
  data: MessageOutput,
): Promise<SendMessageResult> {
  const { subject, text, html } = buildEmail(data);
  const resend = new Resend(config.apiKey);

  try {
    const { error } = await resend.emails.send(
      {
        from: config.from,
        to: [config.to],
        replyTo: data.email,
        subject,
        text,
        html,
      },
      // Resend deduplicates retries with the same key + payload for 24 hours.
      // This complements the in-memory guard across serverless instances.
      { idempotencyKey: `form-submission/${data.submissionId}` },
    );

    if (error) {
      return {
        ok: false,
        errorName: typeof error.name === "string" ? error.name : "resend_error",
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      errorName: error instanceof Error ? error.name : "unknown_error",
    };
  }
}
