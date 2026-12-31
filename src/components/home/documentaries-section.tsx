import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuHourglass, LuPlay } from "react-icons/lu";
import { PlanetArt } from "@/components/categories/planet-art";
import { CategoryIcon } from "@/components/icons/category-icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { getCategory } from "@/content/categories";
import { upcomingDocumentaries } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";

/**
 * Latest Documentaries — three-column desktop grid.
 * No documentaries are published yet, so these are clearly labelled
 * "coming soon" planned topics. Nothing links out to a non-existent video.
 */
export async function DocumentariesSection() {
  const t = await getTranslations("Home.Documentaries");
  const common = await getTranslations("Common");
  const locale = asLocale(await getLocale());
  const items = upcomingDocumentaries.slice(0, 3);

  return (
    <section
      id="documentaries"
      className="hero-next-section relative z-10 scroll-mt-20 overflow-hidden rounded-t-[2.25rem] bg-[#050711] py-20 sm:rounded-t-[3rem] sm:py-24 lg:py-28"
    >
      {/* Light spill from the hero blast: the section rises over the sticky
          hero with a glowing seam and a warm-to-cyan wash at its top edge. */}
      <div aria-hidden="true" className="hero-next-glow pointer-events-none absolute inset-x-0 top-0 h-[34rem]" />
      <div aria-hidden="true" className="hero-next-seam pointer-events-none absolute inset-x-0 top-0 h-px" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* The heading's rise is driven directly by the hero scroll journey
            (--hero-rise), so it needs no separate viewport-triggered reveal.
            Without the journey (reduced motion / no JS) it is simply visible. */}
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          accent={t("titleAccent")}
          description={t("description")}
          journeyRise
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((topic, index) => {
            const category = getCategory(topic.category);
            return (
              <Reveal key={topic.id} delay={index * 0.08} className="h-full">
                <article className="group relative flex h-full flex-col rounded-[1.6rem] border border-white/[0.08] bg-[#0B1024]/85 p-3 shadow-[0_24px_70px_-48px_rgba(0,0,0,0.95)] transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-cyan/25 hover:shadow-[0_36px_90px_-46px_rgba(0,217,255,0.45)]">
                  <div className="relative overflow-hidden rounded-[1.2rem] bg-[#070b1a] ring-1 ring-white/[0.06]">
                    <div
                      className="relative aspect-[16/10] w-full overflow-hidden"
                      style={{
                        background: `radial-gradient(110% 90% at 80% 14%, ${category.art.to}38, transparent 56%), radial-gradient(90% 85% at 10% 92%, ${category.art.from}2b, transparent 62%), #070b1a`,
                      }}
                    >
                      <div aria-hidden="true" className="bg-grid-faint absolute inset-0 opacity-50" />
                      <PlanetArt
                        art={category.art}
                        className="absolute top-1/2 left-1/2 w-[60%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-700 group-hover:scale-[1.06]"
                      />

                      <span className="absolute top-3 left-3 inline-flex max-w-[68%] items-center gap-1.5 rounded-full bg-[#050711]/75 px-2.5 py-1 text-[11px] font-medium text-foreground/90 ring-1 ring-white/10 backdrop-blur">
                        <CategoryIcon name={category.icon} className="size-3.5 shrink-0 text-brand-cyan" />
                        <span className="truncate">{category.name[locale]}</span>
                      </span>
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/25 bg-[#050711]/80 px-2.5 py-1 text-[11px] font-medium text-brand-cyan backdrop-blur">
                        <LuHourglass aria-hidden="true" className="size-3" />
                        {common("comingSoon")}
                      </span>

                      {/* Decorative play glyph: this is a planned topic, not a video link. */}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3.5 left-3.5 flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#050711]/55 text-foreground/90 backdrop-blur-md transition-all duration-500 group-hover:border-brand-cyan/50 group-hover:bg-brand-cyan/15 group-hover:text-brand-cyan"
                      >
                        <LuPlay className="size-4 translate-x-[1px]" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
                    <p className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.18em] text-brand-cyan uppercase">
                      <span>{t("cardLabel")}</span>
                      <span aria-hidden="true" className="size-1 rounded-full bg-muted-foreground/50" />
                      <span className="tracking-normal text-muted-foreground normal-case">
                        {category.tagline[locale]}
                      </span>
                    </p>
                    <h3 className="font-heading mt-2.5 text-[20px] leading-[1.35] font-bold text-balance text-foreground sm:text-[21px]">
                      {topic.title[locale]}
                    </h3>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="text-xs text-muted-foreground">{common("comingSoon")}</span>
                      <Link
                        href={`/categories/${category.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground/85 transition-colors hover:text-brand-cyan"
                      >
                        {common("viewCategory")}
                        <LuArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1} className="mt-10 flex justify-center">
          <Link href="/explore" className={brandButton({ variant: "glass", size: "md" })}>
            {common("exploreAll")}
            <LuArrowRight aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
