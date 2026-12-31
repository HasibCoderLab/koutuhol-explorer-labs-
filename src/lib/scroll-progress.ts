/**
 * Pure scroll math shared by the scroll controller, the hero scene and unit
 * tests. The controller never locks or hijacks scrolling; it only reads the
 * native scroll position and derives reversible 0..1 progress values.
 */

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge1 <= edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export interface HeroRange {
  top: number;
  height: number;
  viewport: number;
}

/**
 * Progress through a hero/journey section, measured from the section's top
 * reaching the viewport top to its bottom leaving the viewport bottom.
 * A section shorter than the viewport snaps to 0 at the top and 1 once the
 * first pixel is scrolled past, so it never divides by zero.
 */
export function computeHeroProgress({ top, height, viewport }: HeroRange): number {
  const travel = Math.max(height - viewport, 1);
  return clamp01(-top / travel);
}

export interface ScrollSnapshot {
  y: number;
  heroProgress: number;
}

/**
 * Timeline of the scroll-linked hero blast (all values are pure functions of
 * progress, so scrolling back up replays the same frames in reverse).
 *
 *  0.05 → 0.48  Sun swells to its largest size
 *  0.24 → 0.86  one single blast pulse (peak at ~0.50, then fades — never repeats)
 *  0.32 → 0.64  hero copy dissolves while canvas particles carry it away
 *  0.34 → 0.92  one shockwave ring expands outward
 *  0.58 → 0.90  the next section's heading rises out of the light
 *  0.72 → 1.00  Sun settles slightly smaller but stays visibly swollen
 */
export const HERO_JOURNEY = {
  swell: { start: 0.05, peak: 0.48, settleStart: 0.72, settleEnd: 1, max: 1.34, settled: 1.12 },
  blast: { riseStart: 0.24, peak: 0.5, fallStart: 0.52, end: 0.86 },
  dissolve: { start: 0.32, end: 0.64 },
  shockwave: { start: 0.34, end: 0.92 },
  nextRise: { start: 0.58, end: 0.9 },
} as const;

export interface HeroJourneyState {
  progress: number;
  /** Sun scale multiplier (1 at rest, up to HERO_JOURNEY.swell.max). */
  sunSwell: number;
  /** Single blast pulse, 0..1. */
  blast: number;
  /** Hero copy dissolve, 0..1. */
  dissolve: number;
  /** Shockwave travel, 0..1 (ring opacity is a bell derived from this). */
  shockwave: number;
  /** Next-section heading rise, 0..1. */
  nextRise: number;
}

export function heroJourneyState(progress: number): HeroJourneyState {
  const p = clamp01(progress);
  const swell = HERO_JOURNEY.swell;
  const blast = HERO_JOURNEY.blast;
  const dissolve = HERO_JOURNEY.dissolve;
  const shock = HERO_JOURNEY.shockwave;
  const rise = HERO_JOURNEY.nextRise;

  const swellIn = smoothstep(swell.start, swell.peak, p);
  const swellOut = smoothstep(swell.settleStart, swell.settleEnd, p);
  const sunSwell =
    1 + (swell.max - 1) * swellIn - (swell.max - swell.settled) * swellOut;

  const pulse =
    smoothstep(blast.riseStart, blast.peak, p) *
    (1 - smoothstep(blast.fallStart, blast.end, p));

  return {
    progress: p,
    sunSwell,
    blast: clamp01(pulse),
    dissolve: smoothstep(dissolve.start, dissolve.end, p),
    shockwave: smoothstep(shock.start, shock.end, p),
    nextRise: smoothstep(rise.start, rise.end, p),
  };
}
