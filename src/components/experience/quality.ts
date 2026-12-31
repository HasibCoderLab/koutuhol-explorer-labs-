/**
 * Quality tiers for the shared WebGL experience.
 *
 * One shared canvas serves every scene, so scene components receive the tier
 * instead of guessing from a single `low` boolean. The tier controls DPR,
 * antialiasing, geometry detail, particle counts and texture anisotropy.
 */

export type QualityLevel = "high" | "medium" | "low";

export type TextureTier = "2k" | "1k" | "512";

/** High keeps the 2K source textures; medium/low load resized copies. */
export const TEXTURE_TIER_BY_QUALITY: Record<QualityLevel, TextureTier> = {
  high: "2k",
  medium: "1k",
  low: "512",
};

/**
 * Resolve a solar-config texture file name (`2k_*.jpg` / `.png`) to the
 * public URL for the active quality tier. Lower tiers never request the 2K
 * files, so phones and tablets skip the multi-megabyte texture payload.
 */
export function texturePath(file: string, quality: QualityLevel): string {
  const tier = TEXTURE_TIER_BY_QUALITY[quality];
  const name = file.startsWith("2k_") ? `${tier}_${file.slice(3)}` : file;
  return `/textures/${name}`;
}

export interface QualityEnvironment {
  viewportWidth: number;
  hardwareConcurrency?: number;
  /** navigator.deviceMemory (GB), not available in every browser. */
  deviceMemory?: number;
}

export interface QualitySettings {
  /** Allowed DPR range for the R3F canvas. */
  dpr: [number, number];
  antialias: boolean;
  anisotropy: number;
  orbitSegments: number;
  orbitOpacity: number;
  planetSegments: [number, number];
  sunSegments: [number, number];
  moonSegments: [number, number];
  atmosphereSegments: [number, number];
  ringSegments: [number, number];
  uranusRingSegments: number;
  rockDetail: number;
  beltCount: number;
  nearEarthCount: number;
  starCount: number;
  galaxyCount: number;
  nebulaCount: number;
  milkyWayOpacity: number;
  /** Screen-space particles used when the hero copy dissolves. */
  textParticleCount: number;
}

export const QUALITY_SETTINGS: Record<QualityLevel, QualitySettings> = {
  high: {
    dpr: [1, 1.75],
    antialias: true,
    anisotropy: 8,
    orbitSegments: 160,
    orbitOpacity: 0.18,
    planetSegments: [48, 32],
    sunSegments: [64, 48],
    moonSegments: [28, 20],
    atmosphereSegments: [40, 28],
    ringSegments: [128, 28],
    uranusRingSegments: 96,
    rockDetail: 1,
    beltCount: 640,
    nearEarthCount: 6,
    starCount: 1600,
    galaxyCount: 3600,
    nebulaCount: 3,
    milkyWayOpacity: 0.85,
    textParticleCount: 1500,
  },
  medium: {
    dpr: [1, 1.4],
    antialias: true,
    anisotropy: 4,
    orbitSegments: 112,
    orbitOpacity: 0.15,
    planetSegments: [36, 24],
    sunSegments: [48, 32],
    moonSegments: [22, 16],
    atmosphereSegments: [28, 20],
    ringSegments: [96, 20],
    uranusRingSegments: 72,
    rockDetail: 0,
    beltCount: 360,
    nearEarthCount: 4,
    starCount: 1000,
    galaxyCount: 2200,
    nebulaCount: 2,
    milkyWayOpacity: 0.7,
    textParticleCount: 900,
  },
  low: {
    dpr: [1, 1.15],
    antialias: false,
    anisotropy: 2,
    orbitSegments: 72,
    orbitOpacity: 0.12,
    planetSegments: [24, 16],
    sunSegments: [32, 24],
    moonSegments: [16, 12],
    atmosphereSegments: [20, 14],
    ringSegments: [64, 14],
    uranusRingSegments: 48,
    rockDetail: 0,
    beltCount: 240,
    nearEarthCount: 3,
    starCount: 560,
    galaxyCount: 1300,
    nebulaCount: 2,
    milkyWayOpacity: 0.55,
    textParticleCount: 420,
  },
};

/** Pick a tier from the device and viewport. Unknown hardware is assumed capable. */
export function selectQuality(environment: QualityEnvironment): QualityLevel {
  const cores = environment.hardwareConcurrency ?? 8;
  const memory = environment.deviceMemory ?? 8;

  if (environment.viewportWidth < 768 || cores <= 2 || memory <= 2) {
    return "low";
  }
  if (environment.viewportWidth < 1024 || cores <= 4 || memory <= 4) {
    return "medium";
  }
  return "high";
}
