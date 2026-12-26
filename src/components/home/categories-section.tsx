import { getTranslations } from "next-intl/server";
import { LuArrowRight, LuLayoutGrid } from "react-icons/lu";
import { CategoryCard } from "@/components/categories/category-card";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { categories, featuredCategoryIds } from "@/content/categories";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

/**
 * Eight category pillars. The first three (Human Science & Psychology,
 * What If? & Hypothetical Science, Real-World Mysteries) get the featured,
 * larger treatment; the remaining five sit below in a compact grid.
 */
export async function CategoriesSection() {
  const t = await getTranslations("Home.Categories");
  const featured = featuredCategoryIds
    .map((id) => categories.find((category) => category.id === id))
    .filter((category): category is NonNullable<typeof category> => Boolean(category));
  const rest = categories.filter((category) => !featuredCategoryIds.includes(category.id));

  return (
    <section
      id="categories"
      className="relative scroll-mt-20 overflow-hidden bg-[#050711] py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-40 size-[30rem] rounded-full bg-brand-purple/[0.08] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 size-[28rem] rounded-full bg-brand-cyan/[0.07] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={t("title")}
            accent={t("titleAccent")}
            description={t("description")}
          />
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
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

        <Reveal delay={0.1} className="mt-11 flex justify-center">
          <Link href="/categories" className={brandButton({ variant: "gradient", size: "lg" })}>
            <LuLayoutGrid aria-hidden="true" />
            {t("allCategories")}
            <LuArrowRight
              aria-hidden="true"
              className={cn("transition-transform duration-300 group-hover:translate-x-0.5")}
            />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
