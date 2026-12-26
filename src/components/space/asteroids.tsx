"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, viewHalfHeight, viewHalfWidth } from "./space-math";

/**
 * Instanced low-poly asteroids that drift toward the camera along the outer
 * left/right edges of the viewport.
 *
 * Each rock keeps a constant screen-space lane (`side * nx`, where nx > 1
 * means "outside the horizontal edge"), so no matter its depth it stays at the
 * margin and can never cross the hero copy column. They get bigger and slip
 * past the camera, then respawn far away with fresh random values.
 */

const COUNT_WIDE = 86;
const COUNT_LOW = 34;

const ROCK_COLORS = ["#8a8178", "#6e655d", "#9b9288", "#5d5852", "#7c746b", "#a39a8f"];

interface AsteroidSeed {
  side: 1 | -1;
  /** Horizontal lane: 1.0 = exactly at the screen edge, larger = further out. */
  nx: number;
  /** Vertical position as a fraction of the half viewport height at that depth. */
  y: number;
  z: number;
  speed: number;
  scale: number;
  stretchX: number;
  stretchY: number;
  stretchZ: number;
  rx: number;
  ry: number;
  rz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  driftY: number;
}

function makeSeed(rand: () => number, zStart: number, zSpan: number): AsteroidSeed {
  return {
    side: rand() < 0.5 ? -1 : 1,
    nx: 1.02 + rand() * 0.46,
    y: (rand() * 2 - 1) * 0.94,
    z: zStart - rand() * zSpan,
    speed: 2.2 + rand() * 3.9,
    scale: 0.12 + Math.pow(rand(), 2.1) * 0.36,
    stretchX: 0.78 + rand() * 0.5,
    stretchY: 0.7 + rand() * 0.55,
    stretchZ: 0.8 + rand() * 0.45,
    rx: rand() * Math.PI * 2,
    ry: rand() * Math.PI * 2,
    rz: rand() * Math.PI * 2,
    spinX: (rand() - 0.5) * 1.7,
    spinY: (rand() - 0.5) * 1.7,
    spinZ: (rand() - 0.5) * 1.3,
    driftY: (rand() - 0.5) * 0.1,
  };
}

export function Asteroids({ low }: { low: boolean }) {
  const count = low ? COUNT_LOW : COUNT_WIDE;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const aspectRef = useRef(aspect);
  aspectRef.current = aspect;

  const seeds = useMemo(() => {
    const rand = mulberry32(31415926);
    return Array.from({ length: count }, () => makeSeed(rand, -8, 58));
  }, [count]);

  const live = useRef({ rand: mulberry32(27182818), initialised: false });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  // Set per-instance colours once the mesh exists.
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const hex = ROCK_COLORS[Math.floor(live.current.rand() * ROCK_COLORS.length)];
      color.set(hex).multiplyScalar(0.82 + live.current.rand() * 0.28);
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, color]);

  const writeMatrix = (i: number, seed: AsteroidSeed) => {
    const halfW = viewHalfWidth(seed.z, aspectRef.current);
    const halfH = viewHalfHeight(seed.z);
    dummy.position.set(seed.side * seed.nx * halfW, seed.y * halfH, seed.z);
    dummy.rotation.set(seed.rx, seed.ry, seed.rz);
    dummy.scale.set(
      seed.scale * seed.stretchX,
      seed.scale * seed.stretchY,
      seed.scale * seed.stretchZ,
    );
    dummy.updateMatrix();
    meshRef.current?.setMatrixAt(i, dummy.matrix);
  };

  // Initial placement (also guards against a stale first frame).
  useEffect(() => {
    if (live.current.initialised || !meshRef.current) return;
    live.current.initialised = true;
    for (let i = 0; i < count; i++) writeMatrix(i, seeds[i]);
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const cameraZ = state.camera.position.z;
    const resetAt = cameraZ - 2.4;
    const rand = live.current.rand;

    for (let i = 0; i < count; i++) {
      const seed = seeds[i];
      seed.z += seed.speed * dt;
      seed.y += seed.driftY * dt;
      seed.rx += seed.spinX * dt;
      seed.ry += seed.spinY * dt;
      seed.rz += seed.spinZ * dt;

      if (seed.z > resetAt) {
        // Respawn far behind the camera's forward axis, at the outer margin.
        const fresh = makeSeed(rand, -52, 16);
        // Keep vertical lanes inside the viewport on respawn.
        fresh.y = (rand() * 2 - 1) * 0.94;
        Object.assign(seed, fresh);
      }

      writeMatrix(i, seed);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
      renderOrder={2}
    >
      <icosahedronGeometry args={[1, low ? 0 : 0]} />
      <meshStandardMaterial
        color="#ffffff"
        roughness={0.97}
        metalness={0.04}
        flatShading
      />
    </instancedMesh>
  );
}
