import { z } from "zod";
import { isCategoryId } from "@/content/categories";

/**
 * Shared validation for the question and contact forms.
 *
 * The same schema factories are used on the client (with localized messages
 * from next-intl) and on the server (with English defaults) so a request can
 * never bypass validation.
 */
export interface ValidationMessages {
  nameRequired: string;
  nameMin: string;
  nameMax: string;
  emailRequired: string;
  emailInvalid: string;
  emailMax: string;
  categoryInvalid: string;
  questionMin: string;
  questionMax: string;
  subjectMin: string;
  subjectMax: string;
  messageMin: string;
  messageMax: string;
}

export const defaultValidationMessages: ValidationMessages = {
  nameRequired: "Please enter your name",
  nameMin: "Please use at least 2 characters",
  nameMax: "Name cannot be longer than 80 characters",
  emailRequired: "Please enter your email address",
  emailInvalid: "Please enter a valid email address",
  emailMax: "Email address is too long",
  categoryInvalid: "Please choose a topic from the list",
  questionMin: "Please write at least 10 characters for your question",
  questionMax: "Question cannot be longer than 1200 characters",
  subjectMin: "Please write at least 2 characters for the subject",
  subjectMax: "Subject cannot be longer than 120 characters",
  messageMin: "Please write at least 10 characters for your message",
  messageMax: "Message cannot be longer than 1500 characters",
};

function nameField(m: ValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, { error: m.nameRequired })
    .min(2, { error: m.nameMin })
    .max(80, { error: m.nameMax });
}

function emailField(m: ValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, { error: m.emailRequired })
    .max(254, { error: m.emailMax })
    .pipe(z.email({ error: m.emailInvalid }));
}

function categoryField(m: ValidationMessages) {
  return z
    .string()
    .trim()
    .refine(isCategoryId, { error: m.categoryInvalid });
}

function honeypotField() {
  // Hidden "website" field: real visitors never fill it, bots often do.
  return z.string().max(200);
}

/* ----------------------------- Question form ----------------------------- */

export function createQuestionFieldsSchema(m: ValidationMessages = defaultValidationMessages) {
  return z.object({
    name: nameField(m),
    email: emailField(m),
    category: categoryField(m),
    question: z
      .string()
      .trim()
      .min(10, { error: m.questionMin })
      .max(1200, { error: m.questionMax }),
    website: honeypotField(),
  });
}

export function createQuestionSchema(m: ValidationMessages = defaultValidationMessages) {
  return z.object({
    kind: z.literal("question"),
    name: nameField(m),
    email: emailField(m),
    category: categoryField(m),
    question: z
      .string()
      .trim()
      .min(10, { error: m.questionMin })
      .max(1200, { error: m.questionMax }),
    website: honeypotField().optional(),
  });
}

/* ------------------------------ Contact form ----------------------------- */

export function createContactFieldsSchema(m: ValidationMessages = defaultValidationMessages) {
  return z.object({
    name: nameField(m),
    email: emailField(m),
    subject: z
      .string()
      .trim()
      .min(2, { error: m.subjectMin })
      .max(120, { error: m.subjectMax }),
    message: z
      .string()
      .trim()
      .min(10, { error: m.messageMin })
      .max(1500, { error: m.messageMax }),
    website: honeypotField(),
  });
}

export function createContactSchema(m: ValidationMessages = defaultValidationMessages) {
  return z.object({
    kind: z.literal("contact"),
    name: nameField(m),
    email: emailField(m),
    subject: z
      .string()
      .trim()
      .min(2, { error: m.subjectMin })
      .max(120, { error: m.subjectMax }),
    message: z
      .string()
      .trim()
      .min(10, { error: m.messageMin })
      .max(1500, { error: m.messageMax }),
    website: honeypotField().optional(),
  });
}

export function createMessageSchema(m: ValidationMessages = defaultValidationMessages) {
  return z.discriminatedUnion("kind", [createQuestionSchema(m), createContactSchema(m)]);
}

export const questionFieldsSchema = createQuestionFieldsSchema();
export const contactFieldsSchema = createContactFieldsSchema();
export const messageSchema = createMessageSchema();

export type QuestionFormValues = z.input<typeof questionFieldsSchema>;
export type ContactFormValues = z.input<typeof contactFieldsSchema>;
export type MessageOutput = z.output<typeof messageSchema>;
