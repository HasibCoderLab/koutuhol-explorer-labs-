import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveTsFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];
  return candidates.find((candidate) => existsSync(candidate) && !candidate.endsWith(path.sep));
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const resolved = resolveTsFile(path.join(root, "src", specifier.slice(2)));
      if (resolved) {
        return { url: pathToFileURL(resolved).href, shortCircuit: true };
      }
    }
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const resolved = resolveTsFile(path.resolve(parentDir, specifier));
      if (resolved) {
        return { url: pathToFileURL(resolved).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const validation = await import(pathToFileURL(path.join(root, "src/lib/validation.ts")).href);
const jsonLd = await import(pathToFileURL(path.join(root, "src/lib/json-ld.ts")).href);
const urlUtils = await import(pathToFileURL(path.join(root, "src/lib/url.ts")).href);
const email = await import(pathToFileURL(path.join(root, "src/lib/email.ts")).href);
const abuse = await import(pathToFileURL(path.join(root, "src/lib/abuse.ts")).href);
const messageClient = await import(pathToFileURL(path.join(root, "src/lib/message-client.ts")).href);

const NOW = Date.now();
const baseQuestion = {
  kind: "question",
  name: "Rahim Uddin",
  email: "rahim@example.com",
  category: "what-if",
  question: "Why is the sky blue on a clear day?",
  website: "",
  formStartedAt: NOW - 10_000,
  submissionId: "submission-12345",
};

const baseContact = {
  kind: "contact",
  name: "Rahim Uddin",
  email: "rahim@example.com",
  subject: "A correction",
  message: "There is a small mistake in the latest article.",
  website: "",
  formStartedAt: NOW - 10_000,
  submissionId: "submission-67890",
};

test("question schema accepts valid input and trims strings", () => {
  const result = validation.messageSchema.safeParse({
    ...baseQuestion,
    name: "  Rahim Uddin  ",
    email: "  rahim@example.com  ",
    question: "  Why is the sky blue on a clear day?  ",
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, "Rahim Uddin");
  assert.equal(result.data.email, "rahim@example.com");
  assert.equal(result.data.question, "Why is the sky blue on a clear day?");
});

test("contact schema accepts valid input", () => {
  assert.equal(validation.messageSchema.safeParse(baseContact).success, true);
});

test("strict schemas reject unknown fields", () => {
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, extra: "nope" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseContact, admin: true }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseContact, question: "not a contact field" }).success,
    false,
  );
});

test("email check is strict and rejects header injection characters", () => {
  for (const email of [
    "",
    "not-an-email",
    "a@b",
    "a@b.com\nBcc: victim@example.com",
    "a@b.com\r\nSubject: injected",
    "a@b.com\u2028Bcc: victim@example.com",
    "Name <a@b.com>",
  ]) {
    const result = validation.messageSchema.safeParse({ ...baseQuestion, email });
    assert.equal(result.success, false, `expected invalid: ${JSON.stringify(email)}`);
  }
});

test("single-line fields reject control characters/newlines", () => {
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, name: "Rahim\nBcc: x" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseContact, subject: "Hi\r\nBcc: x" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, name: "Rahim\u2028Uddin" }).success,
    false,
  );
  // Multi-line fields may contain normal newlines, but not other controls.
  assert.equal(
    validation.messageSchema.safeParse({
      ...baseQuestion,
      question: "First line\nSecond line\tstill fine",
    }).success,
    true,
  );
  assert.equal(
    validation.messageSchema.safeParse({
      ...baseQuestion,
      question: "Bad\u0000character in question",
    }).success,
    false,
  );
});

test("category allowlist rejects unknown categories", () => {
  const result = validation.messageSchema.safeParse({
    ...baseQuestion,
    category: "not-a-category",
  });
  assert.equal(result.success, false);
});

test("length limits are enforced", () => {
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, name: "A" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, name: "A".repeat(81) }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, question: "short" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, question: "x".repeat(1201) }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseContact, subject: "x" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseContact, message: "x".repeat(1501) }).success,
    false,
  );
});

test("honeypot field is allowed (server decides silently)", () => {
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, website: "http://spam.example" }).success,
    true,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, website: "x".repeat(201) }).success,
    false,
  );
});

function omitKind(payload) {
  const copy = { ...payload };
  delete copy.kind;
  return copy;
}

test("message schema requires kind and matches it to the payload fields", () => {
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, kind: "contact" }).success,
    false,
  );
  assert.equal(
    validation.messageSchema.safeParse({ ...baseQuestion, kind: "other" }).success,
    false,
  );
  assert.equal(validation.messageSchema.safeParse(omitKind(baseQuestion)).success, false);
});

test("client field schemas omit kind and still reject unknown fields", () => {
  const questionFields = omitKind(baseQuestion);
  assert.equal(validation.questionFieldsSchema.safeParse(questionFields).success, true);
  assert.equal(
    validation.questionFieldsSchema.safeParse({ ...questionFields, extra: 1 }).success,
    false,
  );
  const contactFields = omitKind(baseContact);
  assert.equal(validation.contactFieldsSchema.safeParse(contactFields).success, true);
});

test("minimum fill-time check rejects too-fast and future timestamps", () => {
  const now = 1_000_000;
  assert.equal(validation.isSubmissionTimingValid(now - 2999, now), false);
  assert.equal(validation.isSubmissionTimingValid(now, now), false);
  assert.equal(validation.isSubmissionTimingValid(now + 5000, now), false);
  assert.equal(validation.isSubmissionTimingValid(now - 3000, now), true);
  assert.equal(validation.isSubmissionTimingValid(now - 60_000, now), true);
});

