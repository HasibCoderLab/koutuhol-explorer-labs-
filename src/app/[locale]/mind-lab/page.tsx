import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { MindLab } from "@/components/mind-lab/mind-lab";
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
  const ml = await getTranslations({ locale, namespace: "MindLab" });

  return buildPageMetadata({
    locale,
    path: "/mind-lab",
    title: t("mindLabTitle"),
    description: ml("description"),
    ogAlt: t("ogAlt"),
  });
}

export default function MindLabPage() {
  return <MindLab />;
}
