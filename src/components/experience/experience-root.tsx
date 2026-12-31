"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SpaceErrorBoundary } from "@/components/space/space-error-boundary";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { selectQuality, type QualityLevel } from "./quality";
import { ScrollController } from "./scroll-controller";
import { StaticSpaceFallback } from "./static-space-fallback";

const SharedCanvas = dynamic(
  () => import("./shared-canvas").then((mod) => mod.SharedCanvas),
  { ssr: false, loading: () => null },
);

type Phase = "idle" | "mount" | "ready" | "static";

function isHomePath(pathname: string | null): boolean {
  if (!pathname) return false;
  const segments = pathname.split("/").filter(Boolean);
  return (
    segments.length === 1 &&
    (routing.locales as readonly string[]).includes(segments[0])
  );
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Release the probe context right away to free a context slot.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function readQuality(): QualityLevel {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return selectQuality({
    viewportWidth: window.innerWidth,
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
  });
}

/**
 * Site-wide experience shell (one shared canvas + scroll controller).
 *
 * WebGL scenes are attached per route. For now only the home route registers
 * the hero scene; future worlds register through the same canvas instead of
 * creating extra WebGL contexts. The static fallback renders immediately and
 * stays for reduced-motion, no-WebGL, error and context-loss cases.
 */
export function ExperienceRoot() {
  const pathname = usePathname();
  const isHome = isHomePath(pathname);

  const [phase, setPhase] = useState<Phase>("idle");
  const [quality, setQuality] = useState<QualityLevel>("medium");
  const [heroVisible, setHeroVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  // Detect capabilities, pick quality and defer mounting the canvas until
  // after the hero text has painted.
  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let kickoffTimer: number | undefined;
    let resizeFrame = 0;

    const updateQuality = () => {
      if (!cancelled) setQuality(readQuality());
    };

    const mount = () => {
      if (cancelled) return;
      if (!detectWebGL()) {
        setPhase("static");
        return;
      }
      setPhase((current) => (current === "idle" ? "mount" : current));
    };

    const decide = () => {
      if (cancelled) return;
      updateQuality();
      if (reduceQuery.matches) {
        setPhase("static");
        return;
      }
      // Let the hero text paint and settle before loading the scene chunk.
      kickoffTimer = window.setTimeout(mount, 320);
    };

    const firstTimer = window.setTimeout(decide, 260);

    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        updateQuality();
      });
    };

    const onReduceChange = (event: MediaQueryListEvent) => {
      if (event.matches) setPhase("static");
    };

    window.addEventListener("resize", onResize, { passive: true });
    reduceQuery.addEventListener("change", onReduceChange);

    return () => {
      cancelled = true;
      if (firstTimer !== undefined) window.clearTimeout(firstTimer);
      if (kickoffTimer !== undefined) window.clearTimeout(kickoffTimer);
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
      reduceQuery.removeEventListener("change", onReduceChange);
    };
  }, []);

  // Returning to the home route remounts the scene; wait for SceneReady again
  // so the canvas fades in over the static composition instead of popping.
  useEffect(() => {
    if (!isHome) return;
    const timer = window.setTimeout(() => {
      setPhase((current) => (current === "ready" ? "mount" : current));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isHome]);

  const mounted = isHome && (phase === "mount" || phase === "ready");

  // Let CSS know which visual backend is active. The static fallback draws
  // its own CSS rays/shockwave during the blast, while the WebGL path leaves
  // those to the scene shaders so nothing is drawn twice.
  useEffect(() => {
    const root = document.documentElement;
    const value = !isHome
      ? "idle"
      : phase === "ready"
        ? "webgl"
        : phase === "static"
          ? "static"
          : "loading";
    root.dataset.experience = value;
    return () => {
      if (root.dataset.experience === value) delete root.dataset.experience;
    };
  }, [isHome, phase]);

  // Pause when the hero scrolls out of view.
  useEffect(() => {
    if (!mounted) return;
    let observer: IntersectionObserver | undefined;
    const timer = window.setTimeout(() => {
      const hero =
        document.getElementById("hero-journey") ?? document.getElementById("hero");
      if (!hero || typeof IntersectionObserver === "undefined") return;
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setHeroVisible(entry.isIntersecting);
        },
        { threshold: 0.02 },
      );
      observer.observe(hero);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [mounted]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const onReady = useCallback(() => setPhase("ready"), []);
  const onContextLost = useCallback(() => setPhase("static"), []);

  return (
    <>
      <ScrollController />

      {isHome && <StaticSpaceFallback visible={phase !== "ready"} />}

      {mounted && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-[1400ms] ease-out",
            phase === "ready" ? "opacity-100" : "opacity-0",
          )}
        >
          <SpaceErrorBoundary onError={onContextLost}>
            <SharedCanvas
              scene="home-hero"
              quality={quality}
              paused={!heroVisible || tabHidden}
              onReady={onReady}
              onContextLost={onContextLost}
            />
          </SpaceErrorBoundary>
        </div>
      )}
    </>
  );
}
