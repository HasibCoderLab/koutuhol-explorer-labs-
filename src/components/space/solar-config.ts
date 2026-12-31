/**
 * Solar-system data and visual scaling — the single source of truth for the
 * hero 3D scene.
 *
 * Orbital periods, eccentricities, inclinations, axial tilts and diameters
 * come from the NASA NSSDCA Planetary Fact Sheet (Metric), last updated
 * 13 November 2026: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
 * Semimajor axes (AU) are from the same site's individual planet fact sheets
 * (e.g. https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html).
 *
 * Distance and size values are the *visual* values: real scales are compressed
 * non-linearly so every body stays visible in the hero framing, while every
 * orbit still obeys Kepler's laws with the Sun at one focus. The visual orbit
 * bands are chosen so neighbouring bodies, moons, rings and the asteroid belt
 * never overlap.
 *
 * Visual radii (world units) are tuned for the wide 1440px framing
 * (camera distance 18.5, fov 32°): the Sun is ~36% of hero height, Jupiter
 * ~13% and Earth ~11% (slightly smaller when on the far side of its orbit).
 * Inner orbits leave a clear gap around the Sun so Mercury stays readable.
 */

export type PlanetKey =
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export interface PlanetSpec {
  key: PlanetKey;
  texture: string;
  /** NASA orbital period (days). */
  periodDays: number;
  /** NASA orbital eccentricity. */
  eccentricity: number;
  /** NASA orbital inclination to the ecliptic (degrees). */
  inclinationDeg: number;
  /** NASA axial tilt / obliquity (degrees). */
  axialTiltDeg: number;
  /** NASA fact-sheet diameter ÷ 2 (km) — reference only; rendering is compressed. */
  realRadiusKm: number;
  /** NASA semi-major axis (AU) — reference for the compressed distance. */
  realOrbitAU: number;
  /** Visual semi-major axis in world units (non-linearly compressed). */
  orbitRadius: number;
  /** Visual body radius in world units. */
  bodyRadius: number;
  /** Initial mean anomaly (degrees) — only a starting composition choice. */
  startAnomalyDeg: number;
  /** Longitude of ascending node (degrees). */
  ascendingNodeDeg: number;
  /** Argument of perihelion (degrees). */
  argumentPerihelionDeg: number;
  /** Visual axial spin rate (rad/s). */
  spinRate: number;
  /** Display colour for orbit line / UI fallbacks. */
  color: string;
  hasMoon?: boolean;
  ring?: "saturn" | "uranus";
}

export const SUN = {
  texture: "2k_sun.jpg",
  bodyRadius: 1.9,
  spinRate: 0.03,
} as const;

/**
 * Orbits are ordered outward from the Sun. Radial bands (perihelion minus
 * rings/moon reach to aphelion plus reach) never overlap, so planets cannot
 * collide with each other or with the Sun.
 */
export const PLANETS: PlanetSpec[] = [
  {
    key: "mercury",
    texture: "2k_mercury.jpg",
    periodDays: 88.0,
    eccentricity: 0.206,
    inclinationDeg: 7.0,
    axialTiltDeg: 0.034,
    realRadiusKm: 2439.5,
    realOrbitAU: 0.387,
    orbitRadius: 2.86,
    bodyRadius: 0.14,
    startAnomalyDeg: 140,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.12,
    color: "#b9a99a",
  },
  {
    key: "venus",
    texture: "2k_venus_atmosphere.jpg",
    periodDays: 224.7,
    eccentricity: 0.007,
    inclinationDeg: 3.4,
    axialTiltDeg: 177.4,
    realRadiusKm: 6052,
    realOrbitAU: 0.723,
    orbitRadius: 3.9,
    bodyRadius: 0.24,
    startAnomalyDeg: 0,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.16,
    color: "#e8c98f",
  },
  {
    key: "earth",
    texture: "2k_earth_daymap.jpg",
    periodDays: 365.2,
    eccentricity: 0.017,
    inclinationDeg: 0.0,
    axialTiltDeg: 23.4,
    realRadiusKm: 6378,
    realOrbitAU: 1.0,
    orbitRadius: 5.1,
    bodyRadius: 0.48,
    startAnomalyDeg: 35,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.5,
    color: "#6cc4ff",
    hasMoon: true,
  },
  {
    key: "mars",
    texture: "2k_mars.jpg",
    periodDays: 687.0,
    eccentricity: 0.094,
    inclinationDeg: 1.8,
    axialTiltDeg: 25.2,
    realRadiusKm: 3396,
    realOrbitAU: 1.524,
    orbitRadius: 6.9,
    bodyRadius: 0.2,
    startAnomalyDeg: 45,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.46,
    color: "#e07a4f",
  },
  {
    key: "jupiter",
    texture: "2k_jupiter.jpg",
    periodDays: 4331,
    eccentricity: 0.049,
    inclinationDeg: 1.3,
    axialTiltDeg: 3.1,
    realRadiusKm: 71492,
    realOrbitAU: 5.204,
    orbitRadius: 9.9,
    bodyRadius: 1.0,
    startAnomalyDeg: 70,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.6,
    color: "#d9a066",
  },
  {
    key: "saturn",
    texture: "2k_saturn.jpg",
    periodDays: 10747,
    eccentricity: 0.052,
    inclinationDeg: 2.5,
    axialTiltDeg: 26.7,
    realRadiusKm: 60268,
    realOrbitAU: 9.573,
    orbitRadius: 13.15,
    bodyRadius: 0.52,
    startAnomalyDeg: 60,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.52,
    color: "#e3c68f",
    ring: "saturn",
  },
  {
    key: "uranus",
    texture: "2k_uranus.jpg",
    periodDays: 30589,
    eccentricity: 0.047,
    inclinationDeg: 0.8,
    axialTiltDeg: 97.8,
    realRadiusKm: 25559,
    realOrbitAU: 19.165,
    orbitRadius: 16.2,
    bodyRadius: 0.26,
    startAnomalyDeg: 90,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.34,
    color: "#9be2e8",
    ring: "uranus",
  },
  {
    key: "neptune",
    texture: "2k_neptune.jpg",
    periodDays: 59800,
    eccentricity: 0.010,
    inclinationDeg: 1.8,
    axialTiltDeg: 28.3,
    realRadiusKm: 24764,
    realOrbitAU: 30.178,
    orbitRadius: 17.95,
    bodyRadius: 0.25,
    startAnomalyDeg: 80,
    ascendingNodeDeg: 0,
    argumentPerihelionDeg: 0,
    spinRate: 0.36,
    color: "#5f86ff",
  },
];

