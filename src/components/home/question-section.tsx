"use client";

import { useLocale, useTranslations } from "next-intl";
import { LuCircleCheck, LuLightbulb } from "react-icons/lu";
import { QuestionForm } from "@/components/forms/question-form";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { getQuestionOfTheDay } from "@/content/question-of-the-day";
import { asLocale } from "@/content/types";
import { useEffect, useState } from "react";

/**
 * Audience question section: editorial copy on the left, validated form on the
 * right. This is the `#ask` anchor target used by the header/footer links.
 */
export function QuestionSection() {
  const t = useTranslations("Home.Question");
  const locale = asLocale(useLocale());
  const [qotd, setQotd] = useState(() => getQuestionOfTheDay(new Date("2026-01-01T00:00:00Z")));
  useEffect(() => {
    const id = window.setTimeout(() => {
      setQotd(getQuestionOfTheDay(new Date()));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);
  const points = [t("point1"), t("point2"), t("point3")];

  return (
    <section id="ask" className="relative scroll-mt-16 overflow-hidden bg-[#050711] py-16 sm:py-20 lg:py-28">
      <div aria-hidden="true" className="bg-grid-faint mask-fade-y pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -left-40 size-[28rem] rounded-full bg-brand-blue/[0.12] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-brand-purple/[0.14] blur-[120px]"
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            accent={t("titleAccent")}
            description={t("description")}
          />

          <ul className="mt-8 space-y-4">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] leading-7 text-foreground/85">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.08] text-brand-cyan">
                  <LuCircleCheck aria-hidden="true" className="size-3.5" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-2xl border border-brand-cyan/15 bg-white/[0.03] p-5 backdrop-blur-sm">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
              <LuLightbulb aria-hidden="true" className="size-3.5" />
              {t("dailyEyebrow")}
            </p>
            <p className="font-heading mt-3 text-xl leading-snug font-bold text-foreground">
              {qotd.question[locale]}
            </p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              <span className="font-medium text-foreground/80">{t("dailyPromptLabel")}: </span>
              {qotd.prompt[locale]}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <QuestionForm
            suggestedQuestion={qotd.question[locale]}
            suggestedLabel={t("dailyUse")}
            suggestedPrompt={qotd.prompt[locale]}
          />
        </Reveal>
      </div>
    </section>
  );
}
