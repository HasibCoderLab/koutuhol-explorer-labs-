import { LuArrowRight, LuClock } from "react-icons/lu";
import { ClaimTierBadge, SampleBadge } from "@/components/content/badges";
import { getResearchTier } from "@/content/research";
import { Link } from "@/i18n/navigation";
import type { ContentSummary } from "@/lib/content/types";
import { asLocale } from "@/content/types";
import { cn } from "@/lib/utils";

interface ContentCardProps {
  entry: ContentSummary;
  labels: {
    sample: string;
    read: string;
    minutes: (count: number) => string;
    claimTier: string;
    publishedOn: string;
  };
  locale: string;
  className?: string;
}

export function formatContentDate(value: string | undefined, locale: string): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat(asLocale(locale) === "bn" ? "bn-BD" : "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

/** Reusable card for stories and blog articles, from MDX frontmatter. */
export function ContentCard({ entry, labels, locale, className }: ContentCardProps) {
  const tier = entry.claimType ? getResearchTier(entry.claimType) : null;
  const date = formatContentDate(entry.publishedAt, locale);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B1024]/75 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-brand-cyan/25 hover:bg-[#0d1430]/85",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-brand-purple/10 opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-brand-cyan/90 uppercase">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-cyan" />
          {entry.categoryName}
        </span>
        {entry.sample && <SampleBadge label={labels.sample} />}
      </div>

      <h3 className="font-heading relative mt-4 text-xl leading-snug font-bold text-balance text-foreground">
        <Link
          href={entry.path}
          className="outline-none transition-colors hover:text-brand-cyan focus-visible:underline focus-visible:underline-offset-4"
        >
          {entry.title}
        </Link>
      </h3>

      <p className="relative mt-3 text-sm leading-7 text-muted-foreground">
        {entry.excerpt ?? entry.summary}
      </p>

      <div className="relative mt-auto flex flex-wrap items-center gap-2 pt-5">
        {tier && entry.claimType && (
          <ClaimTierBadge
            tier={entry.claimType}
            label={tier.label[asLocale(locale)]}
            tierLabel={labels.claimTier}
          />
        )}
        {date && (
          <span className="text-xs text-muted-foreground/80">
            {labels.publishedOn}: {date}
          </span>
        )}
        {entry.readingMinutes ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/80">
            <LuClock aria-hidden="true" className="size-3.5" />
            {labels.minutes(entry.readingMinutes)}
          </span>
        ) : null}
      </div>

      <Link
        href={entry.path}
        className="relative mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-cyan/90 transition-colors hover:text-brand-cyan"
      >
        {labels.read}
        <LuArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </Link>
    </article>
  );
}
