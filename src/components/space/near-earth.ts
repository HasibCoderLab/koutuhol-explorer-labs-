import * as THREE from "three";
import { NEAR_EARTH } from "./solar-config";

/**
 * Near-Earth asteroid orbit model, shared by the renderer and tests.
 *
 * Motion is expressed in Earth-local coordinates in units of Earth radii:
 * - `dir` is a unit vector along the rock's straight pass;
 * - `s` is the signed distance along `dir`;
 * - `lateral` is perpendicular to `dir` and holds the rock's closest-approach
 *   offset, so the minimum centre distance is |lateral|.
 *
 * `lateral` is always longer than 1 (Earth's radius) plus the rock's own
 * radius, so a rock can pass close beside Earth but never collide with it.
 */
export interface Rock {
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

/**
 * Largest radial multiplier produced by `createRockGeometry` (0.7 + 0.44 +
 * 0.12). The rock's true maximum extent is baseR × stretch × this factor.
 */
export const ROCK_MAX_EXTENT = 1.26;

export function createNearEarthRock(rand: () => number, initial: boolean): Rock {
  const angle = rand() * Math.PI * 2;
  const dir = new THREE.Vector3(
    Math.cos(angle),
    Math.sin(angle) * 0.85,
    (rand() - 0.5) * 0.75,
  ).normalize();

  const helper = new THREE.Vector3(rand() - 0.5, rand() - 0.5, 0.35).cross(dir);
  if (helper.lengthSq() < 1e-6) helper.set(0, 1, 0);
  helper.normalize();

  const baseR =
    NEAR_EARTH.rockMin +
    Math.pow(rand(), 1.4) * (NEAR_EARTH.rockMax - NEAR_EARTH.rockMin);
  const stretch = new THREE.Vector3(
    0.76 + rand() * 0.56,
    0.72 + rand() * 0.58,
    0.78 + rand() * 0.52,
  );
  const rockMaxR =
    baseR * Math.max(stretch.x, stretch.y, stretch.z) * ROCK_MAX_EXTENT;

  // Closest approach to Earth's centre: Earth radius + rock radius + clear gap.
  const impact = 1.05 + rockMaxR + 0.35 + rand() * 1.3;
  const lateral = helper.multiplyScalar(impact);

  return {
    dir,
    lateral,
    s: initial ? (rand() * 2 - 1) * NEAR_EARTH.passHalf : -NEAR_EARTH.passHalf,
    speed: NEAR_EARTH.speedMin + rand() * (NEAR_EARTH.speedMax - NEAR_EARTH.speedMin),
    baseR,
    stretch,
    rot: new THREE.Vector3(
      rand() * Math.PI * 2,
      rand() * Math.PI * 2,
      rand() * Math.PI * 2,
    ),
    spin: new THREE.Vector3(
      (rand() - 0.5) * 3.0,
      (rand() - 0.5) * 3.0,
      (rand() - 0.5) * 2.4,
    ),
  };
}
