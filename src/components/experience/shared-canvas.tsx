"use client";

import { Suspense, lazy, useEffect, type ComponentType } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FOV_DEG } from "@/components/space/solar-config";
import { AdaptiveDpr } from "./adaptive-dpr";
import type { SceneId, SceneProps } from "./scene-types";
import { QUALITY_SETTINGS, type QualityLevel } from "./quality";

/** Each scene is a separate lazy chunk; only the active scene is downloaded. */
const SCENES: Record<SceneId, ComponentType<SceneProps>> = {
  "home-hero": lazy(() => import("@/components/space/home-hero-scene")),
};

/** If the browser drops the WebGL context, fall back to the static version. */
function ContextWatcher({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      console.error("[experience] WebGL context lost; keeping static fallback");
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost, false);
    return () => canvas.removeEventListener("webglcontextlost", handleLost, false);
  }, [gl, onLost]);

  return null;
}

interface SharedCanvasProps {
  scene: SceneId;
  quality: QualityLevel;
  /** Stops the render loop when the active section is off-screen or tab hidden. */
  paused: boolean;
  onReady: () => void;
  onContextLost: () => void;
}

/**
 * The site's single shared R3F canvas.
 *
 * Mounted once at the locale layout (never per section). It only exists while
 * a scene is active and WebGL + motion are allowed; when no scene is active
 * the Canvas unmounts so inner pages stay free of three.js runtime cost.
 */
export function SharedCanvas({
  scene,
  quality,
  paused,
  onReady,
  onContextLost,
}: SharedCanvasProps) {
  const settings = QUALITY_SETTINGS[quality];
  const ActiveScene = SCENES[scene];

  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      dpr={settings.dpr}
      camera={{ position: [0, 6.84, 18.79], fov: FOV_DEG, near: 0.1, far: 400 }}
      gl={{
        antialias: settings.antialias,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.setClearColor(0x050711, 0);
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <ContextWatcher onLost={onContextLost} />
      <AdaptiveDpr key={quality} min={settings.dpr[0]} max={settings.dpr[1]} />
      <Suspense fallback={null}>
        <ActiveScene quality={quality} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
