"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/components/experience/scroll-store";
import { heroJourneyState } from "@/lib/scroll-progress";

/**
 * Billboard half-extent as a multiple of the Sun's visual radius. 6.4 lets a
 * shockwave starting at the photosphere expand across the whole viewport
 * (including the farthest corner) before the shockwave phase ends.
 */
const BLAST_EXTENT = 6.4;

const BLAST_VERTEX = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BLAST_FRAGMENT = /* glsl */ `
  uniform float u_time;
  uniform float u_blast;
  uniform float u_shock;
  uniform float u_core;
  uniform vec3 u_inner;
  uniform vec3 u_mid;
  uniform vec3 u_outer;
  varying vec2 v_uv;

  float rayField(float a, float t) {
    float broad = sin(a * 6.0 + t * 0.11 + 0.6) * sin(a * 11.0 - t * 0.08 + 2.1);
    broad = pow(max(broad * 0.5 + 0.5, 0.0), 2.6);
    float fine = sin(a * 19.0 + t * 0.07 + 1.3) * sin(a * 31.0 - t * 0.05 + 0.4);
    fine = pow(max(fine * 0.5 + 0.5, 0.0), 4.0);
    float streak = sin(a * 47.0 + t * 0.03 + 2.7);
    streak = pow(max(streak * 0.5 + 0.5, 0.0), 9.0);
    return broad * 0.62 + fine * 0.5 + streak * 0.35;
  }

  void main() {
    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);
    // Photosphere radius relative to this billboard (tracks the swelling Sun).
    float core = u_core;
    float beyond = max(r - core, 0.0);

    // Blast rays: bright near the photosphere and fading outward.
    float rays = rayField(angle, u_time);
    float rayFalloff =
      smoothstep(core * 0.82, core * 1.45, r) * exp(-pow(beyond * 2.9, 1.3));
    float rayAlpha = rays * rayFalloff * u_blast * 1.75;

    // Hot inner burst hugging the swollen Sun.
    float burst = exp(-pow(beyond * 4.2, 1.15)) * u_blast * 0.9;

    // One expanding shockwave plus a faint trailing ripple. The ring starts
    // at the photosphere and reaches the far corner by u_shock = 0.94.
    float shockRadius = mix(core * 1.08, 0.94, u_shock);
    float shockWidth = mix(0.045, 0.016, u_shock);
    float ring = exp(-pow((r - shockRadius) / shockWidth, 2.0));
    float trailRadius = mix(core * 0.88, 0.78, u_shock);
    float trail =
      exp(-pow((r - trailRadius) / (shockWidth * 2.4), 2.0)) * 0.32;
    float shockBell = 4.0 * u_shock * (1.0 - u_shock);
    float shockAlpha = (ring + trail) * shockBell * 1.3;

    float edgeFade = 1.0 - smoothstep(0.9, 1.0, r);
    float energy = clamp(rayAlpha + burst + shockAlpha, 0.0, 1.0) * edgeFade;

    float rayMix = clamp(rays * 1.35 + (1.0 - r) * 0.35, 0.0, 1.0);
    vec3 rayColor = mix(u_mid, u_inner, rayMix);
    vec3 shockColor = mix(
      u_outer,
      u_inner,
      clamp(1.0 - abs(r - shockRadius) * 2.6, 0.0, 1.0)
    );
    float rayWeight = rayAlpha + burst;
    vec3 color =
      (rayColor * rayWeight + shockColor * shockAlpha) /
      max(rayWeight + shockAlpha, 0.0001);

    gl_FragColor = vec4(color, energy);
  }
`;

/**
 * Scroll-linked solar blast: one billboard around the Sun draws expanding
 * rays, a hot burst and a single shockwave ring. Drawn in the opaque pass
 * (renderOrder -9) just after the corona so planets stay in front of the glow.
 * Everything is a pure function of scroll progress, so scrolling up rewinds it.
 */
export function SunBlast({ radius }: { radius: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_blast: { value: 0 },
      u_shock: { value: 0 },
      u_core: { value: 1 / BLAST_EXTENT },
      u_inner: { value: new THREE.Color("#fff6dc") },
      u_mid: { value: new THREE.Color("#ffb04a") },
      u_outer: { value: new THREE.Color("#ff6b2c") },
    }),
    [],
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    const material = materialRef.current;
    const { blast, shockwave, sunSwell } = heroJourneyState(
      scrollStore.get().heroProgress,
    );

    const growth = 1 + (sunSwell - 1) * 0.25 + blast * 0.12;

    if (mesh) {
      mesh.quaternion.copy(state.camera.quaternion);
      mesh.scale.setScalar(radius * BLAST_EXTENT * growth);
    }

    if (material) {
      material.uniforms.u_time.value = state.clock.elapsedTime;
      material.uniforms.u_blast.value = blast;
      material.uniforms.u_shock.value = shockwave;
      // The photosphere's radius relative to the billboard half-extent.
      material.uniforms.u_core.value = sunSwell / (BLAST_EXTENT * growth);
    }
  });

  return (
    <mesh ref={meshRef} renderOrder={-9} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={BLAST_VERTEX}
        fragmentShader={BLAST_FRAGMENT}
        uniforms={uniforms}
        transparent={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
