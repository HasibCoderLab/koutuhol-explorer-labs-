"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LuArrowRight, LuCompass } from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { categories, type CategoryId } from "@/content/categories";
import { getTopicsByCategory } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

const POSITIONS: Record<CategoryId, { x: number; y: number }> = {
  "human-science": { x: 50, y: 12 },
  "what-if": { x: 79, y: 24 },
  "real-world-mysteries": { x: 88, y: 52 },
  "space-astronomy": { x: 74, y: 78 },
  "human-evolution": { x: 50, y: 88 },
  "science-technology-future": { x: 26, y: 78 },
  "nature-animal-science": { x: 12, y: 52 },
  "science-discovery-history": { x: 21, y: 24 },
};

export function CuriosityAtlasSection() {
  const t = useTranslations("Home.Atlas");
  const locale = asLocale(useLocale());
  const [activeId, setActiveId] = useState<CategoryId>("human-science");
  const active = categories.find((c) => c.id === activeId) ?? categories[0];
  const activeTopics = useMemo(() => getTopicsByCategory(active.id).slice(0, 3), [active.id]);

  return (
    <section id="atlas" className="relative scroll-mt-20 overflow-hidden bg-[#050711] py-16 sm:py-20 lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-brand-cyan/[0.06] blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            accent={t("titleAccent")}
            description={t("description")}
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-7">
            <div className="relative mx-auto aspect-square max-w-[42rem] rounded-full border border-white/[0.06] bg-[radial-gradient(circle_at_50%_50%,rgba(0,217,255,0.08),rgba(11,16,36,0.2)_45%,rgba(5,7,17,0.0)_72%)]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255,255,255,0.06)" />
                <circle cx="50" cy="50" r="18" fill="none" stroke="rgba(0,217,255,0.08)" />
                {categories.map((category) => {
                  const pos = POSITIONS[category.id];
                  const selected = category.id === activeId;
                  return (
                    <line
                      key={category.id}
                      x1="50"
                      y1="50"
                      x2={pos.x}
                      y2={pos.y}
                      stroke={selected ? category.art.to : "rgba(255,255,255,0.10)"}
                      strokeOpacity={selected ? 0.9 : 0.35}
                      strokeWidth={selected ? 0.8 : 0.4}
                    />
                  );
                })}
                <circle cx="50" cy="50" r="5.5" fill="#0B1024" stroke="rgba(0,217,255,0.45)" />
                <circle cx="50" cy="50" r="2.2" fill="#00D9FF" fillOpacity="0.9" />
              </svg>

              <div className="absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand-cyan/20 bg-[#0B1024]/90 text-center shadow-[0_0_50px_rgba(0,217,255,0.12)]">
                <span className="font-latin text-[10px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
                  Question
                  <br />
                  Spark
                </span>
              </div>

              {categories.map((category) => {
                const pos = POSITIONS[category.id];
                const selected = category.id === activeId;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveId(category.id)}
                    className={cn(
                      "absolute flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border p-2 text-center text-[10px] leading-tight font-medium transition-all duration-300 sm:size-20 sm:text-[11px]",
                      selected
                        ? "border-brand-cyan/50 bg-[#0B1024] text-foreground shadow-[0_0_28px_rgba(0,217,255,0.18)]"
                        : "border-white/10 bg-[#0B1024]/80 text-muted-foreground hover:border-white/25 hover:text-foreground",
                    )}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    aria-pressed={selected}
                    aria-label={category.name[locale]}
                  >
                    <span className="line-clamp-3">{category.name[locale]}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 sm:p-7">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
                {t("questions")}
              </p>
              <h3 className="font-heading mt-3 text-2xl font-bold leading-snug text-foreground sm:text-3xl">
                {active.name[locale]}
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{active.tagline[locale]}</p>

              <ul className="mt-6 space-y-3">
                {activeTopics.map((topic) => (
                  <li key={topic.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-[14px] leading-7 text-foreground/85">
                    {topic.title[locale]}
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <Link href={`/categories/${active.slug}`} className={brandButton({ variant: "outline", size: "md" })}>
                  <LuCompass aria-hidden="true" />
                  <span>{t("openCategory")}</span>
                  <LuArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
