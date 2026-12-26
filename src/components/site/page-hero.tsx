import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Shared editorial header for secondary pages. Sits on the static CSS
 * starfield (the page content below switches to an opaque background).
 */
export function PageHero({ eyebrow, title, accent, description, children, className }: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden pt-32 pb-12 sm:pt-36 sm:pb-16", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-12%] size-[30rem] rounded-full bg-brand-purple/[0.14] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-[-10%] size-[24rem] rounded-full bg-brand-cyan/[0.1] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hero-rise max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.07] px-3.5 py-1.5 text-xs font-medium text-brand-cyan backdrop-blur sm:text-[13px]">
            <span aria-hidden="true" className="pulse-dot size-1.5 rounded-full bg-brand-cyan" />
            {eyebrow}
          </p>
          <h1 className="font-heading mt-5 text-[clamp(2.2rem,5.6vw,3.9rem)] leading-[1.15] font-bold text-balance text-foreground">
            {title}
            {accent && (
              <>
                {" "}
                <span className="text-gradient-brand">{accent}</span>
              </>
            )}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-[15.5px] leading-8 text-foreground/75 sm:text-[17px] sm:leading-9">
              {description}
            </p>
          )}
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </section>
  );
}
