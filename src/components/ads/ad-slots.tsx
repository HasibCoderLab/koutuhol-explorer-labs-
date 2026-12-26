import type { ReactNode } from "react";
import { AdSlot } from "@/components/ads/ad-slot";

/**
 * Named, reserved advertising placements for future AdSense integration.
 *
 * Every wrapper is invisible in production: `AdSlot` returns `null` unless
 * `NEXT_PUBLIC_ADS_ENABLED=true` AND real ad children are supplied. No fake
 * ad boxes, labels or network scripts are rendered in the initial release.
 */
export function LeaderboardAdSlot({ children }: { children?: ReactNode }) {
  return (
    <AdSlot slot="leaderboard" format="leaderboard">
      {children}
    </AdSlot>
  );
}

export function ArticleInlineAdSlot({ children }: { children?: ReactNode }) {
  return (
    <AdSlot slot="article-inline" format="inline" className="relative my-10 bg-[#050711] py-2">
      {children}
    </AdSlot>
  );
}

export function ArticleSidebarAdSlot({ children }: { children?: ReactNode }) {
  return (
    <AdSlot slot="article-sidebar" format="rectangle">
      {children}
    </AdSlot>
  );
}

export function HomeInlineAdSlot({ children }: { children?: ReactNode }) {
  return (
    <AdSlot slot="home-inline" className="relative bg-[#050711] py-3">
      {children}
    </AdSlot>
  );
}
