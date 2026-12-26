import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Brand name line 1, e.g. "কৌতূহল" / "Koutuhol". */
  name: string;
  /** Small uppercase suffix, e.g. "Explorer Labs". */
  suffix: string;
  className?: string;
  markClassName?: string;
  /** Hide the wordmark text (keeps the mark only). */
  markOnly?: boolean;
}

/**
 * Header/footer brand lockup: the official question-mark emblem cropped from
 * the supplied logo, paired with crisp HTML wordmark text so the name stays
 * legible at every size and in both languages.
 */
export function BrandLogo({
  name,
  suffix,
  className,
  markClassName,
  markOnly = false,
}: BrandLogoProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative block h-10 w-[34px] shrink-0 overflow-hidden rounded-[11px] bg-brand-navy ring-1 ring-white/15 shadow-[0_0_22px_-6px_rgba(0,217,255,0.55)]",
          markClassName,
        )}
      >
        <Image
          src="/brand/logo-mark.png"
          alt=""
          fill
          sizes="40px"
          className="scale-[1.06] object-cover"
          priority
        />
      </span>
      {!markOnly && (
        <span className="flex min-w-0 flex-col justify-center gap-0.5 leading-none">
          <span className="font-heading truncate text-[17px] leading-none font-bold tracking-tight text-foreground">
            {name}
          </span>
          <span className="text-[9.5px] leading-none font-semibold tracking-[0.2em] text-brand-cyan uppercase">
            {suffix}
          </span>
        </span>
      )}
    </span>
  );
}
