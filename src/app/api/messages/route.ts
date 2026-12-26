import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getCategory, isCategoryId } from "@/content/categories";
import { messageSchema } from "@/lib/validation";

// Note: route segment config like `runtime` is not allowed while
// `cacheComponents` is enabled; route handlers already run on the Node.js runtime.
type ApiErrorCode = "invalid" | "not_configured" | "send_failed";

function fail(code: ApiErrorCode, status: number, issues?: unknown) {
  return NextResponse.json({ ok: false, code, issues }, { status });
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail("invalid", 400);
  }

  const parsed = messageSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(
      "invalid",
      400,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const data = parsed.data;

  // Honeypot triggered: answer like a success so bots do not learn anything,
  // but never send an email.
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Koutuhol Explorer Labs <onboarding@resend.dev>";

  // Be honest when email delivery has not been configured yet.
  if (!apiKey || !to) {
    return fail("not_configured", 503);
  }

  let subject: string;
  let text: string;

  if (data.kind === "question") {
    if (!isCategoryId(data.category)) {
      return fail("invalid", 400);
    }
    const category = getCategory(data.category);
    subject = `[Question][${category.name.en}] ${data.name}`;
    text = [
      "New audience question — Koutuhol Explorer Labs",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Topic: ${category.name.en} / ${category.name.bn}`,
      "",
      "Question:",
      data.question,
    ].join("\n");
  } else {
    subject = `[Contact] ${data.subject} — ${data.name}`;
    text = [
      "New contact message — Koutuhol Explorer Labs",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Subject: ${data.subject}`,
      "",
      "Message:",
      data.message,
    ].join("\n");
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: data.email,
      subject,
      text,
    });

    if (error) {
      console.error("[messages] Resend error:", error.message);
      return fail("send_failed", 502);
    }
  } catch (error) {
    console.error("[messages] Unexpected send failure:", error);
    return fail("send_failed", 502);
  }

  return NextResponse.json({ ok: true });
}

export function GET() {
  return NextResponse.json(
    { ok: false, code: "method_not_allowed" },
    { status: 405, headers: { Allow: "POST" } },
  );
}