test("JSON-LD serializer escapes script-breaking characters", () => {
  const output = jsonLd.serializeJsonLd({
    text: "</script><script>alert(1)</script>&\u2028\u2029",
  });
  assert.equal(output.includes("<"), false);
  assert.equal(output.includes(">"), false);
  assert.equal(output.includes("&"), false);
  assert.equal(output.includes("\u2028"), false);
  assert.equal(output.includes("\u2029"), false);
  assert.deepEqual(JSON.parse(output), {
    text: "</script><script>alert(1)</script>&\u2028\u2029",
  });
});

test("email helpers escape HTML and strip header control characters", () => {
  assert.equal(
    email.sanitizeHeaderValue("Hello\r\nBcc: victim@example.com"),
    "Hello Bcc: victim@example.com",
  );
  assert.equal(
    email.sanitizeHeaderValue("Hello\u2028World\u0000"),
    "Hello World",
  );
  assert.equal(
    email.escapeHtml(`<img src=x onerror="alert('x')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;",
  );
});

test("email config requires env values and rejects header control characters", () => {
  const keys = ["RESEND_API_KEY", "RESEND_FROM", "CONTACT_TO_EMAIL"];
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM;
    delete process.env.CONTACT_TO_EMAIL;
    assert.equal(email.getEmailConfig(), null);

    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM = "sender@example.test";
    process.env.CONTACT_TO_EMAIL = "inbox@example.test";
    assert.deepEqual(email.getEmailConfig(), {
      apiKey: "re_test_key",
      to: "inbox@example.test",
      from: "sender@example.test",
    });

    process.env.RESEND_FROM = "sender@example.test\r\nBcc: victim@example.test";
    assert.equal(email.getEmailConfig(), null);
    process.env.RESEND_FROM = "";
    assert.equal(email.getEmailConfig(), null);
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
});

test("URL helper rejects unsafe protocols and accepts safe links", () => {
  assert.equal(urlUtils.isSafeHttpUrl("https://example.com/a"), true);
  assert.equal(urlUtils.isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(urlUtils.isSafeHref("/explore"), true);
  assert.equal(urlUtils.isSafeHref("#ask"), true);
  assert.equal(urlUtils.isSafeHref("mailto:hello@example.com"), true);
  assert.equal(urlUtils.isSafeHref("https://example.com/a"), true);
  assert.equal(urlUtils.isSafeHref("//evil.example"), false);
  assert.equal(urlUtils.isSafeHref("/\\evil.example"), false);
  assert.equal(urlUtils.isSafeHref("javascript:alert(1)"), false);
  assert.equal(urlUtils.isSafeHref("data:text/html,<script>alert(1)</script>"), false);
});

test("message client maps new error codes and creates valid submission ids", () => {
  assert.equal(messageClient.submitErrorKey("too_fast"), "tooFast");
  assert.equal(messageClient.submitErrorKey("forbidden"), "forbidden");
  assert.equal(messageClient.submitErrorKey("rate_limited"), "rateLimited");
  assert.equal(messageClient.submitErrorKey("too_large"), "tooLarge");
  const first = messageClient.createSubmissionId();
  const second = messageClient.createSubmissionId();
  assert.match(first, /^[A-Za-z0-9_-]{8,64}$/);
  assert.notEqual(first, second);
});

test("rate limiter blocks after five requests per IP and allows other IPs", () => {
  const ip = `198.51.100.10-${Date.now()}-${Math.random()}`;
  const base = 2_000_000_000_000;
  for (let i = 0; i < 5; i += 1) {
    assert.equal(abuse.checkRateLimit(ip, base + i * 1000).allowed, true);
  }
  const blocked = abuse.checkRateLimit(ip, base + 6000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0 && blocked.retryAfterSeconds <= 600);
  assert.equal(abuse.checkRateLimit(`${ip}-other`, base + 6000).allowed, true);
  // Window expiry: request allowed again after 10 minutes from the first hit.
  assert.equal(abuse.checkRateLimit(ip, base + 10 * 60 * 1000 + 1).allowed, true);
});

test("submission id claims are idempotent, releasable and expire", () => {
  const id = `claim-test-${Date.now()}-${Math.random()}`;
  const now = 3_000_000_000_000;
  assert.equal(abuse.claimSubmission(id, now), true);
  assert.equal(abuse.claimSubmission(id, now + 1000), false);
  abuse.releaseSubmission(id);
  assert.equal(abuse.claimSubmission(id, now + 2000), true);
  assert.equal(abuse.claimSubmission(id, now + 10 * 60 * 1000 + 3000), true);
});

test("IP extraction uses the first forwarded address and truncates it", () => {
  const request = new Request("https://example.test/api/messages", {
    headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1", "x-real-ip": "198.51.100.1" },
  });
  assert.equal(abuse.getClientIp(request), "203.0.113.9");
  const longIp = abuse.getClientIp(
    new Request("https://example.test/api/messages", {
      headers: { "x-forwarded-for": "a".repeat(100) },
    }),
  );
  assert.equal(longIp.length, 64);
  const fallback = new Request("https://example.test/api/messages", {
    headers: { "x-real-ip": "198.51.100.7" },
  });
  assert.equal(abuse.getClientIp(fallback), "198.51.100.7");
});
