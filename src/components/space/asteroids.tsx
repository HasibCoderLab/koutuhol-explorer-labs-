"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { earthWorld } from "./earth-tracker";
import { EARTH_SPEC, NEAR_EARTH } from "./solar-config";
import { mulberry32 } from "./space-math";

/**
 * Near-Earth asteroids: instanced irregular rocks that travel with Earth and
 * pass close beside it. Motion is expressed in Earth-local coordinates (in
 * Earth radii), so the whole field follows Earth along its orbit. Every rock
 * keeps a lateral impact parameter larger than Earth's radius plus the rock's
 * own size, so it can never hit Earth.
 */

const ROCK_COLORS = ["#8a8178", "#6e655d", "#9b9288", "#5d5852", "#7c746b", "#a39a8f"];

interface Rock {
  dir: THREE.Vector3;
  lateral: THREE.Vector3;
  /** Distance along `dir` in Earth radii. */
  s: number;
  speed: number;
  /** Base radius in Earth radii. */
  baseR: number;
  stretch: THREE.Vector3;
  rot: THREE.Vector3;
  spin: THREE.Vector3;
}

function makeRock(rand: () => number, initial: boolean): Rock {
  const angle = rand() * Math.PI * 2;
  const dir = new THREE.Vector3(
    Math.cos(angle),
    Math.sin(angle) * 0.85,
    (rand() - 0.5) * 0.75,
  ).normalize();

  const helper = new THREE.Vector3(rand() - 0.5, rand() - 0.5, 0.35).cross(dir);
  if (helper.lengthSq() < 1e-6) helper.set(0, 1, 0);
  helper.normalize();

  const baseR = NEAR_EARTH.rockMin + Math.pow(rand(), 1.4) * (NEAR_EARTH.rockMax - NEAR_EARTH.rockMin);
  const stretch = new THREE.Vector3(
    0.76 + rand() * 0.56,
    0.72 + rand() * 0.58,
    0.78 + rand() * 0.52,
  );
  const rockMaxR = baseR * Math.max(stretch.x, stretch.y, stretch.z);

  // Closest approach to Earth centre: Earth radius + rock radius + clear gap.
  const impact = 1.05 + rockMaxR + 0.35 + rand() * 1.3;
  const lateral = helper.multiplyScalar(impact);

  return {
    dir,
    lateral,
    s: initial ? (rand() * 2 - 1) * NEAR_EARTH.passHalf : -NEAR_EARTH.passHalf,
    speed: NEAR_EARTH.speedMin + rand() * (NEAR_EARTH.speedMax - NEAR_EARTH.speedMin),
    baseR,
    stretch,
    rot: new THREE.Vector3(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2),
    spin: new THREE.Vector3(
      (rand() - 0.5) * 3.0,
      (rand() - 0.5) * 3.0,
      (rand() - 0.5) * 2.4,
    ),
  };
}

export function createRockGeometry(detail: number) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  const hash = (x: number, y: number, z: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const h = hash(Math.round(v.x * 1000), Math.round(v.y * 1000), Math.round(v.z * 1000));
    const h2 = hash(Math.round(v.y * 1000), Math.round(v.z * 1000), Math.round(v.x * 1000));
    const lump = 0.7 + h * 0.44 + (h2 - 0.5) * 0.24;
    v.normalize().multiplyScalar(lump);
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function Asteroids({ low }: { low: boolean }) {
  const count = low ? NEAR_EARTH.countLow : NEAR_EARTH.countWide;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geometry = useMemo(() => createRockGeometry(low ? 0 : 1), [low]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const rocks = useMemo(() => {
    const rand = mulberry32(31415926);
    return Array.from({ length: count }, () => makeRock(rand, true));
  }, [count]);

  const liveRand = useRef(mulberry32(27182818));
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratch = useMemo(() => new THREE.Vector3(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const hex = ROCK_COLORS[Math.floor(liveRand.current() * ROCK_COLORS.length)];
      color.set(hex).multiplyScalar(0.82 + liveRand.current() * 0.28);
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, [count, color]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (!earthWorld.ready) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const dt = Math.min(delta, 0.05);
    const R = earthWorld.radius || EARTH_SPEC.bodyRadius;
    const origin = earthWorld.position;
    const rand = liveRand.current;

    for (let i = 0; i < count; i++) {
      const rock = rocks[i];

      rock.s += rock.speed * dt;
      rock.rot.x += rock.spin.x * dt;
      rock.rot.y += rock.spin.y * dt;
      rock.rot.z += rock.spin.z * dt;

      if (rock.s > NEAR_EARTH.passHalf) {
        const fresh = makeRock(rand, false);
        fresh.s = -NEAR_EARTH.passHalf;
        Object.assign(rock, fresh);
      }

      scratch
        .copy(rock.dir)
        .multiplyScalar(rock.s)
        .add(rock.lateral)
        .multiplyScalar(R)
        .add(origin);

      dummy.position.copy(scratch);
      const scale = rock.baseR * R;
      dummy.rotation.set(rock.rot.x, rock.rot.y, rock.rot.z);
      dummy.scale.set(rock.stretch.x * scale, rock.stretch.y * scale, rock.stretch.z * scale);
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
      renderOrder={2}
    >
      <meshStandardMaterial color="#ffffff" roughness={0.97} metalness={0.04} flatShading />
    </instancedMesh>
  );
}
