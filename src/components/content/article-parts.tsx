import { LuArrowUpRight, LuBookOpen, LuInfo, LuLink2 } from "react-icons/lu";
import { ContentCard, formatContentDate } from "@/components/content/content-card";
import type { ContentReference, ContentSummary } from "@/lib/content/types";
import { asLocale } from "@/content/types";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { isSafeHttpUrl } from "@/lib/url";

export function SampleNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-brand-purple/30 bg-brand-purple/[0.08] p-4 sm:p-5">
      <LuInfo aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-purple" />
      <p className="text-[14px] leading-7 text-foreground/85">{message}</p>
    </div>
  );
}

export function ArticleHeaderMeta({
  entry,
  locale,
  labels,
}: {
  entry: ContentSummary;
  locale: string;
  labels: { publishedOn: string; minutes: (count: number) => string };
}) {
  const date = formatContentDate(entry.publishedAt, locale);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <span>{entry.categoryName}</span>
      {date && (
        <>
          <span aria-hidden="true" className="size-1 rounded-full bg-muted-foreground/50" />
          <span>
            {labels.publishedOn}: {date}
          </span>
        </>
      )}
      {entry.readingMinutes ? (
        <>
          <span aria-hidden="true" className="size-1 rounded-full bg-muted-foreground/50" />
          <span>{labels.minutes(entry.readingMinutes)}</span>
        </>
      ) : null}
    </div>
  );
}

export function ReferencesSection({
  references,
  title,
  emptyMessage,
  note,
}: {
  references: ContentReference[];
  title: string;
  emptyMessage: string;
  note?: string;
}) {
  return (
    <section aria-labelledby="references-heading" className="mt-14 border-t border-white/[0.08] pt-10">
      <h2
        id="references-heading"
        className="font-heading flex items-center gap-2.5 text-xl font-bold text-foreground sm:text-2xl"
      >
        <LuBookOpen aria-hidden="true" className="size-5 text-brand-cyan" />
        {title}
      </h2>

      {references.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {references.map((reference) => {
            const label = `${reference.title}${reference.publisher ? ` — ${reference.publisher}` : ""}`;
            return (
              <li key={reference.url}>
                {isSafeHttpUrl(reference.url) ? (
                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-2 text-[14.5px] leading-7 text-brand-cyan/90 underline-offset-4 transition-colors hover:text-brand-cyan hover:underline"
                  >
                    <LuLink2 aria-hidden="true" className="mt-1.5 size-4 shrink-0" />
                    <span>{label}</span>
                    <LuArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 opacity-70" />
                  </a>
                ) : (
                  <span className="inline-flex items-start gap-2 text-[14.5px] leading-7 text-muted-foreground">
                    <LuLink2 aria-hidden="true" className="mt-1.5 size-4 shrink-0" />
                    <span>{label}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-5 text-[14px] leading-7 text-muted-foreground">
          {emptyMessage}
        </p>
      )}

      {note && <p className="mt-4 text-[13px] leading-7 text-muted-foreground/80">{note}</p>}
    </section>
  );
}

export function RelatedSection({
  entries,
  title,
  labels,
  locale,
}: {
  entries: ContentSummary[];
  title: string;
  labels: {
    sample: string;
    read: string;
    minutes: (count: number) => string;
    claimTier: string;
    publishedOn: string;
  };
  locale: string;
}) {
  if (entries.length === 0) return null;

  return (
    <section className="mt-16 border-t border-white/[0.08] pt-12">
      <Reveal>
        <SectionHeading eyebrow="" title={title} />
      </Reveal>
      <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry, index) => (
          <Reveal key={`${entry.kind}-${entry.slug}`} delay={index * 0.06} className="h-full">
            <ContentCard entry={entry} labels={labels} locale={asLocale(locale)} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
