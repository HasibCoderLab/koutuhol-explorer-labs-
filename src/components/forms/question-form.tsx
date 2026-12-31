"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { LuLoaderCircle, LuSend, LuShieldCheck } from "react-icons/lu";
import { FieldErrorText, FormAlert, FormSuccess } from "@/components/forms/form-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { categories } from "@/content/categories";
import { asLocale } from "@/content/types";
import { brandButton } from "@/lib/button-styles";
import { createSubmissionId, submitErrorKey, submitMessage } from "@/lib/message-client";
import { cn } from "@/lib/utils";
import { createQuestionFieldsSchema, type QuestionFormValues } from "@/lib/validation";

const FIELD_CLASS =
  "h-11 rounded-xl border-white/10 bg-white/[0.035] px-3.5 text-[15px] text-foreground placeholder:text-muted-foreground/55 focus-visible:border-brand-cyan/60 focus-visible:ring-brand-cyan/20 md:text-[15px]";

const LABEL_CLASS = "text-[13.5px] font-medium text-foreground/90";

interface QuestionFormProps {
  suggestedQuestion?: string;
  suggestedLabel?: string;
  suggestedPrompt?: string;
}

export function QuestionForm({
  suggestedQuestion,
  suggestedLabel,
  suggestedPrompt,
}: QuestionFormProps) {
  const t = useTranslations("Forms.question");
  const errors = useTranslations("Forms.errors");
  const locale = asLocale(useLocale());
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const formStartedAtRef = useRef(0);
  const submissionIdRef = useRef("");
  const inFlightRef = useRef(false);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
    submissionIdRef.current = createSubmissionId();
  }, []);

  // Base UI's Select.Value reads labels from `items`, otherwise it would show
  // the raw category id (e.g. "what-if") after a selection is made.
  const categoryItems = useMemo(
    () => categories.map((category) => ({ value: category.id, label: category.name[locale] })),
    [locale],
  );

  const schema = useMemo(
    () =>
      createQuestionFieldsSchema({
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
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors: fieldErrors, isSubmitting },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      category: "",
      question: "",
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
        kind: "question",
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

      <form noValidate onSubmit={onSubmit} aria-busy={isSubmitting} className="relative space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="question-name" className={LABEL_CLASS}>
              {t("nameLabel")}
              <span aria-hidden="true" className="text-brand-magenta">
                *
              </span>
            </Label>
            <Input
              id="question-name"
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              className={FIELD_CLASS}
              aria-invalid={Boolean(fieldErrors.name) || undefined}
              aria-describedby={fieldErrors.name ? "question-name-error" : undefined}
              {...register("name")}
            />
            <FieldErrorText id="question-name-error" message={fieldErrors.name?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="question-email" className={LABEL_CLASS}>
              {t("emailLabel")}
              <span aria-hidden="true" className="text-brand-magenta">
                *
              </span>
            </Label>
            <Input
              id="question-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              className={FIELD_CLASS}
              aria-invalid={Boolean(fieldErrors.email) || undefined}
              aria-describedby={fieldErrors.email ? "question-email-error" : undefined}
              {...register("email")}
            />
            <FieldErrorText id="question-email-error" message={fieldErrors.email?.message} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="question-category" className={LABEL_CLASS}>
            {t("categoryLabel")}
            <span aria-hidden="true" className="text-brand-magenta">
              *
            </span>
          </Label>
          <Controller
            control={control}
            name="category"
            render={({ field, fieldState }) => (
              <>
                <Select
                  items={categoryItems}
                  name={field.name}
                  value={field.value ? field.value : null}
                  onValueChange={(value) => field.onChange(typeof value === "string" ? value : "")}
                  onOpenChange={(open) => {
                    if (!open) field.onBlur();
                  }}
                >
                  <SelectTrigger
                    id="question-category"
                    onBlur={field.onBlur}
                    aria-invalid={Boolean(fieldState.error) || undefined}
                    aria-describedby={fieldState.error ? "question-category-error" : undefined}
                    className="h-11 w-full rounded-xl border-white/10 bg-white/[0.035] px-3.5 text-[15px] text-foreground data-placeholder:text-muted-foreground/55 focus-visible:border-brand-cyan/60 focus-visible:ring-brand-cyan/20"
                  >
                    <SelectValue placeholder={t("categoryPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent className="w-(--anchor-width) min-w-[var(--anchor-width)] rounded-xl border border-white/10 bg-[#0c1329] p-1 text-foreground shadow-2xl shadow-black/60">
                    {categories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id}
                        className="rounded-lg px-2.5 py-2 text-[13.5px] focus:bg-brand-cyan/15 focus:text-foreground data-[highlighted]:bg-brand-cyan/15"
                      >
                        {category.name[locale]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldErrorText id="question-category-error" message={fieldState.error?.message} />
              </>
            )}
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <Label htmlFor="question-text" className={LABEL_CLASS}>
              {t("questionLabel")}
              <span aria-hidden="true" className="text-brand-magenta">
                *
              </span>
            </Label>
            {suggestedQuestion && (
              <button
                type="button"
                onClick={() => {
                  setValue("question", suggestedQuestion, {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });
                }}
                className="text-xs font-medium text-brand-cyan transition-colors hover:text-white"
              >
                {suggestedLabel ?? t("questionPlaceholder")}
              </button>
            )}
          </div>
          {suggestedPrompt && (
            <p className="text-xs leading-5 text-muted-foreground">{suggestedPrompt}</p>
          )}
          <Textarea
            id="question-text"
            rows={5}
            placeholder={t("questionPlaceholder")}
            className={cn(
              FIELD_CLASS,
              "min-h-32 resize-y rounded-xl py-3 text-[15px] leading-7 md:text-[15px]",
            )}
            aria-invalid={Boolean(fieldErrors.question) || undefined}
            aria-describedby={fieldErrors.question ? "question-text-error" : undefined}
            {...register("question")}
          />
          <FieldErrorText id="question-text-error" message={fieldErrors.question?.message} />
        </div>

        {/* Honeypot: visually and programmatically hidden from people, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="question-website">Website</label>
          <input
            id="question-website"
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
