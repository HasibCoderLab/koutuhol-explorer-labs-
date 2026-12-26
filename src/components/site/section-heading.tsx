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
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  className,
  action,
}: SectionHeadingProps) {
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
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-brand-cyan uppercase sm:text-xs">
          <span
            aria-hidden="true"
            className="h-px w-6 bg-gradient-to-r from-transparent to-brand-cyan"
          />
          {eyebrow}
          {centered && (
            <span
              aria-hidden="true"
              className="h-px w-6 bg-gradient-to-l from-transparent to-brand-cyan"
            />
          )}
        </p>
        <h2 className="font-heading mt-4 text-[1.9rem] leading-[1.18] font-bold text-balance text-foreground sm:text-4xl lg:text-[2.7rem] lg:leading-[1.14]">
          {title}
          {accent && (
            <>
              {" "}
              <span className="text-gradient-brand">{accent}</span>
            </>
          )}
        </h2>
        {description && (
          <p className="mt-4 max-w-xl text-[15px] leading-8 text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
