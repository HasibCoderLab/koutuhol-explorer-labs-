"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LuArrowRight, LuCircleCheck, LuGamepad2, LuRoute } from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { asLocale } from "@/content/types";
import { cn } from "@/lib/utils";

type Level = "fact" | "hypothesis" | "speculation";

const timeline = [
  {
    bn: { title: "প্রশ্ন", body: "সব শুরু হয় একটি পরিষ্কার কৌতূহলী প্রশ্ন দিয়ে।" },
    en: { title: "Question", body: "It starts with a clear, curious question." },
  },
  {
    bn: { title: "পর্যবেক্ষণ", body: "দেখা হয় কী ঘটনা বা তথ্য আগে থেকে আছে।" },
    en: { title: "Observe", body: "Look at what is already known or observed." },
  },
  {
    bn: { title: "হাইপোথিসিস", body: "সম্ভাব্য ব্যাখ্যা তৈরি করা হয়, যেটা পরীক্ষা করা যাবে।" },
    en: { title: "Hypothesis", body: "Form a possible explanation that can be tested." },
  },
  {
    bn: { title: "পরীক্ষা", body: "প্রমাণ সংগ্রহ ও পরীক্ষা দিয়ে ব্যাখ্যাটা যাচাই করা হয়।" },
    en: { title: "Test", body: "Check the explanation with evidence and tests." },
  },
  {
    bn: { title: "সিদ্ধান্ত", body: "প্রমাণ যত শক্তিশালী, দাবি তত স্পষ্ট স্তরে বলা হয়।" },
    en: { title: "Conclusion", body: "The stronger the evidence, the clearer the claim level." },
  },
] as const;

const gameItems = [
  {
    level: "fact" as Level,
    bn: "অনেক স্বাধীন পরীক্ষা বারবার একই ফল দিয়েছে।",
    en: "Many independent tests have repeatedly shown the same result.",
  },
  {
    level: "hypothesis" as Level,
    bn: "একটা যুক্তিসঙ্গত ব্যাখ্যা আছে, কিন্তু আরও পরীক্ষা দরকার।",
    en: "There is a reasonable explanation, but more tests are needed.",
  },
  {
    level: "speculation" as Level,
    bn: "বৈজ্ঞানিক ধারণা থেকে অনুপ্রাণিত, কিন্তু এখনো প্রমাণ খুব কম।",
    en: "Inspired by a scientific idea, but there is still very little evidence.",
  },
  {
    level: "fact" as Level,
    bn: "দাবিটি প্রকাশ্য প্রমাণ ও বিস্তৃত বিশেষজ্ঞ ঐকমত্যকে সমর্থন করে।",
    en: "The claim is supported by public evidence and broad expert agreement.",
  },
  {
    level: "speculation" as Level,
    bn: "এটা হতে পারে, তবে এখন এটা মূলত একটি কল্পনাপ্রসূত সম্ভাবনা।",
    en: "It might happen, but for now it is mainly an imaginative possibility.",
  },
];

const levelLabels = {
  fact: { bn: "প্রতিষ্ঠিত তথ্য", en: "Established Fact" },
  hypothesis: { bn: "হাইপোথিসিস", en: "Hypothesis" },
  speculation: { bn: "অনুমান", en: "Speculation" },
};

export function DiscoveryLab() {
  const t = useTranslations("Discovery");
  const locale = asLocale(useLocale());
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<Level | null>(null);

  const item = gameItems[index];
  const done = index >= gameItems.length;
  const current = gameItems[Math.min(index, gameItems.length - 1)];

  const choose = (level: Level) => {
    if (answer || done) return;
    setAnswer(level);
    if (level === current.level) setScore((s) => s + 1);
  };

  const next = () => {
    setAnswer(null);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setAnswer(null);
    setScore(0);
    setIndex(0);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Reveal>
        <SectionHeading as="h1" eyebrow={t("eyebrow")} title={t("title")} accent={t("titleAccent")} description={t("description")} />
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="glass-panel h-full rounded-3xl p-6 sm:p-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
              <LuRoute aria-hidden="true" /> {t("timelineTitle")}
            </p>
            <ol className="mt-6 space-y-4">
              {timeline.map((step, i) => (
                <li key={step.en.title} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.08] text-xs font-semibold text-brand-cyan">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-heading font-semibold text-foreground">{step[locale].title}</p>
                    <p className="mt-1 text-sm leading-7 text-muted-foreground">{step[locale].body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <div className="glass-panel h-full rounded-3xl p-6 sm:p-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
              <LuGamepad2 aria-hidden="true" /> {t("gameTitle")}
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{t("gameDescription")}</p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              {!done ? (
                <>
                  <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {t("score")}: {score}/{gameItems.length}
                  </p>
                  <p className="font-heading mt-4 text-xl leading-snug font-bold text-foreground">{item[locale]}</p>
                  <div className="mt-5 grid gap-3">
                    {(Object.keys(levelLabels) as Level[]).map((level) => {
                      const active = answer === level;
                      const correct = current.level === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => choose(level)}
                          className={cn(
                            "rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors",
                            answer
                              ? correct
                                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-100"
                                : active
                                  ? "border-rose-400/40 bg-rose-400/10 text-rose-100"
                                  : "border-white/10 bg-white/[0.02] text-muted-foreground"
                              : "border-white/10 bg-white/[0.04] text-foreground hover:border-brand-cyan/30 hover:bg-brand-cyan/[0.08]",
                          )}
                        >
                          {levelLabels[level][locale]}
                        </button>
                      );
                    })}
                  </div>
                  {answer && (
                    <div className="mt-5 flex items-center justify-between gap-4">
                      <p className="text-sm text-muted-foreground">
                        {answer === current.level ? (
                          <span className="inline-flex items-center gap-2 text-emerald-300"><LuCircleCheck aria-hidden="true" />{t("gameCorrect")}</span>
                        ) : (
                          <span>{t("gameWrong")}: <span className="text-foreground">{levelLabels[current.level][locale]}</span></span>
                        )}
                      </p>
                      <button type="button" onClick={next} className="inline-flex items-center gap-2 text-sm font-medium text-brand-cyan">
                        {t("next")} <LuArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-6 text-center">
                  <p className="font-heading text-2xl font-bold text-foreground">{t("done")}</p>
                  <p className="mt-2 text-muted-foreground">{t("score")}: {score}/{gameItems.length}</p>
                  <button type="button" onClick={restart} className="mt-5 rounded-full border border-brand-cyan/30 bg-brand-cyan/[0.08] px-5 py-2.5 text-sm font-medium text-brand-cyan">
                    {t("restart")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
