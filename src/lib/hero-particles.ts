/**
 * Pure particle-layout math for the hero text → light-particle transition.
 *
 * The hero copy stays real HTML. A scene component samples the line boxes of
 * the marked text elements and passes them here; the result is a deterministic
 * cloud of particles that starts exactly over those lines and is pushed away
 * from the Sun as the hero copy dissolves.
 */

export interface TextLineRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface HeroParticleBuffers {
  count: number;
  /** NDC start positions (x, y, 0). */
  positions: Float32Array;
  /** NDC travel vectors pushed away from the Sun. */
  directions: Float32Array;
  /** 0..1 release delay; particles closer to the Sun leave first. */
  delays: Float32Array;
  /** Stable per-particle seed for size / shimmer variation. */
  seeds: Float32Array;
  /** Base point size in CSS pixels (multiplied by DPR in the shader). */
  sizes: Float32Array;
  /** RGB colour per particle. */
  colors: Float32Array;
}

export interface BuildHeroParticlesOptions {
  rects: TextLineRect[];
  viewport: { width: number; height: number };
  /** Sun centre in NDC (-1..1). */
  sunNdc: { x: number; y: number };
  count: number;
  rand: () => number;
}

const PALETTE = [
  "#fff7e6",
  "#fff7e6",
  "#ffe2ad",
  "#ffd08a",
  "#ffbd6b",
  "#ffffff",
  "#9fe8ff",
  "#c4b5fd",
] as const;

const RGB = PALETTE.map((hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
});

const EMPTY: HeroParticleBuffers = {
  count: 0,
  positions: new Float32Array(0),
  directions: new Float32Array(0),
  delays: new Float32Array(0),
  seeds: new Float32Array(0),
  sizes: new Float32Array(0),
  colors: new Float32Array(0),
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function buildHeroTextParticles({
  rects,
  viewport,
  sunNdc,
  count,
  rand,
}: BuildHeroParticlesOptions): HeroParticleBuffers {
  if (!Number.isFinite(count) || count <= 0 || viewport.width <= 0 || viewport.height <= 0) {
    return EMPTY;
  }

  // Keep only visible line boxes inside the viewport.
  const lines = rects
    .map((rect) => {
      const left = Math.max(0, rect.left);
      const top = Math.max(0, rect.top);
      const right = Math.min(viewport.width, rect.left + rect.width);
      const bottom = Math.min(viewport.height, rect.top + rect.height);
      return { left, top, width: right - left, height: bottom - top };
    })
    .filter((rect) => rect.width > 2 && rect.height > 2);

  if (lines.length === 0) return EMPTY;

  const total = count;
  const positions = new Float32Array(total * 3);
  const directions = new Float32Array(total * 2);
  const delays = new Float32Array(total);
  const seeds = new Float32Array(total);
  const sizes = new Float32Array(total);
  const colors = new Float32Array(total * 3);

  const weights = lines.map((line) => line.width * line.height);
  const cumulative: number[] = [];
  let weightSum = 0;
  for (const weight of weights) {
    weightSum += weight;
    cumulative.push(weightSum);
  }

  const distances = new Float32Array(total);
  let minDistance = Infinity;
  let maxDistance = 0;

  for (let i = 0; i < total; i += 1) {
    // Weighted pick: bigger line boxes (headline, paragraph) get more particles.
    const pick = rand() * weightSum;
    let lineIndex = 0;
    while (lineIndex < cumulative.length - 1 && pick > cumulative[lineIndex]) {
      lineIndex += 1;
    }
    const line = lines[lineIndex];

    const xPx = line.left + rand() * line.width;
    const yPx = line.top + rand() * line.height;
    const ndcX = (xPx / viewport.width) * 2 - 1;
    const ndcY = 1 - (yPx / viewport.height) * 2;

    positions[i * 3] = ndcX;
    positions[i * 3 + 1] = ndcY;
    positions[i * 3 + 2] = 0;

    const dx = ndcX - sunNdc.x;
    const dy = ndcY - sunNdc.y;
    const distance = Math.hypot(dx, dy);
    distances[i] = distance;
    minDistance = Math.min(minDistance, distance);
    maxDistance = Math.max(maxDistance, distance);

    const nx = dx / (distance || 1);
    const ny = dy / (distance || 1);
    const travel = 0.3 + Math.pow(rand(), 1.5) * 0.78;
    const jitterX = (rand() - 0.5) * 0.85;
    const jitterY = (rand() - 0.5) * 0.85;

    // Push mostly away from the Sun, with a gentle upward draft and turbulence.
    directions[i * 2] = (nx * 0.6 + jitterX * 0.5) * travel;
    directions[i * 2 + 1] = (ny * 0.45 + 0.3 + jitterY * 0.5) * travel;

    const seed = rand();
    seeds[i] = seed;
    delays[i] = rand(); // replaced below by a Sun-distance-biased delay

    const sizeRoll = rand();
    sizes[i] =
      sizeRoll > 0.94 ? 3.1 + rand() * 1.5 : 1 + Math.pow(rand(), 2.1) * 2.2;

    const [r, g, b] = RGB[Math.floor(rand() * RGB.length)];
    const brightness = 0.86 + rand() * 0.14;
    colors[i * 3] = r * brightness;
    colors[i * 3 + 1] = g * brightness;
    colors[i * 3 + 2] = b * brightness;
  }

  const span = maxDistance - minDistance;
  for (let i = 0; i < total; i += 1) {
    const normalized = span > 1e-6 ? (distances[i] - minDistance) / span : 0.5;
    const jitter = (delays[i] - 0.5) * 0.18;
    delays[i] = clamp01(0.08 + normalized * 0.84 + jitter);
  }

  return { count: total, positions, directions, delays, seeds, sizes, colors };
}
