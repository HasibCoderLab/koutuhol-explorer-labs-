import { RevealLine, TextReveal } from "@/components/motion/text-reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  /** Optional slot on the right (e.g. a CTA button) on large screens. */
  action?: React.ReactNode;
  /**
   * Marks eyebrow / title / description for the home page's scroll-linked
   * "rise out of the light" transition (only active while the hero journey is).
   */
  journeyRise?: boolean;
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  className,
  action,
  journeyRise = false,
  as = "h2",
}: SectionHeadingProps) {
  const HeadingTag = as;
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
        centered && "items-center text-center lg:flex-col lg:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "flex flex-col items-center")}>
        <p
          className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-brand-cyan uppercase sm:text-xs"
          data-hero-rise={journeyRise ? "eyebrow" : undefined}
        >
          <span
            aria-hidden="true"
            className="h-px w-6 bg-gradient-to-r from-transparent to-brand-cyan"
          />
          {journeyRise ? (
            eyebrow
          ) : (
            <RevealLine delay={0} y={10}>
              {eyebrow}
            </RevealLine>
          )}
          {centered && (
            <span
              aria-hidden="true"
              className="h-px w-6 bg-gradient-to-l from-transparent to-brand-cyan"
            />
          )}
        </p>
        <HeadingTag
          className="font-heading mt-4 text-[1.9rem] leading-[1.18] font-bold text-balance text-foreground sm:text-4xl lg:text-[2.7rem] lg:leading-[1.14]"
          data-hero-rise={journeyRise ? "title" : undefined}
        >
          {journeyRise ? (
            <>
              {title}
              {accent && (
                <>
                  {" "}
                  <span className="text-gradient-brand">{accent}</span>
                </>
              )}
            </>
          ) : (
            <>
              <TextReveal text={title} as="span" delay={0.04} stagger={0.038} y={22} />
              {accent && (
                <>
                  {" "}
                  <span className="text-gradient-brand">
                    <TextReveal text={accent} as="span" delay={0.12} stagger={0.038} y={22} />
                  </span>
                </>
              )}
            </>
          )}
        </HeadingTag>
        {description && (
          <p
            className="mt-4 max-w-xl text-[15px] leading-8 text-muted-foreground sm:text-base"
            data-hero-rise={journeyRise ? "description" : undefined}
          >
            {journeyRise ? (
              description
            ) : (
              <RevealLine delay={0.16} y={14} className="inline">
                {description}
              </RevealLine>
            )}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
