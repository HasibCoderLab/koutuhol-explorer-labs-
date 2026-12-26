"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LuArrowRight, LuHourglass, LuSearch, LuSearchX, LuX } from "react-icons/lu";
import { PlanetArt } from "@/components/categories/planet-art";
import { CategoryIcon } from "@/components/icons/category-icon";
import { Input } from "@/components/ui/input";
import {
  categories,
  CATEGORY_IDS,
  type CategoryId,
} from "@/content/categories";
import { topics, type Topic } from "@/content/topics";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | CategoryId;

const FORMAT_KEY: Record<Topic["format"], "formatDocumentary" | "formatShort" | "formatTopic"> = {
  documentary: "formatDocumentary",
  short: "formatShort",
  topic: "formatTopic",
};

function normalize(value: string) {
  return value.toLocaleLowerCase().trim();
}

/**
 * Search + category filter over the planned-topic list. State is local (no URL
 * params), so it works inside a statically prerendered page without Suspense
 * boundaries. Every result is clearly marked as coming soon — nothing here
 * links to a video that does not exist.
 */
export function ExploreBrowser() {
  const t = useTranslations("ExplorePage");
  const common = useTranslations("Common");
  const locale = asLocale(useLocale());

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const haystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const topic of topics) {
      const cat = categories.find((item) => item.id === topic.category);
      map.set(
        topic.id,
        normalize(
          [
            topic.title.bn,
            topic.title.en,
            cat?.name.bn ?? "",
            cat?.name.en ?? "",
            cat?.tagline.bn ?? "",
            cat?.tagline.en ?? "",
          ].join(" "),
        ),
      );
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return topics.filter((topic) => {
      if (category !== "all" && topic.category !== category) return false;
      if (!q) return true;
      return (haystacks.get(topic.id) ?? "").includes(q);
    });
  }, [query, category, haystacks]);

  const hasFilters = query.trim().length > 0 || category !== "all";
  const clearAll = () => {
    setQuery("");
    setCategory("all");
  };

  return (
    <div>
      {/* Toolbar: search + category chips */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <LuSearch
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground/70"
          />
          <Input
            id="explore-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder")}
            autoComplete="off"
            className="h-12 rounded-2xl border-white/10 bg-white/[0.04] pr-11 pl-11 text-[15px] text-foreground placeholder:text-muted-foreground/55 focus-visible:border-brand-cyan/60 focus-visible:ring-brand-cyan/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("clearSearch")}
              className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-cyan/60 focus-visible:outline-none"
            >
              <LuX aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label={t("filterLabel")}
          className="mt-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60",
              category === "all"
                ? "border-transparent bg-gradient-to-r from-[#00D9FF] via-[#168BFF] to-[#A855F7] font-semibold text-[#050711] shadow-[0_8px_24px_-10px_rgba(0,217,255,0.65)]"
                : "border-white/10 bg-white/[0.04] text-muted-foreground hover:border-white/20 hover:text-foreground",
            )}
          >
            {t("all")}
          </button>
          {CATEGORY_IDS.map((id) => {
            const cat = categories.find((item) => item.id === id);
            if (!cat) return null;
            const active = category === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(id)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60",
                  active
                    ? "border-transparent bg-gradient-to-r from-[#00D9FF] via-[#168BFF] to-[#A855F7] font-semibold text-[#050711] shadow-[0_8px_24px_-10px_rgba(0,217,255,0.65)]"
                    : "border-white/10 bg-white/[0.04] text-muted-foreground hover:border-white/20 hover:text-foreground",
                )}
              >
                {!active && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: cat.art.to }}
                  />
                )}
                {cat.name[locale]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Result count */}
      <p
        aria-live="polite"
        className="mt-6 flex items-center justify-between gap-4 text-[13px] text-muted-foreground"
      >
        <span>{t("results", { count: filtered.length })}</span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="font-medium text-brand-cyan/90 underline-offset-4 transition-colors hover:text-brand-cyan hover:underline"
          >
            {t("clearFilters")}
          </button>
        )}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((topic) => {
            const cat = categories.find((item) => item.id === topic.category);
            if (!cat) return null;
            return (
              <li key={topic.id} className="h-full">
                <article className="group relative flex h-full items-start gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B1024]/75 p-5 transition-all duration-500 hover:-translate-y-1 hover:border-brand-cyan/25 hover:bg-[#0d1430]/85">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-14 -right-10 size-32 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
                    style={{ background: cat.art.to }}
                  />
                  <div className="relative flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-brand-cyan/90 uppercase">
                        <CategoryIcon name={cat.icon} className="size-3.5 shrink-0" />
                        {cat.name[locale]}
                      </span>
                      <span aria-hidden="true" className="size-0.5 rounded-full bg-muted-foreground/50" />
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {t(FORMAT_KEY[topic.format])}
                      </span>
                    </div>

                    <h3 className="font-heading mt-2.5 text-[17px] leading-[1.45] font-bold text-balance text-foreground">
                      {topic.title[locale]}
                    </h3>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/20 bg-brand-cyan/[0.07] px-2.5 py-1 text-[11px] font-medium text-brand-cyan">
                        <LuHourglass aria-hidden="true" className="size-3" />
                        {common("comingSoon")}
                      </span>
                      <Link
                        href={`/categories/${cat.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-foreground/80 transition-colors hover:text-brand-cyan"
                      >
                        {common("viewCategory")}
                        <LuArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                    </div>
                  </div>

                  <PlanetArt
                    art={cat.art}
                    className="relative hidden w-[26%] max-w-[92px] shrink-0 sm:block"
                  />
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-white/12 bg-[#0B1024]/50 px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand-cyan">
            <LuSearchX aria-hidden="true" className="size-6" />
          </span>
          <h3 className="font-heading mt-5 text-xl font-bold text-foreground">{t("emptyTitle")}</h3>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
            {t("emptyDescription")}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className={cn(brandButton({ variant: "outline", size: "sm" }), "mt-6")}
          >
            {t("clearFilters")}
          </button>
        </div>
      )}
    </div>
  );
}
