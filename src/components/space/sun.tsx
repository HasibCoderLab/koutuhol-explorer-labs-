"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  QUALITY_SETTINGS,
  texturePath,
  type QualityLevel,
} from "@/components/experience/quality";
import { scrollStore } from "@/components/experience/scroll-store";
import { heroJourneyState } from "@/lib/scroll-progress";
import { SUN } from "./solar-config";
import { SunBlast } from "./sun-blast";

const CORONA_VERTEX = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORONA_FRAGMENT = /* glsl */ `
  uniform float u_time;
  uniform vec3 u_inner;
  uniform vec3 u_outer;
  uniform float u_core;
  uniform float u_opacity;
  uniform float u_blast;
  varying vec2 v_uv;

  void main() {
    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p);
    float beyond = max(r - u_core, 0.0);

    // Bright layer hugging the photosphere
    float halo = exp(-pow(beyond * 4.2, 1.25)) * 0.95;
    // Wide, fainter outer atmosphere (widens during the blast)
    float wide = exp(-pow(beyond * (1.7 - u_blast * 0.35), 2.0)) * (0.34 + u_blast * 0.22);
    // Slowly breathing coronal streamers
    float angle = atan(p.y, p.x);
    float rays = 0.5 + 0.5 * sin(angle * 13.0 + u_time * 0.16) * sin(angle * 5.0 - u_time * 0.11);
    rays = pow(rays, 3.2) * exp(-pow(beyond * 4.8, 1.35)) * (0.34 + u_blast * 0.3);

    float outside = smoothstep(u_core * 0.92, u_core * 1.03, r);
    float edgeFade = smoothstep(1.0, 0.86, r);
    float alpha = clamp(halo + wide + rays, 0.0, 1.0) * outside * edgeFade;

    float strength = clamp(halo * 0.9 + rays * 1.1, 0.0, 1.0);
    vec3 color = mix(u_outer, u_inner, strength);
    color = mix(color, vec3(1.0, 0.94, 0.8), u_blast * 0.6);
    gl_FragColor = vec4(
      color,
      clamp(alpha * (1.0 + u_blast * 0.2), 0.0, 1.0) * u_opacity
    );
  }
`;

interface SunProps {
  position: [number, number, number];
  radius: number;
  quality: QualityLevel;
}

/**
 * The Sun: a texture-mapped emissive sphere (natural warm colours), a soft
 * additive corona billboard computed in a shader, and slow rotation. The
 * corona is a 2×2 plane whose half-extent is scaled to `radius * CORONA_EXTENT`,
 * so the photosphere sits exactly at `u_core = 1 / CORONA_EXTENT` in the shader
 * (0.32 of the quad) and the glow hugs the disc before fading out toward the
 * quad's edge.
 */
export function Sun({ position, radius, quality }: SunProps) {
  const settings = QUALITY_SETTINGS[quality];
  const map = useTexture(texturePath(SUN.texture, quality));
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = settings.anisotropy;
    map.needsUpdate = true;
  }, [map, settings.anisotropy]);

  const sphereRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Group>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial>(null);

  const CORONA_EXTENT = 3.1;

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_inner: { value: new THREE.Color("#fff3d4") },
      u_outer: { value: new THREE.Color("#ff8c1f") },
      u_core: { value: 1 / CORONA_EXTENT },
      u_opacity: { value: 0.82 },
      u_blast: { value: 0 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { sunSwell, blast } = heroJourneyState(scrollStore.get().heroProgress);

    if (sphereRef.current) {
      sphereRef.current.rotation.y += dt * 0.03;
    }

    // The photosphere and its rim swell together with scroll progress.
    if (coreRef.current) {
      coreRef.current.scale.setScalar(sunSwell);
    }

    const corona = coronaRef.current;
    if (corona) {
      // Billboard the corona quad to always face the camera.
      corona.quaternion.copy(state.camera.quaternion);
      const breathe = 1 + Math.sin(t * 0.55) * 0.012;
      // Plane is 2×2 (half-extent 1), so half-extent = scale = radius × extent.
      // Swelling and the blast expand the glow far beyond the photosphere.
      const reach = 1 + (sunSwell - 1) * 1.5 + blast * 0.75;
      corona.scale.setScalar(radius * CORONA_EXTENT * breathe * reach);
    }

    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.u_time.value = t;
      coronaMatRef.current.uniforms.u_blast.value = blast;
      // Keep the transparent core of the glow locked to the photosphere as
      // the billboard expands, otherwise a dark gap opens around the Sun.
      const reach = 1 + (sunSwell - 1) * 1.5 + blast * 0.75;
      const breathe = 1 + Math.sin(t * 0.55) * 0.012;
      coronaMatRef.current.uniforms.u_core.value =
        sunSwell / (CORONA_EXTENT * breathe * reach);
    }
  });

  return (
    <group position={position}>
      <group ref={coreRef}>
        <mesh ref={sphereRef}>
          <sphereGeometry args={[radius, settings.sunSegments[0], settings.sunSegments[1]]} />
          <meshBasicMaterial map={map} color="#fff6e0" toneMapped={false} />
        </mesh>

        {/* Soft rim shell to give the disc a glowing edge */}
        <mesh scale={1.015}>
          <sphereGeometry
            args={[
              radius,
              settings.atmosphereSegments[0],
              settings.atmosphereSegments[1],
            ]}
          />
          <meshBasicMaterial
            color="#ffb85c"
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Drawn in the opaque pass before the planets (renderOrder -10) with
          additive blending, so the glow fills the sky behind them but never
          washes out planets that pass behind the Sun. */}
      <mesh ref={coronaRef} renderOrder={-10}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={coronaMatRef}
          vertexShader={CORONA_VERTEX}
          fragmentShader={CORONA_FRAGMENT}
          uniforms={uniforms}
          transparent={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <SunBlast radius={radius} />
    </group>
  );
}
