import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CategoryCard } from "@/components/categories/category-card";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { categories, featuredCategoryIds } from "@/content/categories";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "CategoriesPage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/categories",
    title: meta("categoriesTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

export default async function CategoriesPage() {
  const t = await getTranslations("CategoriesPage");

  const featured = featuredCategoryIds
    .map((id) => categories.find((category) => category.id === id))
    .filter((category): category is NonNullable<typeof category> => Boolean(category));
  const rest = categories.filter((category) => !featuredCategoryIds.includes(category.id));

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
          {/* First three pillars get the featured, larger treatment. */}
          <div className="grid gap-5 md:grid-cols-3">
            {featured.map((category, index) => (
              <Reveal key={category.id} delay={index * 0.08} className="h-full">
                <CategoryCard category={category} featured />
              </Reveal>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {rest.map((category, index) => (
              <Reveal key={category.id} delay={0.05 + index * 0.05} className="h-full">
                <CategoryCard category={category} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
