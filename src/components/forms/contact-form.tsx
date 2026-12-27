"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { LuLoaderCircle, LuSend, LuShieldCheck, LuMessageSquare } from "react-icons/lu";
import { FieldErrorText, FormAlert, FormSuccess } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { brandButton } from "@/lib/button-styles";
import { createSubmissionId, submitErrorKey, submitMessage } from "@/lib/message-client";
import { cn } from "@/lib/utils";
import { createContactFieldsSchema, type ContactFormValues } from "@/lib/validation";

const FIELD_CLASS =
  "h-11 rounded-xl border-white/10 bg-white/[0.035] px-3.5 text-[15px] text-foreground placeholder:text-muted-foreground/55 focus-visible:border-brand-cyan/60 focus-visible:ring-brand-cyan/20 md:text-[15px]";

const LABEL_CLASS = "text-[13.5px] font-medium text-foreground/90";

export function ContactForm() {
  const t = useTranslations("Forms.contact");
  const page = useTranslations("ContactPage");
  const errors = useTranslations("Forms.errors");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const formStartedAtRef = useRef(0);
  const submissionIdRef = useRef("");
  const inFlightRef = useRef(false);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
    submissionIdRef.current = createSubmissionId();
  }, []);

  const schema = useMemo(
    () =>
      createContactFieldsSchema({
        nameRequired: errors("nameRequired"),
        nameMin: errors("nameMin"),
        nameMax: errors("nameMax"),
        emailRequired: errors("emailRequired"),
        emailInvalid: errors("emailInvalid"),
        emailMax: errors("emailMax"),
        categoryInvalid: errors("categoryInvalid"),
        questionMin: errors("questionMin"),
        questionMax: errors("questionMax"),
        subjectMin: errors("subjectMin"),
        subjectMax: errors("subjectMax"),
        messageMin: errors("messageMin"),
        messageMax: errors("messageMax"),
        invalidCharacters: errors("invalidCharacters"),
      }),
    [errors],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: fieldErrors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
      formStartedAt: 1,
      submissionId: "pending-submission",
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (inFlightRef.current) {
      event.preventDefault();
      return;
    }
    inFlightRef.current = true;

    const submit = handleSubmit(async (values) => {
      setSubmitError(null);
      const result = await submitMessage({
        kind: "contact",
        ...values,
        formStartedAt: formStartedAtRef.current || Date.now(),
        submissionId: submissionIdRef.current || createSubmissionId(),
      });

      if (result.ok) {
        setSubmitted(true);
        reset();
        toast.success(t("successTitle"), { description: t("successBody") });
        return;
      }

      const message = errors(submitErrorKey(result.code));
      setSubmitError(message);
      toast.error(message);
    });

    void submit(event)
      .catch(() => undefined)
      .finally(() => {
        inFlightRef.current = false;
      });
  };

  if (submitted) {
    return (
      <FormSuccess
        title={t("successTitle")}
        body={t("successBody")}
        actionLabel={t("another")}
        onReset={() => {
          submissionIdRef.current = createSubmissionId();
          formStartedAtRef.current = Date.now();
          setSubmitted(false);
          setSubmitError(null);
        }}
      />
    );
  }

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl p-5 shadow-[0_40px_110px_-60px_rgba(0,217,255,0.35)] sm:p-7 lg:p-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/70 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-brand-purple/15 blur-3xl"
      />

      <div className="relative mb-6 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl border border-brand-cyan/25 bg-brand-cyan/[0.08] text-brand-cyan">
          <LuMessageSquare aria-hidden="true" className="size-[18px]" />
        </span>
        <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
          {page("formTitle")}
        </h2>
      </div>

      <form noValidate onSubmit={onSubmit} aria-busy={isSubmitting} className="relative space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contact-name" className={LABEL_CLASS}>
              {t("nameLabel")}
              <span aria-hidden="true" className="text-brand-magenta">
                *
              </span>
            </Label>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              className={FIELD_CLASS}
              aria-invalid={Boolean(fieldErrors.name) || undefined}
              aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
              {...register("name")}
            />
            <FieldErrorText id="contact-name-error" message={fieldErrors.name?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-email" className={LABEL_CLASS}>
              {t("emailLabel")}
              <span aria-hidden="true" className="text-brand-magenta">
                *
              </span>
            </Label>
            <Input
              id="contact-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              className={FIELD_CLASS}
              aria-invalid={Boolean(fieldErrors.email) || undefined}
              aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
              {...register("email")}
            />
            <FieldErrorText id="contact-email-error" message={fieldErrors.email?.message} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-subject" className={LABEL_CLASS}>
            {t("subjectLabel")}
            <span aria-hidden="true" className="text-brand-magenta">
              *
            </span>
          </Label>
          <Input
            id="contact-subject"
            placeholder={t("subjectPlaceholder")}
            className={FIELD_CLASS}
            aria-invalid={Boolean(fieldErrors.subject) || undefined}
            aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
            {...register("subject")}
          />
          <FieldErrorText id="contact-subject-error" message={fieldErrors.subject?.message} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-message" className={LABEL_CLASS}>
            {t("messageLabel")}
            <span aria-hidden="true" className="text-brand-magenta">
              *
            </span>
          </Label>
          <Textarea
            id="contact-message"
            rows={6}
            placeholder={t("messagePlaceholder")}
            className={cn(
              FIELD_CLASS,
              "min-h-36 resize-y rounded-xl py-3 text-[15px] leading-7 md:text-[15px]",
            )}
            aria-invalid={Boolean(fieldErrors.message) || undefined}
            aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
            {...register("message")}
          />
          <FieldErrorText id="contact-message-error" message={fieldErrors.message?.message} />
        </div>

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        {submitError && <FormAlert>{submitError}</FormAlert>}

        <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(brandButton({ variant: "gradient", size: "lg" }), "w-full sm:w-auto sm:min-w-52")}
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle aria-hidden="true" className="animate-spin" />
                <span>{t("submitting")}</span>
              </>
            ) : (
              <>
                <LuSend aria-hidden="true" />
                <span>{t("submit")}</span>
              </>
            )}
          </button>
          <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:max-w-[15rem]">
            <LuShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-cyan/80" />
            <span>{t("privacy")}</span>
          </p>
        </div>

        <p className="border-t border-white/[0.07] pt-4 text-xs leading-6 text-muted-foreground/85">
          {t("privacyNote")}
        </p>
      </form>
    </div>
  );
}
