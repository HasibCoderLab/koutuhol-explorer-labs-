"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { SpaceErrorBoundary } from "./space-error-boundary";

/**
 * Client-only 3D space background, code-split out of the initial JS bundle.
 *
 * Behaviour:
 * - Skipped entirely for `prefers-reduced-motion: reduce` or when WebGL is
 *   unavailable — the static CSS starfield in the root layout stays visible.
 * - Mounted from a short timer chain once the hero text has painted.
 * - Paused when the hero leaves the viewport or the tab is hidden.
 * - Lower detail on phones / low-core devices.
 * - Fades in after textures resolve; any failure silently keeps the CSS layer.
 */
const SpaceCanvas = dynamic(
  () => import("./space-canvas").then((mod) => mod.SpaceCanvas),
  { ssr: false, loading: () => null },
);

type Phase = "idle" | "mount" | "ready" | "static";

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

export function SpaceBackdrop() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [low, setLow] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  // Decide whether 3D is appropriate and schedule the client-only mount.
  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let kickoffTimer: number | undefined;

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
      if (reduceQuery.matches) {
        setPhase("static");
        return;
      }

      const cores = navigator.hardwareConcurrency ?? 8;
      setLow(window.matchMedia("(max-width: 767px)").matches || cores <= 4);

      // Let the hero text paint and settle before loading the scene chunk.
      kickoffTimer = window.setTimeout(mount, 320);
    };

    // Deferred so the check never runs synchronously inside the effect body.
    const firstTimer = window.setTimeout(decide, 260);

    const onReduceChange = (event: MediaQueryListEvent) => {
      if (event.matches) setPhase("static");
    };
    reduceQuery.addEventListener("change", onReduceChange);

    return () => {
      cancelled = true;
      window.clearTimeout(firstTimer);
      if (kickoffTimer !== undefined) window.clearTimeout(kickoffTimer);
      reduceQuery.removeEventListener("change", onReduceChange);
    };
  }, []);

  const mounted = phase === "mount" || phase === "ready";

  // Pause when the hero scrolls out of view.
  useEffect(() => {
    if (!mounted) return;
    const hero = document.getElementById("hero");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.02 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [mounted]);

  // Pause when the tab is hidden.
  useEffect(() => {
    if (!mounted) return;
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [mounted]);

  const onReady = useCallback(() => setPhase("ready"), []);
  const onContextLost = useCallback(() => setPhase("static"), []);

  if (!mounted) return null;

  const paused = !heroVisible || tabHidden;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-[1400ms] ease-out ${
        phase === "ready" ? "opacity-100" : "opacity-0"
      }`}
    >
      <SpaceErrorBoundary>
        <SpaceCanvas
          low={low}
          paused={paused}
          onReady={onReady}
          onContextLost={onContextLost}
        />
      </SpaceErrorBoundary>
    </div>
  );
}
