import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LeaderboardAdSlot } from "@/components/ads/ad-slots";
import { BlogBrowser } from "@/components/blog/blog-browser";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { getBlogSummaries } from "@/content/blog";
import { asLocale } from "@/content/types";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "BlogPage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/blog",
    title: meta("blogTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  const t = await getTranslations("BlogPage");
  const posts = getBlogSummaries(locale);

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[#050711] pt-2 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <BlogBrowser posts={posts} />
          </Reveal>
          <LeaderboardAdSlot />
        </div>
      </div>
    </>
  );
}
