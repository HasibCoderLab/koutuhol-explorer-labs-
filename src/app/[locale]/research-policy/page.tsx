import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import {
  LuFileCheck,
  LuFlaskConical,
  LuLayers,
  LuSearch,
  LuShieldCheck,
  LuSparkles,
} from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { researchTiers, type ResearchTierKey } from "@/content/research";
import { asLocale } from "@/content/types";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

const TIER_ICONS: Record<ResearchTierKey, typeof LuFileCheck> = {
  fact: LuFileCheck,
  hypothesis: LuFlaskConical,
  speculation: LuSparkles,
};

const STEPS = [
  { icon: LuSearch, titleKey: "step1Title", textKey: "step1Text" },
  { icon: LuLayers, titleKey: "step2Title", textKey: "step2Text" },
  { icon: LuFileCheck, titleKey: "step3Title", textKey: "step3Text" },
  { icon: LuShieldCheck, titleKey: "step4Title", textKey: "step4Text" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "ResearchPage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/research-policy",
    title: meta("researchTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

export default async function ResearchPolicyPage() {
  const t = await getTranslations("ResearchPage");
  const locale = asLocale(await getLocale());

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[linear-gradient(180deg,#0b1024_0%,#050711_20%,#050711_100%)] pt-2 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Three tiers */}
          <section>
            <Reveal>
              <SectionHeading
                eyebrow={t("tiersEyebrow")}
                title={t("tiersTitle")}
              />
            </Reveal>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {researchTiers.map((tier, index) => {
                const Icon = TIER_ICONS[tier.key];
                return (
                  <li key={tier.key} className="h-full">
                    <Reveal delay={index * 0.08} className="h-full">
                      <article
                        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B1024]/75 p-6 sm:p-7"
                        style={{ ["--tier" as string]: tier.color }}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[2.5px] bg-[linear-gradient(90deg,var(--tier),transparent)]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-20 -right-12 size-48 rounded-full bg-[radial-gradient(circle,var(--tier),transparent_68%)] opacity-20 blur-2xl"
                        />
                        <div className="relative flex items-center justify-between gap-4">
                          <span
                            className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]"
                            style={{ color: tier.color }}
                          >
                            <Icon aria-hidden="true" className="size-5" />
                          </span>
                          <span className="font-latin text-[11px] font-semibold tracking-[0.2em] text-muted-foreground/70 uppercase">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="font-heading relative mt-5 text-[22px] leading-snug font-bold text-foreground">
                          {tier.label[locale]}
                        </h3>
                        <p
                          className="font-latin relative mt-1 text-[11px] font-semibold tracking-[0.16em] uppercase"
                          style={{ color: tier.color }}
                        >
                          {tier.term}
                        </p>
                        <p className="relative mt-4 text-[15px] leading-8 text-muted-foreground">
                          {tier.description[locale]}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Process: four steps */}
          <section className="mt-20 sm:mt-24">
            <Reveal>
              <SectionHeading
                eyebrow={t("processEyebrow")}
                title={t("processTitle")}
              />
            </Reveal>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.titleKey} className="h-full">
                  <Reveal delay={index * 0.07} className="h-full">
                    <article className="relative flex h-full flex-col rounded-3xl border border-white/[0.08] bg-[#0B1024]/70 p-6">
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-cyan/20 bg-brand-cyan/[0.07] text-brand-cyan">
                          <step.icon aria-hidden="true" className="size-5" />
                        </span>
                        <span className="font-latin text-[11px] font-semibold tracking-[0.2em] text-muted-foreground/60 tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="font-heading mt-5 text-lg leading-snug font-bold text-foreground">
                        {t(step.titleKey)}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-7 text-muted-foreground">
                        {t(step.textKey)}
                      </p>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>

          {/* Commitment callout */}
          <Reveal className="mt-16 sm:mt-20">
            <section className="glass-panel relative overflow-hidden rounded-[2rem] p-7 sm:p-10">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-purple/20 blur-3xl"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/70 to-transparent"
              />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-cyan via-brand-blue to-brand-purple text-[#050711] shadow-[0_0_34px_-8px_rgba(0,217,255,0.7)]">
                  <LuShieldCheck aria-hidden="true" className="size-7" />
                </span>
                <div>
                  <h2 className="font-heading text-2xl leading-snug font-bold text-balance text-foreground sm:text-[1.8rem]">
                    {t("commitmentTitle")}
                  </h2>
                  <p className="mt-3 max-w-3xl text-[15.5px] leading-8 text-foreground/80 sm:leading-9">
                    {t("commitmentText")}
                  </p>
                </div>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </>
  );
}
