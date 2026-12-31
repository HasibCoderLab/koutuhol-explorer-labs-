import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LuFileText } from "react-icons/lu";
import { ContentCard } from "@/components/content/content-card";
import { ExploreBrowser } from "@/components/explore/explore-browser";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { PageHero } from "@/components/site/page-hero";
import { getStorySummaries } from "@/content/stories";
import { asLocale } from "@/content/types";
import { routing, type AppLocale } from "@/i18n/routing";
import { getContentLabels } from "@/lib/content/labels";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as AppLocale;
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

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const loc = asLocale(rawLocale);
  const t = await getTranslations("ExplorePage");
  const stories = getStorySummaries(loc);
  const labels = await getContentLabels(loc);

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[linear-gradient(180deg,#0b1024_0%,#050711_24%,#050711_100%)] pt-4 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Published content: real videos do not exist yet; show sample MDX stories. */}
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

          {stories.length > 0 && (
            <div className="mt-14">
              <Reveal>
                <SectionHeading
                  eyebrow=""
                  title={t("sampleStoriesTitle")}
                  description={t("sampleStoriesDescription")}
                />
              </Reveal>
              <ul className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {stories.map((story, index) => (
                  <li key={story.slug} className="h-full">
                    <Reveal delay={index * 0.06} className="h-full">
                      <ContentCard entry={story} labels={labels} locale={loc} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          )}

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
