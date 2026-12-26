"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AsteroidBelt } from "./asteroid-belt";
import { Asteroids } from "./asteroids";
import { CameraRig } from "./camera-rig";
import { CosmicParticles } from "./cosmic-particles";
import { SolarSystem } from "./solar-system";
import { FOV_DEG } from "./solar-config";

/** Fires once the Suspense boundary (textures included) has resolved. */
function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

/** If the browser drops the WebGL context, fall back to the CSS starscape. */
function ContextWatcher({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      console.error("[space] WebGL context lost; keeping static starfield");
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost, false);
    return () => canvas.removeEventListener("webglcontextlost", handleLost, false);
  }, [gl, onLost]);
  return null;
}

interface SpaceCanvasProps {
  /** Lower geometry, particle counts and pixel ratio for phones / low-power GPUs. */
  low: boolean;
  /** Stops the render loop when the hero is off-screen or the tab is hidden. */
  paused: boolean;
  onReady: () => void;
  onContextLost: () => void;
}

export function SpaceCanvas({ low, paused, onReady, onContextLost }: SpaceCanvasProps) {
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 6.84, 18.79], fov: FOV_DEG, near: 0.1, far: 400 }}
      gl={{
        antialias: !low,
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
      <CameraRig />
      <ContextWatcher onLost={onContextLost} />
      <Suspense fallback={null}>
        <SolarSystem low={low} />
        <AsteroidBelt low={low} />
        <Asteroids low={low} />
        <CosmicParticles low={low} />
        <SceneReady onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
