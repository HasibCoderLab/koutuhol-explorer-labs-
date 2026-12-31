import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { HomeInlineAdSlot } from "@/components/ads/ad-slots";
import { CategoriesSection } from "@/components/home/categories-section";
import { CuriosityAtlasSection } from "@/components/home/curiosity-atlas-section";
import { DocumentariesSection } from "@/components/home/documentaries-section";
import { HeroSection } from "@/components/home/hero-section";
import { QuestionSection } from "@/components/home/question-section";
import { ResearchSection } from "@/components/home/research-section";
import { ShortsSection } from "@/components/home/shorts-section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/",
    title: t("homeTitle"),
    description: t("description"),
    absoluteTitle: true,
    ogAlt: t("ogAlt"),
  });
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DocumentariesSection />
      <ShortsSection />
      <CategoriesSection />
      <CuriosityAtlasSection />
      <ResearchSection />
      {/* Reserved ad slot: renders nothing while ads are disabled. */}
      <HomeInlineAdSlot />
      <QuestionSection />
    </>
  );
}