export const EARTH_SPEC = PLANETS.find((p) => p.key === "earth")!;

/** Moon (visual values, relative to Earth's visual radius). */
export const MOON = {
  texture: "2k_moon.jpg",
  orbitScale: 1.45,
  radiusScale: 0.24,
  /** Visual orbit period (seconds). */
  periodSec: 10,
  inclinationDeg: 5.1,
} as const;

/** Asteroid belt sits between Mars and Jupiter (visual world radii). */
export const BELT = {
  inner: 7.85,
  outer: 8.24,
  thickness: 0.16,
  /** Kepler-like period in seconds for the belt rocks. */
  periodSecMin: 96,
  periodSecMax: 128,
  countWide: 640,
  countLow: 240,
  rockMin: 0.014,
  rockMax: 0.05,
} as const;

/** A few near-Earth asteroids that pass beside Earth without collision. */
export const NEAR_EARTH = {
  countWide: 6,
  countLow: 3,
  passHalf: 4.6,
  rockMin: 0.15,
  rockMax: 0.36,
  speedMin: 0.55,
  speedMax: 1.05,
} as const;

/* ------------------------------- Camera --------------------------------- */

export const FOV_DEG = 32;
export const TAN_HALF_FOV = Math.tan(((FOV_DEG / 2) * Math.PI) / 180);

export interface Framing {
  /** Camera distance from the Sun in world units. Never changes automatically. */
  distance: number;
  elevationDeg: number;
  /** Where the Sun centre sits in NDC (-1..1). x 0.36 → 68% viewport width. */
  sunNdcX: number;
  sunNdcY: number;
  /** Gentle mouse parallax amplitude (radians). */
  parallaxAzimuth: number;
  parallaxElevation: number;
}

export const WIDE_FRAMING: Framing = {
  distance: 18.5,
  elevationDeg: 20,
  sunNdcX: 0.36,
  sunNdcY: 0.12,
  parallaxAzimuth: 0.032,
  parallaxElevation: 0.022,
};

export const NARROW_FRAMING: Framing = {
  distance: 36,
  elevationDeg: 22,
  sunNdcX: -0.04,
  sunNdcY: 0.4,
  parallaxAzimuth: 0.026,
  parallaxElevation: 0.016,
};

/**
 * Narrow / portrait-tablet framing: below this aspect the hero uses the
 * stacked below-lg layout (copy below the scene), so the camera uses the
 * narrow framing to keep the Sun above the copy.
 */
export const NARROW_ASPECT = 1.05;

export function getFraming(aspect: number): Framing {
  return aspect < NARROW_ASPECT ? NARROW_FRAMING : WIDE_FRAMING;
}

/* ------------------------------ Science helpers ------------------------- */

/** Orbital time in seconds per the brief: 40 * sqrt(period / Earth period). */
export function orbitPeriodSeconds(periodDays: number) {
  return 40 * Math.sqrt(periodDays / 365.2);
}

/** Axial tilt used for rendering: tip magnitude within ±90°. */
export function renderAxialTiltDeg(axialTiltDeg: number) {
  return axialTiltDeg > 90 ? 180 - axialTiltDeg : axialTiltDeg;
}

/** Venus (177.4°) and Uranus (97.8°) rotate retrograde. */
export function isRetrograde(axialTiltDeg: number) {
  return axialTiltDeg > 90;
}
