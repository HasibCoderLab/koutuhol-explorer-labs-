import type { CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuFileCheck, LuFlaskConical, LuShieldCheck, LuSparkles } from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { researchTiers, type ResearchTierKey } from "@/content/research";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";

const TIER_ICONS: Record<ResearchTierKey, typeof LuFileCheck> = {
  fact: LuFileCheck,
  hypothesis: LuFlaskConical,
  speculation: LuSparkles,
};

/**
 * Research standards band: Established Fact, Hypothesis and Speculation.
 * Each tier keeps its own accent colour so the distinction is recognisable at
 * a glance across the site.
 */
export async function ResearchSection() {
  const t = await getTranslations("Home.Research");
  const locale = asLocale(await getLocale());

  return (
    <section id="research" className="relative scroll-mt-20 bg-[#050711] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-br from-[#0B1024] via-[#070c1c] to-[#0B1024] px-5 py-10 shadow-[0_40px_120px_-70px_rgba(0,0,0,1)] sm:rounded-[2.5rem] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div aria-hidden="true" className="bg-grid-faint mask-fade-y pointer-events-none absolute inset-0 opacity-60" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-[-10%] size-[26rem] rounded-full bg-brand-purple/15 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 left-[-8%] size-[24rem] rounded-full bg-brand-cyan/10 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/60 to-transparent"
          />

          <div className="relative">
            <SectionHeading
              eyebrow={t("eyebrow")}
              title={t("title")}
              accent={t("titleAccent")}
              description={t("description")}
              action={
                <Link
                  href="/research-policy"
                  className={brandButton({ variant: "outline", size: "md" })}
                >
                  <LuShieldCheck aria-hidden="true" />
                  {t("cta")}
                  <LuArrowRight
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </Link>
              }
            />

            <ol className="mt-11 grid gap-5 md:grid-cols-3">
              {researchTiers.map((tier, index) => {
                const Icon = TIER_ICONS[tier.key];
                return (
                  <li
                    key={tier.key}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#050711]/70 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/[0.16]"
                    style={{ "--tier": tier.color } as CSSProperties}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2.5px] bg-[linear-gradient(90deg,var(--tier),transparent)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-[radial-gradient(circle,var(--tier),transparent_68%)] opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-35"
                    />

                    <div className="flex items-center justify-between gap-4">
                      <span
                        className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]"
                        style={{ color: tier.color }}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="font-latin text-[11px] font-semibold tracking-[0.2em] text-muted-foreground/70 uppercase">
                        {t("tierLabel")} {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="font-heading mt-5 text-xl leading-snug font-bold text-foreground">
                      {tier.label[locale]}
                    </h3>
                    <p className="font-latin mt-1 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground/70 uppercase">
                      {tier.term}
                    </p>
                    <p className="mt-4 text-[14.5px] leading-7 text-muted-foreground">
                      {tier.description[locale]}
                    </p>
                    <div className="mt-5 flex items-center gap-2" aria-hidden="true">
                      {[0, 1, 2].map((dot) => {
                        const filled = dot < 3 - index;
                        return (
                          <span
                            key={dot}
                            className="h-1.5 flex-1 rounded-full"
                            style={{
                              background: filled ? tier.color : "rgba(248,250,252,0.12)",
                            }}
                          />
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
