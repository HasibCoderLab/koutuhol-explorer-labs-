import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LuFileText } from "react-icons/lu";
import { ExploreBrowser } from "@/components/explore/explore-browser";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "ExplorePage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/explore",
    title: meta("exploreTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

export default async function ExplorePage() {
  const t = await getTranslations("ExplorePage");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[#050711] pt-4 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Published content: honestly empty until real videos exist. */}
          <Reveal>
            <div className="flex items-start gap-4 rounded-3xl border border-white/[0.08] bg-[#0B1024]/70 p-6 sm:p-8">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand-cyan">
                <LuFileText aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                  {t("publishedTitle")}
                </h2>
                <p className="mt-1.5 max-w-2xl text-[14.5px] leading-7 text-muted-foreground">
                  {t("publishedEmpty")}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Upcoming topics with search + category filter */}
          <div className="mt-16">
            <Reveal>
              <div className="max-w-2xl">
                <h2 className="font-heading text-[1.8rem] leading-tight font-bold text-balance text-foreground sm:text-[2.2rem]">
                  {t("upcomingTitle")}
                </h2>
                <p className="mt-3 text-[15px] leading-8 text-muted-foreground">
                  {t("upcomingDescription")}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="mt-8">
              <ExploreBrowser />
            </Reveal>
          </div>
        </div>
      </div>
    </>
  );
}
