import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Reserved advertising slot.
 *
 * Ads are OFF by default: unless `NEXT_PUBLIC_ADS_ENABLED=true` is set at build
 * time AND real ad markup/children are provided, this renders nothing at all.
 * No placeholder boxes or fake advertisements are ever shown.
 */
export function AdSlot({
  slot,
  format = "inline",
  className,
  children,
}: {
  slot: string;
  format?: "leaderboard" | "rectangle" | "inline";
  className?: string;
  children?: ReactNode;
}) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true" || !children) {
    return null;
  }

  return (
    <aside
      aria-label={`Advertisement (${slot})`}
      data-ad-slot={slot}
      className={cn("relative w-full", className)}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-5xl items-center justify-center overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0B1024]/50",
          format === "leaderboard" && "min-h-[90px] max-w-[728px]",
          format === "rectangle" && "min-h-[250px] max-w-[300px]",
          format === "inline" && "min-h-[110px]",
        )}
      >
        {children}
      </div>
    </aside>
  );
}
