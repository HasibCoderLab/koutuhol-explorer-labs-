"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  QUALITY_SETTINGS,
  type QualityLevel,
} from "@/components/experience/quality";
import { scrollStore } from "@/components/experience/scroll-store";
import {
  buildHeroTextParticles,
  type HeroParticleBuffers,
  type TextLineRect,
} from "@/lib/hero-particles";
import { heroJourneyState } from "@/lib/scroll-progress";
import { getFraming } from "./solar-config";
import { mulberry32 } from "./space-math";

const PARTICLE_VERTEX = /* glsl */ `
  attribute vec2 a_dir;
  attribute float a_delay;
  attribute float a_seed;
  attribute float a_size;
  attribute vec3 a_color;
  uniform float u_dissolve;
  uniform float u_time;
  uniform float u_pixelRatio;
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    // Particles closer to the Sun leave first; every particle finishes by
    // u_dissolve = 1, and the whole motion rewinds when scrolling back up.
    float local = clamp((u_dissolve - a_delay * 0.42) / 0.58, 0.0, 1.0);
    float ease = local * local * (3.0 - 2.0 * local);
    float travel = pow(ease, 1.2);

    float swirl = sin(a_seed * 41.0 + travel * 5.2 + u_time * 0.6) * 0.035 * travel;
    vec2 pos = position.xy + a_dir * travel + vec2(-a_dir.y, a_dir.x) * swirl;
    gl_Position = vec4(pos, 0.0, 1.0);

    float appear = smoothstep(0.0, 0.07, local);
    float fade = 1.0 - smoothstep(0.55, 1.0, local);
    float twinkle = 0.78 + 0.22 * sin(u_time * (1.1 + a_seed * 1.4) + a_seed * 37.0);
    v_alpha = appear * fade * twinkle;
    v_color = a_color;

    float size = a_size * u_pixelRatio * (1.0 + (1.0 - local) * 0.25);
    gl_PointSize = clamp(size, 1.0, 16.0 * u_pixelRatio);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = pow(core, 2.2);
    if (glow < 0.004) discard;
    gl_FragColor = vec4(v_color * (0.75 + 0.6 * glow), glow * v_alpha);
  }
`;

/** Collect the line boxes of the real HTML hero text marked for dissolving. */
function collectHeroTextRects(): TextLineRect[] {
  const elements = Array.from(
    document.querySelectorAll<HTMLElement>("[data-hero-particles]"),
  );
  const rects: TextLineRect[] = [];
  const range = document.createRange();

  for (const element of elements) {
    if (element.getClientRects().length === 0) continue;
    range.selectNodeContents(element);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width >= 6 && rect.height >= 6) {
        rects.push({
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
      }
    }
  }

  return rects;
}

/**
 * Screen-space light particles that carry the hero copy away during the scroll
 * blast. They live inside the single shared WebGL canvas (no extra canvas),
 * are sampled from the real DOM text line boxes, and are drawn after the scene
 * with depth testing off so they read as an overlay. Paused with the rest of
 * the scene when the hero is off-screen.
 */
export function HeroTextParticles({ quality }: { quality: QualityLevel }) {
  const settings = QUALITY_SETTINGS[quality];
  const count = settings.textParticleCount;
  const size = useThree((state) => state.size);
  const viewport = useThree((state) => state.viewport);
  const pixelRatio = Math.min(viewport.dpr, 2);

  const [buffers, setBuffers] = useState<HeroParticleBuffers | null>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const rebuild = () => {
      if (cancelled) return;
      const width = size.width || window.innerWidth;
      const height = size.height || window.innerHeight;
      if (width <= 0 || height <= 0) return;

      const rects = collectHeroTextRects();
      const framing = getFraming(width / Math.max(height, 1));
      const next = buildHeroTextParticles({
        rects,
        viewport: { width, height },
        sunNdc: { x: framing.sunNdcX, y: framing.sunNdcY },
        count,
        rand: mulberry32(20270104),
      });
      setBuffers(next);
    };

    rebuild();
    // Re-sample after the entry animations and after web fonts settle, since
    // both can shift the line boxes slightly.
    timers.push(window.setTimeout(rebuild, 400));
    timers.push(window.setTimeout(rebuild, 1150));
    document.fonts?.ready
      .then(() => {
        if (!cancelled) rebuild();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [count, size.width, size.height]);

  const uniforms = useMemo(
    () => ({
      u_dissolve: { value: 0 },
      u_time: { value: 0 },
      u_pixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame((state) => {
    const material = materialRef.current;
    const { dissolve } = heroJourneyState(scrollStore.get().heroProgress);
    if (material) {
      material.uniforms.u_dissolve.value = dissolve;
      material.uniforms.u_time.value = state.clock.elapsedTime;
      material.uniforms.u_pixelRatio.value = pixelRatio;
    }
    if (pointsRef.current) {
      pointsRef.current.visible = dissolve > 0.001 && Boolean(buffers?.count);
    }
  });

  if (!buffers || buffers.count === 0) return null;

  return (
    <points ref={pointsRef} frustumCulled={false} renderOrder={1000}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[buffers.positions, 3]} />
        <bufferAttribute attach="attributes-a_dir" args={[buffers.directions, 2]} />
        <bufferAttribute attach="attributes-a_delay" args={[buffers.delays, 1]} />
        <bufferAttribute attach="attributes-a_seed" args={[buffers.seeds, 1]} />
        <bufferAttribute attach="attributes-a_size" args={[buffers.sizes, 1]} />
        <bufferAttribute attach="attributes-a_color" args={[buffers.colors, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={PARTICLE_VERTEX}
        fragmentShader={PARTICLE_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
