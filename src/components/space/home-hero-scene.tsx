"use client";

import { useEffect } from "react";
import type { SceneProps } from "@/components/experience/scene-types";
import { AsteroidBelt } from "./asteroid-belt";
import { Asteroids } from "./asteroids";
import { CameraRig } from "./camera-rig";
import { CosmicParticles } from "./cosmic-particles";
import { HeroTextParticles } from "./hero-text-particles";
import { SolarSystem } from "./solar-system";

/**
 * Home hero scene, lazy-loaded into the shared canvas.
 * Fires `onReady` only after the scene tree (including textures) has resolved,
 * so the canvas can crossfade in over the static fallback.
 */
export default function HomeHeroScene({ quality, onReady }: SceneProps) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <>
      <CameraRig />
      <SolarSystem quality={quality} />
      <AsteroidBelt quality={quality} />
      <Asteroids quality={quality} />
      <CosmicParticles quality={quality} />
      <HeroTextParticles quality={quality} />
    </>
  );
}
