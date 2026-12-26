/**
 * Shared math for placing scene objects by desired screen position (NDC, where
 * x/y are fractions of the half-viewport, so 0.5 = one quarter... actually
 * 0.5 = halfway from centre to the edge) at a given depth z.
 *
 * Camera: position [0, 0, CAMERA_Z], looking down -Z, vertical fov FOV_DEG.
 */
export const CAMERA_Z = 10;
export const FOV_DEG = 45;
export const TAN_HALF_FOV = Math.tan(((FOV_DEG / 2) * Math.PI) / 180);

export function viewHalfHeight(z: number, cameraZ = CAMERA_Z) {
  return Math.max(cameraZ - z, 0.1) * TAN_HALF_FOV;
}

export function viewHalfWidth(z: number, aspect: number, cameraZ = CAMERA_Z) {
  return viewHalfHeight(z, cameraZ) * aspect;
}

/** Small deterministic PRNG so the generated starfields are stable per render. */
export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximate standard-normal random value (Box–Muller). */
export function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
