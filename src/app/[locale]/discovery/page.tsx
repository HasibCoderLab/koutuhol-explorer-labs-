import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { DiscoveryLab } from "@/components/discovery/discovery-lab";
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
  const d = await getTranslations({ locale, namespace: "Discovery" });

  return buildPageMetadata({
    locale,
    path: "/discovery",
    title: t("discoveryTitle"),
    description: d("description"),
    ogAlt: t("ogAlt"),
  });
}

export default function DiscoveryPage() {
  return <DiscoveryLab />;
}
