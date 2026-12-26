import type { CSSProperties, ReactNode } from "react";
import type { PlanetArtVariant } from "@/content/categories";
import { cn } from "@/lib/utils";

export interface PlanetArtConfig {
  from: string;
  to: string;
  variant: PlanetArtVariant;
  ring?: boolean;
  moon?: boolean;
}

interface PlanetArtProps {
  art: PlanetArtConfig;
  className?: string;
  /** Optional badge rendered at the bottom-left (e.g. the category icon). */
  icon?: ReactNode;
}

const TEXTURE_LAYERS: Record<PlanetArtVariant, string> = {
  // Soft concentric swirls — mind / psychology / history-of-ideas feel.
  swirl:
    "radial-gradient(circle at 32% 30%, transparent 0 14%, rgba(255,255,255,0.2) 15% 19%, transparent 20% 30%, rgba(255,255,255,0.12) 31% 35%, transparent 36% 46%, rgba(5,7,17,0.16) 47% 54%, transparent 55% 66%, rgba(255,255,255,0.1) 67% 70%, transparent 71%)",
  // Horizontal gas bands for hypothetical & space worlds.
  bands:
    "repeating-linear-gradient(172deg, rgba(255,255,255,0.16) 0 5%, transparent 5% 11%, rgba(5,7,17,0.2) 11% 15%, transparent 15% 22%, rgba(255,255,255,0.08) 22% 26%, transparent 26% 33%)",
  // Ringed worlds (What If?): softer diagonal bands so the ring pops.
  ringed:
    "repeating-linear-gradient(160deg, rgba(255,255,255,0.18) 0 6%, transparent 6% 13%, rgba(5,7,17,0.2) 13% 18%, transparent 18% 27%)",
  // Scattered craters / "mysterious" spots.
  spots:
    "radial-gradient(circle at 62% 34%, rgba(255,255,255,0.24) 0 7%, transparent 8%), radial-gradient(circle at 38% 62%, rgba(5,7,17,0.28) 0 10%, transparent 11%), radial-gradient(circle at 70% 68%, rgba(255,255,255,0.15) 0 5%, transparent 6%), radial-gradient(circle at 30% 30%, rgba(5,7,17,0.22) 0 6%, transparent 7%), radial-gradient(circle at 52% 82%, rgba(255,255,255,0.12) 0 4%, transparent 5%)",
  // Deep ocean blues with soft continental highlights.
  ocean:
    "radial-gradient(ellipse at 68% 64%, rgba(255,255,255,0.24), transparent 42%), radial-gradient(ellipse at 26% 72%, rgba(5,7,17,0.3), transparent 38%), radial-gradient(ellipse at 44% 24%, rgba(255,255,255,0.18), transparent 26%)",
};

/**
 * CSS-only planet illustration tinted with the brand palette. Used in UI cards
 * so each category gets a distinctive, lightweight "world" without images.
 * (The real-textured, naturally coloured planets live in the 3D hero scene.)
 */
export function PlanetArt({ art, className, icon }: PlanetArtProps) {
  const glowStyle = {
    "--planet-glow": `${art.to}80`,
    background: `linear-gradient(135deg, ${art.from}, ${art.to})`,
  } as CSSProperties;

  return (
    <div aria-hidden="true" className={cn("relative aspect-square select-none", className)}>
      {/* Faint orbit rings */}
      <span className="absolute inset-[2%] rounded-full border border-white/[0.09]" />
      <span className="absolute inset-[11%] rounded-full border border-dashed border-white/[0.07]" />

      {/* Back half of the ring (peeks out behind the planet) */}
      {art.ring && (
        <span
          className="absolute top-1/2 left-1/2 h-[30%] w-[122%] -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] rounded-[50%] border-[0.42rem] opacity-40"
          style={{ borderColor: art.from }}
        />
      )}

      {/* Planet sphere */}
      <div
        className="absolute inset-[21%] overflow-hidden rounded-full shadow-[0_0_50px_-8px_var(--planet-glow),0_18px_36px_-16px_rgba(0,0,0,0.8)] ring-1 ring-white/20"
        style={glowStyle}
      >
        <span
          className="absolute inset-0 mix-blend-soft-light opacity-90"
          style={{ backgroundImage: TEXTURE_LAYERS[art.variant] }}
        />
        {/* Polar / atmospheric haze */}
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_24%,rgba(255,255,255,0.55),transparent_42%)]" />
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 78% 82%, rgba(5,7,17,0.55), transparent 55%)",
          }}
        />
        <span className="planet-shadow" />
      </div>

      {/* Front highlight of the ring */}
      {art.ring && (
        <span
          className="absolute top-1/2 left-1/2 h-[30%] w-[122%] -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] rounded-[50%] border-[0.42rem] opacity-80 [clip-path:polygon(0_50%,100%_50%,100%_100%,0_100%)]"
          style={{
            borderColor: art.to,
            filter: `drop-shadow(0 0 6px ${art.to}aa)`,
          }}
        />
      )}

      {art.moon && (
        <span className="absolute top-[8%] right-[12%] size-[10%] rounded-full bg-gradient-to-br from-white via-[#e2e8f0] to-[#94a3b8] shadow-[0_0_16px_rgba(255,255,255,0.45)] ring-1 ring-white/40" />
      )}

      {icon && (
        <span className="absolute bottom-[4%] left-[2%] flex size-10 items-center justify-center rounded-2xl bg-[#050711]/85 text-brand-cyan ring-1 ring-white/10 backdrop-blur sm:size-11">
          {icon}
        </span>
      )}
    </div>
  );
}
