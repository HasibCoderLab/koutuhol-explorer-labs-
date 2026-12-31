"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { QUALITY_SETTINGS, type QualityLevel } from "@/components/experience/quality";
import { createRockGeometry } from "./asteroids";
import { BELT } from "./solar-config";
import { mulberry32 } from "./space-math";

/**
 * Main asteroid belt between Mars and Jupiter: one instanced draw call with
 * irregular rocks of different sizes and slight vertical thickness, each on
 * its own prograde orbit with a Kepler-like period that increases outward.
 */

const TAU = Math.PI * 2;
const BELT_COLORS = ["#7d746a", "#94897d", "#6b635b", "#a39a8f", "#857b70"];

interface BeltRock {
  radius: number;
  angle: number;
  y: number;
  angularSpeed: number;
  baseR: number;
  stretch: THREE.Vector3;
  rot: THREE.Vector3;
  spin: THREE.Vector3;
}

export function AsteroidBelt({ quality }: { quality: QualityLevel }) {
  const settings = QUALITY_SETTINGS[quality];
  const count = settings.beltCount;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geometry = useMemo(() => createRockGeometry(settings.rockDetail), [settings.rockDetail]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const rocks = useMemo<BeltRock[]>(() => {
    const rand = mulberry32(884422);
    const span = BELT.outer - BELT.inner;

    return Array.from({ length: count }, () => {
      const t = Math.pow(rand(), 0.62);
      const radius = BELT.inner + t * span;
      const period = BELT.periodSecMin + t * (BELT.periodSecMax - BELT.periodSecMin);
      return {
        radius,
        angle: rand() * TAU,
        y: (rand() * 2 - 1) * BELT.thickness * (0.5 + rand() * 0.5),
        angularSpeed: TAU / period,
        baseR: BELT.rockMin + Math.pow(rand(), 1.8) * (BELT.rockMax - BELT.rockMin),
        stretch: new THREE.Vector3(
          0.7 + rand() * 0.65,
          0.68 + rand() * 0.62,
          0.72 + rand() * 0.6,
        ),
        rot: new THREE.Vector3(rand() * TAU, rand() * TAU, rand() * TAU),
        spin: new THREE.Vector3(
          (rand() - 0.5) * 0.9,
          (rand() - 0.5) * 0.9,
          (rand() - 0.5) * 0.7,
        ),
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rand = mulberry32(112233);
    for (let i = 0; i < count; i++) {
      color.set(BELT_COLORS[Math.floor(rand() * BELT_COLORS.length)]);
      color.multiplyScalar(0.78 + rand() * 0.3);
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, [count, color]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const rock = rocks[i];
      const a = rock.angle + rock.angularSpeed * t;
      dummy.position.set(rock.radius * Math.cos(a), rock.y, -rock.radius * Math.sin(a));
      dummy.rotation.set(
        rock.rot.x + rock.spin.x * t,
        rock.rot.y + rock.spin.y * t,
        rock.rot.z + rock.spin.z * t,
      );

      const s = rock.baseR;
      dummy.scale.set(rock.stretch.x * s, rock.stretch.y * s, rock.stretch.z * s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
      renderOrder={1}
    >
      <meshStandardMaterial color="#ffffff" roughness={0.98} metalness={0.02} flatShading />
    </instancedMesh>
  );
}
