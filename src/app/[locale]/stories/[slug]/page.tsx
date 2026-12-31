import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LuArrowLeft } from "react-icons/lu";
import { ArticleInlineAdSlot } from "@/components/ads/ad-slots";
import {
  ArticleHeaderMeta,
  ReferencesSection,
  RelatedSection,
  SampleNotice,
} from "@/components/content/article-parts";
import { ClaimTierBadge, SampleBadge } from "@/components/content/badges";
import { Reveal } from "@/components/motion/reveal";
import { getResearchTier } from "@/content/research";
import { asLocale } from "@/content/types";
import { getPublishedStories as getStories, getStory, getRelatedContent } from "@/content/stories";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { getContentLabels } from "@/lib/content/labels";
import { serializeJsonLd } from "@/lib/json-ld";
import { buildPageMetadata } from "@/lib/metadata";
import { buildArticleJsonLd } from "@/lib/structured-data";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getStories(locale).map((entry) => ({
      locale,
      slug: entry.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const entry = getStory(slug, locale);
  if (!entry) notFound();

  const meta = await getTranslations({ locale, namespace: "Metadata" });
  const base = buildPageMetadata({
    locale,
    path: `/stories/${entry.slug}`,
    title: entry.title,
    description: entry.summary ?? "",
    ogAlt: meta("ogAlt"),
  });

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      ...(entry.publishedAt ? { publishedTime: entry.publishedAt } : {}),
    },
  };
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as AppLocale;
  const entry = getStory(slug, locale);
  if (!entry) notFound();

  const t = await getTranslations({ locale, namespace: "StoryDetail" });
  const common = await getTranslations({ locale, namespace: "Common" });
  const labels = await getContentLabels(locale);
  const loc = asLocale(locale);
  const tier = entry.claimType ? getResearchTier(entry.claimType) : null;
  const related = getRelatedContent(entry, locale);
  const jsonLd = buildArticleJsonLd(entry);
  const Body = entry.Body;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />

      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0b1024_0%,#050711_100%)] pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] size-[30rem] rounded-full bg-brand-cyan/[0.08] blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 left-[-12%] size-[24rem] rounded-full bg-brand-purple/[0.08] blur-[130px]"
        />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-brand-cyan"
          >
            <LuArrowLeft aria-hidden="true" className="size-4" />
            {t("back")}
          </Link>

          <div className="hero-rise mt-7">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.07] px-3.5 py-1.5 text-xs font-medium text-brand-cyan">
                {t("eyebrow")}
              </p>
              {entry.sample && <SampleBadge label={common("sample")} />}
            </div>

            <h1 className="font-heading mt-5 text-[clamp(2rem,5vw,3.4rem)] leading-[1.15] font-bold text-balance text-foreground">
              {entry.title}
            </h1>

            {entry.summary && (
              <p className="mt-5 max-w-2xl text-[16px] leading-8 text-foreground/84 sm:text-[18px] sm:leading-9">
                {entry.summary}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <ArticleHeaderMeta entry={entry} locale={locale} labels={labels} />
              {tier && entry.claimType && (
                <ClaimTierBadge
                  tier={entry.claimType}
                  label={tier.label[loc]}
                  tierLabel={labels.claimTier}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="relative bg-[#050711] pt-2 pb-20 sm:pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {entry.sample && (
            <Reveal>
              <SampleNotice message={t("sampleDisclaimer")} />
            </Reveal>
          )}

          {entry.youtubeId ? (
            <Reveal className="mt-10">
              <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-[#0B1024]">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(entry.youtubeId)}`}
                  title={entry.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              </div>
            </Reveal>
          ) : entry.sample ? (
            <p className="mt-8 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-4 text-[13.5px] leading-7 text-muted-foreground">
              {t("videoPending")}
            </p>
          ) : null}

          <Reveal className="mt-10">
            <div className="rounded-[2rem] border border-white/[0.06] bg-[#0a1022]/75 p-6 sm:p-10">
              <Body />
            </div>
          </Reveal>

          <ArticleInlineAdSlot />

          <ReferencesSection
            references={entry.references}
            title={common("references")}
            emptyMessage={common("noReferences")}
            note={t("referencesNote")}
          />

          <RelatedSection
            entries={related}
            title={common("related")}
            labels={labels}
            locale={locale}
          />
        </div>
      </div>
    </>
  );
}
