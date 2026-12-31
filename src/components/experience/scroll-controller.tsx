"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getFraming } from "@/components/space/solar-config";
import { computeHeroProgress, heroJourneyState } from "@/lib/scroll-progress";
import { scrollStore } from "./scroll-store";

const HERO_VARIABLES = [
  "--hero-progress",
  "--hero-blast",
  "--hero-swell",
  "--hero-dissolve",
  "--hero-shock",
  "--hero-ring",
  "--hero-rise",
  "--sun-x",
  "--sun-y",
] as const;

/**
 * Native scroll listener for the shared experience.
 *
 * - Passive listeners + rAF coalescing; updates at most once per frame.
 * - Reversible: scrolling back up recomputes the same progress value and the
 *   same blast/dissolve/rise phases (no accumulated animation state).
 * - Never prevents default, locks body scroll or changes scroll behaviour.
 * - Writes `--hero-progress` plus the derived blast variables on <html> for
 *   CSS-driven transitions, and mirrors progress into the external store for
 *   the WebGL scene. When a pinned `#hero-journey` wrapper is present, the
 *   Sun's screen position is also exposed as `--sun-x` / `--sun-y` so CSS
 *   light layers stay aligned with the 3D framing.
 * - Reduced-motion users get no journey transforms at all.
 */
export function ScrollController() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let cancelled = false;
    let journeyOn = false;
    let dissolved = false;
    let copyElement: HTMLElement | null = null;
    const lastValues = new Map<string, string>();

    const setVariable = (name: string, value: string) => {
      if (lastValues.get(name) === value) return;
      lastValues.set(name, value);
      root.style.setProperty(name, value);
    };

    const setJourney = (on: boolean) => {
      if (journeyOn === on) return;
      journeyOn = on;
      if (on) root.dataset.heroJourney = "on";
      else delete root.dataset.heroJourney;
    };

    const setDissolved = (next: boolean) => {
      if (dissolved === next) return;
      dissolved = next;
      if (next) root.dataset.heroDissolved = "true";
      else delete root.dataset.heroDissolved;
      if (!copyElement) {
        copyElement = document.querySelector<HTMLElement>("[data-hero-copy]");
      }
      copyElement?.toggleAttribute("inert", next);
    };

    const resetVariables = () => {
      setVariable("--hero-progress", "0");
      setVariable("--hero-blast", "0");
      setVariable("--hero-swell", "1");
      setVariable("--hero-dissolve", "0");
      setVariable("--hero-shock", "0");
      setVariable("--hero-ring", "0");
      setVariable("--hero-rise", "0");
    };

    const update = () => {
      frame = 0;

      const section = document.getElementById("hero-journey");
      const reduceMotion = reduceQuery.matches;
      const active = Boolean(section) && !reduceMotion;
      setJourney(active);

      const y = Math.max(window.scrollY, 0);

      if (!section) {
        scrollStore.set({ y, heroProgress: 0 });
        resetVariables();
        setDissolved(false);
        return;
      }

      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const heroProgress = computeHeroProgress({
        top: rect.top,
        height: rect.height,
        viewport,
      });

      scrollStore.set({ y, heroProgress });

      if (!active) {
        resetVariables();
        setDissolved(false);
        return;
      }

      const state = heroJourneyState(heroProgress);
      const framing = getFraming((window.innerWidth || 1) / viewport);

      setVariable("--sun-x", `${(50 + framing.sunNdcX * 50).toFixed(3)}%`);
      setVariable("--sun-y", `${(50 - framing.sunNdcY * 50).toFixed(3)}%`);
      setVariable("--hero-progress", heroProgress.toFixed(4));
      setVariable("--hero-blast", state.blast.toFixed(4));
      setVariable("--hero-swell", state.sunSwell.toFixed(4));
      setVariable("--hero-dissolve", state.dissolve.toFixed(4));
      setVariable("--hero-shock", state.shockwave.toFixed(4));
      setVariable(
        "--hero-ring",
        (4 * state.shockwave * (1 - state.shockwave)).toFixed(4),
      );
      setVariable("--hero-rise", state.nextRise.toFixed(4));

      // Once the copy has dissolved it must not keep invisible buttons in the
      // tab order; `inert` also hides it from assistive tech until rewound.
      setDissolved(state.dissolve > 0.7);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("load", schedule, { once: true });
    reduceQuery.addEventListener("change", schedule);
    document.fonts?.ready
      .then(() => {
        if (!cancelled) schedule();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      reduceQuery.removeEventListener("change", schedule);

      // Do not leave stale journey state when the section or route is gone.
      scrollStore.set({ y: Math.max(window.scrollY, 0), heroProgress: 0 });
      delete root.dataset.heroJourney;
      delete root.dataset.heroDissolved;
      document
        .querySelector<HTMLElement>("[data-hero-copy]")
        ?.removeAttribute("inert");
      for (const name of HERO_VARIABLES) root.style.removeProperty(name);
    };
  }, [pathname]);

  return null;
}
