import * as THREE from "three";
import { orbitPeriodSeconds, type PlanetSpec } from "./solar-config";

const DEG2RAD = Math.PI / 180;
const TAU = Math.PI * 2;

/**
 * Orientation of a planet's orbital plane from its orbital elements:
 * argument of perihelion → inclination → longitude of ascending node.
 * Base plane is the ecliptic (XZ, +Y up).
 */
export function orbitQuaternion(spec: PlanetSpec, target = new THREE.Quaternion()) {
  const node = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    spec.ascendingNodeDeg * DEG2RAD,
  );
  const inc = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    spec.inclinationDeg * DEG2RAD,
  );
  const peri = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    spec.argumentPerihelionDeg * DEG2RAD,
  );
  return target.copy(node).multiply(inc).multiply(peri);
}

/** Newton solve of Kepler's equation M = E − e·sin(E). */
export function eccentricAnomaly(meanAnomaly: number, e: number) {
  let E = meanAnomaly;
  for (let i = 0; i < 6; i++) {
    const delta = (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
    E -= delta;
    if (Math.abs(delta) < 1e-7) break;
  }
  return E;
}

/** Point in the orbital plane relative to the focus (Sun at origin). */
export function orbitalPlanePoint(
  spec: PlanetSpec,
  eccentricAnomalyValue: number,
  target: THREE.Vector3,
) {
  const { orbitRadius: a, eccentricity: e } = spec;
  const x = a * (Math.cos(eccentricAnomalyValue) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomalyValue);
  // All planets orbit in the same direction (counter-clockwise seen from +Y).
  return target.set(x, 0, -y);
}

/**
 * Position of a planet at time t (seconds) on its Kepler orbit. Faster near
 * perihelion automatically because equal areas sweep equal time.
 */
export function planetPosition(
  spec: PlanetSpec,
  quat: THREE.Quaternion,
  timeSec: number,
  target: THREE.Vector3,
) {
  const meanMotion = TAU / orbitPeriodSeconds(spec.periodDays);
  const M = spec.startAnomalyDeg * DEG2RAD + meanMotion * timeSec;
  const E = eccentricAnomaly(M, spec.eccentricity);
  return orbitalPlanePoint(spec, E, target).applyQuaternion(quat);
}

/** Sample the full ellipse for the faint orbit line. */
export function orbitLinePositions(spec: PlanetSpec, quat: THREE.Quaternion, segments: number) {
  const positions = new Float32Array((segments + 1) * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * TAU;
    orbitalPlanePoint(spec, E, point).applyQuaternion(quat);
    positions[i * 3] = point.x;
    positions[i * 3 + 1] = point.y;
    positions[i * 3 + 2] = point.z;
  }
  return positions;
}
