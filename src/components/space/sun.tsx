"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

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
  varying vec2 v_uv;

  void main() {
    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p);
    float beyond = max(r - u_core, 0.0);

    // Bright layer hugging the photosphere
    float halo = exp(-pow(beyond * 4.2, 1.25)) * 0.95;
    // Wide, fainter outer atmosphere
    float wide = exp(-pow(beyond * 1.7, 2.0)) * 0.34;
    // Slowly breathing coronal streamers
    float angle = atan(p.y, p.x);
    float rays = 0.5 + 0.5 * sin(angle * 13.0 + u_time * 0.16) * sin(angle * 5.0 - u_time * 0.11);
    rays = pow(rays, 3.2) * exp(-pow(beyond * 4.8, 1.35)) * 0.34;

    float outside = smoothstep(u_core * 0.92, u_core * 1.03, r);
    float edgeFade = smoothstep(1.0, 0.86, r);
    float alpha = clamp(halo + wide + rays, 0.0, 1.0) * outside * edgeFade;

    float strength = clamp(halo * 0.9 + rays * 1.1, 0.0, 1.0);
    vec3 color = mix(u_outer, u_inner, strength);
    gl_FragColor = vec4(color, alpha * u_opacity);
  }
`;

interface SunProps {
  position: [number, number, number];
  radius: number;
  low: boolean;
}

/**
 * The Sun: a texture-mapped emissive sphere (natural warm colours), a soft
 * additive corona billboard computed in a shader, and slow rotation. The
 * corona is a 2×2 plane whose half-extent is scaled to `radius * CORONA_EXTENT`,
 * so the photosphere sits exactly at `u_core = 1 / CORONA_EXTENT` in the shader
 * (0.32 of the quad) and the glow hugs the disc before fading out toward the
 * quad's edge.
 */
export function Sun({ position, radius, low }: SunProps) {
  const map = useTexture("/textures/2k_sun.jpg");
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = low ? 2 : 4;
    map.needsUpdate = true;
  }, [map, low]);

  const sphereRef = useRef<THREE.Mesh>(null);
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
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (sphereRef.current) {
      sphereRef.current.rotation.y += dt * 0.03;
    }

    const corona = coronaRef.current;
    if (corona) {
      // Billboard the corona quad to always face the camera.
      corona.quaternion.copy(state.camera.quaternion);
      const breathe = 1 + Math.sin(t * 0.55) * 0.012;
      // Plane is 2×2 (half-extent 1), so half-extent = scale = radius × extent.
      corona.scale.setScalar(radius * CORONA_EXTENT * breathe);
    }

    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.u_time.value = t;
    }
  });

  return (
    <group position={position}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[radius, low ? 32 : 64, low ? 24 : 48]} />
        <meshBasicMaterial map={map} color="#fff6e0" toneMapped={false} />
      </mesh>

      {/* Soft rim shell to give the disc a glowing edge */}
      <mesh scale={1.015}>
        <sphereGeometry args={[radius, 40, 28]} />
        <meshBasicMaterial
          color="#ffb85c"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={coronaRef} renderOrder={3}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={coronaMatRef}
          vertexShader={CORONA_VERTEX}
          fragmentShader={CORONA_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
