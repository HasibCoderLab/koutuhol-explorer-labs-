"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, viewHalfHeight, viewHalfWidth } from "./space-math";

/**
 * Occasional background comets. One reusable object waits off-screen, streaks
 * across the upper sky with an additive tapered tail, then hides for a while.
 *
 * The tail is a cone whose shader fades from a bright head end to a long
 * transparent tip. The whole group is rotated from +X onto the travel
 * direction, and the tail lies behind the head along local -X.
 */

const TAIL_VERTEX = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TAIL_FRAGMENT = /* glsl */ `
  uniform vec3 u_head;
  uniform vec3 u_tail;
  uniform float u_opacity;
  varying vec2 v_uv;

  void main() {
    // v_uv.y = 1 at the cone apex (head), 0 at the wide tail end.
    float along = clamp(v_uv.y, 0.0, 1.0);
    float fade = pow(along, 2.1);
    vec3 color = mix(u_tail, u_head, smoothstep(0.15, 1.0, along));
    float alpha = fade * u_opacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

const X_AXIS = new THREE.Vector3(1, 0, 0);
const TAIL_LENGTH = 11;
const TAIL_RADIUS = 0.62;

interface CometState {
  active: boolean;
  wait: number;
  age: number;
  duration: number;
  speed: number;
  dir: THREE.Vector3;
}

export function Comets({ low }: { low: boolean }) {
  const rand = useMemo(() => mulberry32(90210), []);
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));

  const groupRef = useRef<THREE.Group>(null);
  const headMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const tailMatRef = useRef<THREE.ShaderMaterial>(null);

  const stateRef = useRef<CometState>({
    active: false,
    wait: 2.4 + rand() * 5,
    age: 0,
    duration: 2,
    speed: 32,
    dir: new THREE.Vector3(1, 0.1, 0),
  });

  const uniforms = useMemo(
    () => ({
      u_head: { value: new THREE.Color("#e8fbff") },
      u_tail: { value: new THREE.Color("#8a7dff") },
      u_opacity: { value: 0 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const s = stateRef.current;

    if (!s.active) {
      group.visible = false;
      s.wait -= dt;
      if (s.wait > 0) return;

      // Spawn in the upper sky, entering from a side edge at depth z.
      const z = -24 - rand() * 9;
      const hw = viewHalfWidth(z, aspect);
      const hh = viewHalfHeight(z);
      const dirSign = rand() < 0.5 ? 1 : -1;
      s.dir.set(dirSign, 0.1 + rand() * 0.14, 0.22).normalize();
      s.speed = 27 + rand() * 12;
      s.duration = ((hw * 2 + 18) / (s.speed * Math.abs(s.dir.x))) * 1.2;

      group.position.set(-dirSign * (hw + 8), hh * (0.52 + rand() * 0.3), z);
      group.quaternion.setFromUnitVectors(X_AXIS, s.dir);
      group.scale.setScalar(0.82 + rand() * 0.4);

      s.active = true;
      s.age = 0;
      group.visible = true;
    }

    s.age += dt;
    group.position.addScaledVector(s.dir, s.speed * dt);

    const progress = s.age / s.duration;
    // Fade in quickly, fade out smoothly at the end.
    const fadeIn = Math.min(1, progress / 0.12);
    const fadeOut = Math.min(1, Math.max(0, (1 - progress) / 0.34));
    const opacity = fadeIn * fadeOut;

    if (headMatRef.current) headMatRef.current.opacity = opacity;
    if (glowMatRef.current) glowMatRef.current.opacity = opacity * 0.42;
    uniforms.u_opacity.value = opacity * 0.85;

    if (progress >= 1) {
      s.active = false;
      s.wait = 7 + rand() * 10;
      group.visible = false;
    }
  });

  return (
    <group ref={groupRef} visible={false} renderOrder={4}>
      {/* Head */}
      <mesh>
        <sphereGeometry args={[0.2, low ? 10 : 16, low ? 8 : 12]} />
        <meshBasicMaterial
          ref={headMatRef}
          color="#f2fdff"
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Soft halo around the head */}
      <mesh>
        <sphereGeometry args={[0.62, low ? 10 : 16, low ? 8 : 12]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color="#7fe6ff"
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Tail: cone apex at the head, widening behind as it fades */}
      <mesh position={[-TAIL_LENGTH / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[TAIL_RADIUS, TAIL_LENGTH, low ? 10 : 18, 1, true]} />
        <shaderMaterial
          ref={tailMatRef}
          vertexShader={TAIL_VERTEX}
          fragmentShader={TAIL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
