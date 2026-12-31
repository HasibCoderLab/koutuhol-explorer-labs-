import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuArrowUpRight, LuStar } from "react-icons/lu";
import { CategoryIcon } from "@/components/icons/category-icon";
import { PlanetArt } from "@/components/categories/planet-art";
import { ThemeWorldPreview } from "@/components/home/theme-world-preview";
import type { Category } from "@/content/categories";
import { getTopicsByCategory } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface CategoryCardProps {
  category: Category;
  /** Emphasised treatment for the first three pillars. */
  featured?: boolean;
  /** Label for the first-topic preview. */
  firstTopicLabel?: string;
  className?: string;
}

/**
 * Server component card used on the home page, categories index and category
 * detail pages. The whole card is a single localized link.
 */
export async function CategoryCard({
  category,
  featured = false,
  firstTopicLabel,
  className,
}: CategoryCardProps) {
  const locale = asLocale(await getLocale());
  const common = await getTranslations("Common");
  const home = await getTranslations("Home.Categories");
  const firstTopic = getTopicsByCategory(category.id)[0];
  const topicLabel = firstTopicLabel ?? home("firstTopic");
  const name = category.name[locale];

  return (
    <Link
      href={`/categories/${category.slug}`}
      aria-label={`${name} — ${common("viewCategory")}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl outline-none transition-all duration-500 focus-visible:ring-2 focus-visible:ring-brand-cyan/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        featured
          ? "border border-white/10 bg-gradient-to-b from-white/[0.07] via-[#0B1024]/85 to-[#0B1024]/90 p-6 shadow-[0_24px_70px_-46px_rgba(0,0,0,0.9)] hover:-translate-y-1.5 hover:border-brand-cyan/30 hover:shadow-[0_36px_90px_-46px_rgba(0,217,255,0.5)] sm:p-7"
          : "border border-white/[0.07] bg-[#0B1024]/70 p-5 hover:-translate-y-1 hover:border-brand-cyan/25 hover:bg-[#0d1430]/80",
        className,
      )}
    >
      {/* Accent glow */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-20 -right-16 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-80",
          featured ? "size-56 opacity-45" : "size-36 opacity-25",
        )}
        style={{ background: `radial-gradient(circle, ${category.art.to}66, transparent 68%)` }}
      />
      {featured && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/70 to-transparent"
        />
      )}

      <div className="relative flex items-start justify-between gap-4">
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-2xl text-brand-cyan ring-1 ring-white/10 backdrop-blur",
            featured ? "size-12 bg-white/[0.06]" : "size-10 bg-white/[0.05]",
          )}
        >
          <CategoryIcon name={category.icon} className={featured ? "size-5" : "size-[18px]"} />
        </span>
        <span className="font-latin text-xs font-semibold tracking-[0.2em] text-muted-foreground/60 tabular-nums">
          {String(category.order).padStart(2, "0")}
        </span>
      </div>

      {featured ? (
        <>
          {category.id === "human-science" ||
          category.id === "what-if" ||
          category.id === "real-world-mysteries" ? (
            <ThemeWorldPreview
              id={category.id}
              className="transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <PlanetArt
              art={category.art}
              className="relative mx-auto mt-2 -mb-2 w-[64%] max-w-[230px] transition-transform duration-700 group-hover:scale-[1.04]"
            />
          )}
          <div className="relative mt-2 flex flex-1 flex-col">
            {firstTopic && (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-cyan/20 bg-brand-cyan/[0.07] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.14em] text-brand-cyan uppercase">
                <LuStar aria-hidden="true" className="size-3 fill-brand-cyan/30" />
                {topicLabel}
              </span>
            )}
            <h3 className="font-heading mt-3 text-[22px] leading-[1.25] font-bold text-balance text-foreground sm:text-2xl">
              {name}
            </h3>
            <p className="mt-1.5 text-[13.5px] font-medium text-brand-cyan/90">{category.tagline[locale]}</p>
            {firstTopic && (
              <p className="mt-4 text-[14.5px] leading-7 text-foreground/80">
                “{firstTopic.title[locale]}”
              </p>
            )}
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-semibold text-foreground/90 transition-colors group-hover:text-brand-cyan">
              {common("viewCategory")}
              <LuArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </span>
          </div>
        </>
      ) : (
        <>
          <h3 className="font-heading relative mt-4 text-lg leading-snug font-bold text-balance text-foreground">
            {name}
          </h3>
          <p className="relative mt-1.5 text-[13px] leading-6 text-muted-foreground">
            {category.tagline[locale]}
          </p>
          {firstTopic && (
            <p className="relative mt-4 border-l-2 border-brand-cyan/30 pl-3 text-[13px] leading-6 text-foreground/75">
              <span className="mb-0.5 block text-[10px] font-semibold tracking-[0.16em] text-muted-foreground/70 uppercase">
                {topicLabel}
              </span>
              {firstTopic.title[locale]}
            </p>
          )}
          <span className="relative mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-brand-cyan/90 transition-colors group-hover:text-brand-cyan">
            {common("viewCategory")}
            <LuArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </>
      )}
    </Link>
  );
}
