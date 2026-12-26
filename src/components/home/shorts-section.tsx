import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowUpRight, LuCirclePlay, LuHourglass } from "react-icons/lu";
import { PlanetArt } from "@/components/categories/planet-art";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { getCategory } from "@/content/categories";
import { upcomingShorts } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";

/**
 * এক মিনিটের কৌতূহল / One Minute of Curiosity — four-column Shorts grid on
 * desktop, two columns on phones. All entries are upcoming topics ("coming
 * soon"), so each card links only to its category page, never to a fake video.
 */
export async function ShortsSection() {
  const t = await getTranslations("Home.Shorts");
  const common = await getTranslations("Common");
  const locale = asLocale(await getLocale());
  const items = upcomingShorts.slice(0, 4);

  return (
    <section id="shorts" className="relative scroll-mt-20 bg-[#050711] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            accent={t("titleAccent")}
            description={t("description")}
          />
        </Reveal>

        <div className="mt-11 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {items.map((topic, index) => {
            const category = getCategory(topic.category);
            return (
              <Reveal key={topic.id} delay={index * 0.07} className="h-full">
                <article className="group relative flex h-full flex-col rounded-[1.6rem] border border-white/[0.08] bg-[#0B1024]/85 p-2.5 transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-cyan/25 hover:shadow-[0_34px_80px_-48px_rgba(0,217,255,0.45)]">
                  <div
                    className="relative aspect-[4/5] overflow-hidden rounded-[1.2rem] ring-1 ring-white/[0.06]"
                    style={{
                      background: `radial-gradient(110% 80% at 76% 12%, ${category.art.to}3d, transparent 56%), radial-gradient(100% 90% at 8% 96%, ${category.art.from}30, transparent 62%), #070b1a`,
                    }}
                  >
                    <div aria-hidden="true" className="bg-grid-faint absolute inset-0 opacity-40" />
                    <PlanetArt
                      art={category.art}
                      className="absolute top-[48%] left-1/2 w-[72%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-700 group-hover:scale-[1.06]"
                    />

                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#050711]/70 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-foreground/90 uppercase ring-1 ring-white/10 backdrop-blur">
                      <LuCirclePlay aria-hidden="true" className="size-3.5 text-brand-cyan" />
                      {t("cardLabel")}
                    </span>

                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#050711]/50 text-foreground/90 backdrop-blur-md transition-all duration-500 group-hover:border-brand-cyan/60 group-hover:bg-brand-cyan/15 group-hover:text-brand-cyan"
                    >
                      <LuCirclePlay className="size-6" />
                    </span>

                    <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/25 bg-[#050711]/80 px-2.5 py-1 text-[11px] font-medium text-brand-cyan backdrop-blur">
                        <LuHourglass aria-hidden="true" className="size-3" />
                        {common("comingSoon")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2">
                    <p className="text-[10.5px] font-semibold tracking-[0.16em] text-brand-cyan/90 uppercase">
                      {category.name[locale]}
                    </p>
                    <h3 className="font-heading mt-1.5 text-[17px] leading-[1.4] font-bold text-balance text-foreground sm:text-lg">
                      {topic.title[locale]}
                    </h3>
                    <Link
                      href={`/categories/${category.slug}`}
                      className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-muted-foreground transition-colors hover:text-brand-cyan"
                    >
                      {common("viewCategory")}
                      <LuArrowUpRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
