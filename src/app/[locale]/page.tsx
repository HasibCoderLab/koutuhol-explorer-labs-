import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AdSlot } from "@/components/ads/ad-slot";
import { CategoriesSection } from "@/components/home/categories-section";
import { DocumentariesSection } from "@/components/home/documentaries-section";
import { HeroSection } from "@/components/home/hero-section";
import { QuestionSection } from "@/components/home/question-section";
import { ResearchSection } from "@/components/home/research-section";
import { ShortsSection } from "@/components/home/shorts-section";
import { SpaceBackdrop } from "@/components/space/space-backdrop";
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
      {/* Client-only 3D scene over the static CSS space layer. It pauses when
          the hero scrolls away, so the opaque sections below do not carry it. */}
      <SpaceBackdrop />
      <HeroSection />
      <DocumentariesSection />
      <ShortsSection />
      <CategoriesSection />
      <ResearchSection />
      {/* Reserved ad slot: renders nothing while ads are disabled. */}
      <AdSlot slot="home-inline" className="relative bg-[#050711] py-3" />
      <QuestionSection />
    </>
  );
}
