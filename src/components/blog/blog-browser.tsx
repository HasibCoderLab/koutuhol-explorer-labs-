"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LuClock, LuFileText, LuSearch, LuSearchX, LuX } from "react-icons/lu";
import { Input } from "@/components/ui/input";
import { blogPosts } from "@/content/blog";
import { categories, CATEGORY_IDS, type CategoryId } from "@/content/categories";
import { asLocale } from "@/content/types";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | CategoryId;

function normalize(value: string) {
  return value.toLocaleLowerCase().trim();
}

/**
 * Blog search + category filter. `blogPosts` is intentionally empty until real
 * articles exist, so today this shows a functional toolbar and an honest empty
 * state (never placeholder posts). No `useSearchParams`, so the page stays
 * static inside Cache Components.
 */
export function BlogBrowser() {
  const t = useTranslations("BlogPage");
  const locale = asLocale(useLocale());

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const filtered = useMemo(() => {
    const q = normalize(query);
    return blogPosts.filter((post) => {
      if (category !== "all" && post.category !== category) return false;
      if (!q) return true;
      const cat = categories.find((item) => item.id === post.category);
      return normalize(
        [post.title.bn, post.title.en, post.excerpt.bn, post.excerpt.en, cat?.name.bn ?? "", cat?.name.en ?? ""].join(" "),
      ).includes(q);
    });
  }, [query, category]);

  const hasFilters = query.trim().length > 0 || category !== "all";
  const clearAll = () => {
    setQuery("");
    setCategory("all");
  };

  return (
    <div>
      <div className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
        <div className="relative">
          <label htmlFor="blog-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <LuSearch
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground/70"
          />
          <Input
            id="blog-search"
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
              aria-label={t("searchLabel")}
              className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-cyan/60 focus-visible:outline-none"
            >
              <LuX aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        <div role="group" aria-label={t("filterLabel")} className="mt-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60",
              category === "all"
                ? "border-transparent bg-gradient-to-r from-[#00D9FF] via-[#168BFF] to-[#A855F7] font-semibold text-[#050711]"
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
                    ? "border-transparent bg-gradient-to-r from-[#00D9FF] via-[#168BFF] to-[#A855F7] font-semibold text-[#050711]"
                    : "border-white/10 bg-white/[0.04] text-muted-foreground hover:border-white/20 hover:text-foreground",
                )}
              >
                {!active && (
                  <span aria-hidden="true" className="size-1.5 rounded-full" style={{ backgroundColor: cat.art.to }} />
                )}
                {cat.name[locale]}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => {
            const cat = categories.find((item) => item.id === post.category);
            return (
              <li key={post.slug} className="h-full">
                <article className="flex h-full flex-col rounded-3xl border border-white/[0.08] bg-[#0B1024]/75 p-6">
                  {cat && (
                    <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-brand-cyan/90 uppercase">
                      <span aria-hidden="true" className="size-1.5 rounded-full" style={{ backgroundColor: cat.art.to }} />
                      {cat.name[locale]}
                    </p>
                  )}
                  <h3 className="font-heading mt-3 text-xl leading-snug font-bold text-balance text-foreground">
                    {post.title[locale]}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{post.excerpt[locale]}</p>
                  <div className="mt-auto flex items-center gap-4 pt-5 text-xs text-muted-foreground/80">
                    <span>
                      {new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
                        dateStyle: "medium",
                        timeZone: "UTC",
                      }).format(new Date(post.publishedAt))}
                    </span>
                    {post.readingMinutes ? (
                      <span className="inline-flex items-center gap-1.5">
                        <LuClock aria-hidden="true" className="size-3.5" />
                        {post.readingMinutes}
                      </span>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-[2rem] border border-dashed border-white/12 bg-[#0B1024]/50 px-6 py-16 text-center sm:py-20">
          <span className="relative flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-brand-cyan">
            <LuFileText aria-hidden="true" className="size-7" />
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -bottom-1.5 flex size-7 items-center justify-center rounded-full bg-[#0B1024] text-brand-purple ring-1 ring-white/10"
            >
              <LuSearchX className="size-3.5" />
            </span>
          </span>
          <h2 className="font-heading mt-6 text-2xl font-bold text-balance text-foreground">
            {t("emptyTitle")}
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-8 text-muted-foreground">
            {t("emptyDescription")}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className={cn(brandButton({ variant: "outline", size: "sm" }), "mt-6")}
            >
              {t("clearFilters")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
