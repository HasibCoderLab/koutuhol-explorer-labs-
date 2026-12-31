import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LuArrowLeft, LuArrowRight, LuCircleHelp, LuHourglass } from "react-icons/lu";
import { PlanetArt } from "@/components/categories/planet-art";
import { CategoryCard } from "@/components/categories/category-card";
import { CategoryIcon } from "@/components/icons/category-icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { categories, getCategoryBySlug } from "@/content/categories";
import { getTopicsByCategory, type Topic } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { brandButton } from "@/lib/button-styles";
import { buildPageMetadata } from "@/lib/metadata";

const FORMAT_KEY: Record<Topic["format"], "formatDocumentary" | "formatShort" | "formatTopic"> = {
  documentary: "formatDocumentary",
  short: "formatShort",
  topic: "formatTopic",
};

// Note: `dynamicParams` is not compatible with Cache Components, so unknown
// slugs are handled by `notFound()` in the page instead.
export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    categories.map((category) => ({ locale, slug: category.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const meta = await getTranslations({ locale, namespace: "Metadata" });
  const loc = asLocale(locale);

  return buildPageMetadata({
    locale,
    path: `/categories/${category.slug}`,
    title: category.name[loc],
    description: category.description[loc],
    ogAlt: meta("ogAlt"),
  });
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as AppLocale;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const t = await getTranslations({ locale, namespace: "CategoryPage" });
  const common = await getTranslations({ locale, namespace: "Common" });
  const loc = asLocale(locale);

  const topics = getTopicsByCategory(category.id);
  const otherCategories = categories.filter((item) => item.id !== category.id);

  return (
    <>
      {/* Category hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0b1024_0%,#050711_100%)] pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] size-[30rem] rounded-full opacity-15 blur-[140px]"
          style={{ background: `radial-gradient(circle, ${category.art.to}, transparent 72%)` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-[-12%] size-[24rem] rounded-full opacity-12 blur-[130px]"
          style={{ background: `radial-gradient(circle, ${category.art.from}, transparent 72%)` }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-brand-cyan"
          >
            <LuArrowLeft aria-hidden="true" className="size-4" />
            {t("back")}
          </Link>

          <div className="mt-7 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="hero-rise lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.07] px-3.5 py-1.5 text-xs font-medium text-brand-cyan backdrop-blur sm:text-[13px]">
                <CategoryIcon name={category.icon} className="size-3.5" />
                {category.tagline[loc]}
              </p>
              <h1 className="font-heading mt-5 text-[clamp(2.1rem,5.2vw,3.7rem)] leading-[1.15] font-bold text-balance text-foreground">
                {category.name[loc]}
              </h1>
              <p className="mt-5 max-w-2xl text-[16px] leading-8 text-foreground/82 sm:text-[17.5px] sm:leading-9">
                {category.description[loc]}
              </p>
              <p className="font-latin mt-6 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-muted-foreground/80 uppercase">
                <span aria-hidden="true" className="h-px w-6 bg-gradient-to-r from-brand-cyan to-brand-purple" />
                {t("categoryTopics")}
                <span aria-hidden="true" className="text-brand-cyan">
                  {String(category.order).padStart(2, "0")} / {String(categories.length).padStart(2, "0")}
                </span>
              </p>
            </div>

            <div className="hero-rise lg:col-span-5" style={{ animationDelay: "0.12s" }}>
              <PlanetArt
                art={category.art}
                className="mx-auto w-full max-w-[19rem] sm:max-w-[22rem]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Topics in this category */}
      <section className="relative bg-[linear-gradient(180deg,#050711_0%,#070c1a_100%)] py-14 sm:py-18 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow={t("topicsEyebrow")}
              title={t("topicsTitle")}
              description={t("topicsDescription")}
            />
          </Reveal>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {topics.map((topic, index) => (
              <li key={topic.id}>
                <Reveal delay={(index % 2) * 0.06} className="h-full">
                  <article className="group relative flex h-full items-start gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B1024]/75 p-5 transition-colors duration-300 hover:border-white/[0.18] sm:p-6">
                    <span className="font-latin mt-0.5 text-sm font-semibold tracking-[0.12em] text-muted-foreground/50 tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-[17px] leading-[1.5] font-bold text-balance text-foreground sm:text-lg">
                        {topic.title[loc]}
                      </h3>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-foreground/80">
                          {t(FORMAT_KEY[topic.format])}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/20 bg-brand-cyan/[0.07] px-2.5 py-1 text-[11px] font-medium text-brand-cyan">
                          <LuHourglass aria-hidden="true" className="size-3" />
                          {common("comingSoon")}
                        </span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Other categories */}
      <section className="relative bg-[#050711] pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              {t("moreTitle")}
            </h2>
          </Reveal>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {otherCategories.map((item, index) => (
              <Reveal key={item.id} delay={0.04 + (index % 4) * 0.05} className="h-full">
                <CategoryCard category={item} />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <div className="glass-panel relative flex flex-col items-start gap-6 overflow-hidden rounded-[2rem] p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand-purple/20 blur-3xl"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-10 size-64 rounded-full bg-brand-cyan/10 blur-3xl"
              />
              <div className="relative flex items-start gap-4">
                <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl border border-brand-cyan/25 bg-brand-cyan/[0.08] text-brand-cyan sm:flex">
                  <LuCircleHelp aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-heading text-2xl leading-snug font-bold text-balance text-foreground">
                    {t("ctaTitle")}
                  </h2>
                  <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
                    {t("ctaDescription")}
                  </p>
                </div>
              </div>
              <a
                href={`/${locale}#ask`}
                className={`${brandButton({ variant: "gradient", size: "lg" })} relative w-full sm:w-auto`}
              >
                {t("ctaButton")}
                <LuArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
