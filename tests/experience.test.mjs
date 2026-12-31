import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveTsFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];
  return candidates.find((candidate) => existsSync(candidate) && !candidate.endsWith(path.sep));
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const resolved = resolveTsFile(path.join(root, "src", specifier.slice(2)));
      if (resolved) {
        return { url: pathToFileURL(resolved).href, shortCircuit: true };
      }
    }
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const resolved = resolveTsFile(path.resolve(parentDir, specifier));
      if (resolved) {
        return { url: pathToFileURL(resolved).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const quality = await import(
  pathToFileURL(path.join(root, "src/components/experience/quality.ts")).href
);
const scroll = await import(
  pathToFileURL(path.join(root, "src/lib/scroll-progress.ts")).href
);
const solar = await import(
  pathToFileURL(path.join(root, "src/components/space/solar-config.ts")).href
);
const orbit = await import(
  pathToFileURL(path.join(root, "src/components/space/orbit-math.ts")).href
);
const nearEarth = await import(
  pathToFileURL(path.join(root, "src/components/space/near-earth.ts")).href
);
const spaceMath = await import(
  pathToFileURL(path.join(root, "src/components/space/space-math.ts")).href
);
const heroParticles = await import(
  pathToFileURL(path.join(root, "src/lib/hero-particles.ts")).href
);
const THREE = await import("three");

test("quality tier follows viewport, cores and memory", () => {
  const { selectQuality } = quality;
  assert.equal(
    selectQuality({ viewportWidth: 390, hardwareConcurrency: 8, deviceMemory: 8 }),
    "low",
  );
  assert.equal(
    selectQuality({ viewportWidth: 820, hardwareConcurrency: 8, deviceMemory: 8 }),
    "medium",
  );
  assert.equal(
    selectQuality({ viewportWidth: 1440, hardwareConcurrency: 8, deviceMemory: 8 }),
    "high",
  );
  assert.equal(
    selectQuality({ viewportWidth: 1440, hardwareConcurrency: 2, deviceMemory: 8 }),
    "low",
  );
  assert.equal(
    selectQuality({ viewportWidth: 1440, hardwareConcurrency: 4, deviceMemory: 8 }),
    "medium",
  );
  assert.equal(
    selectQuality({ viewportWidth: 1440, hardwareConcurrency: 8, deviceMemory: 4 }),
    "medium",
  );
  // Missing capability hints assume capable hardware.
  assert.equal(selectQuality({ viewportWidth: 1440 }), "high");
  assert.equal(
    selectQuality({ viewportWidth: 1024, hardwareConcurrency: 8, deviceMemory: 8 }),
    "high",
  );
});

test("quality tiers get lighter as they go down", () => {
  const { QUALITY_SETTINGS } = quality;
  const order = ["high", "medium", "low"];
  for (let i = 0; i < order.length - 1; i += 1) {
    const heavier = QUALITY_SETTINGS[order[i]];
    const lighter = QUALITY_SETTINGS[order[i + 1]];
    assert.ok(heavier.dpr[1] >= lighter.dpr[1]);
    assert.ok(heavier.beltCount >= lighter.beltCount);
    assert.ok(heavier.starCount >= lighter.starCount);
    assert.ok(heavier.galaxyCount >= lighter.galaxyCount);
    assert.ok(heavier.nebulaCount >= lighter.nebulaCount);
    assert.ok(heavier.textParticleCount > lighter.textParticleCount);
    assert.ok(heavier.anisotropy >= lighter.anisotropy);
  }
  assert.equal(QUALITY_SETTINGS.high.antialias, true);
  assert.equal(QUALITY_SETTINGS.low.antialias, false);
});

test("texture tier maps high/medium/low to 2k/1k/512 assets", () => {
  const { texturePath, TEXTURE_TIER_BY_QUALITY } = quality;
  assert.deepEqual(TEXTURE_TIER_BY_QUALITY, { high: "2k", medium: "1k", low: "512" });
  assert.equal(texturePath("2k_mercury.jpg", "high"), "/textures/2k_mercury.jpg");
  assert.equal(texturePath("2k_mercury.jpg", "medium"), "/textures/1k_mercury.jpg");
  assert.equal(texturePath("2k_mercury.jpg", "low"), "/textures/512_mercury.jpg");
  assert.equal(
    texturePath("2k_saturn_ring_alpha.png", "low"),
    "/textures/512_saturn_ring_alpha.png",
  );
  // Only the 2k_ prefix is substituted.
  assert.equal(texturePath("custom.jpg", "low"), "/textures/custom.jpg");
});

test("every scene texture exists for every tier and lighter tiers are lighter", () => {
  const { texturePath, TEXTURE_TIER_BY_QUALITY } = quality;
  const files = [
    "2k_sun.jpg",
    "2k_mercury.jpg",
    "2k_venus_atmosphere.jpg",
    "2k_earth_daymap.jpg",
    "2k_moon.jpg",
    "2k_mars.jpg",
    "2k_jupiter.jpg",
    "2k_saturn.jpg",
    "2k_saturn_ring_alpha.png",
    "2k_uranus.jpg",
    "2k_neptune.jpg",
    "2k_stars_milky_way.jpg",
  ];
  for (const file of files) {
    const sizes = {};
    for (const [tierQuality, tier] of Object.entries(TEXTURE_TIER_BY_QUALITY)) {
      const url = texturePath(file, tierQuality);
      const assetPath = path.join(root, "public", url);
      assert.ok(existsSync(assetPath), `missing ${url} (${tier})`);
      sizes[tier] = statSync(assetPath).size;
    }
    assert.ok(sizes["1k"] < sizes["2k"], `${file}: 1K should be smaller than 2K`);
    assert.ok(sizes["512"] < sizes["1k"], `${file}: 512 should be smaller than 1K`);
  }
});

test("planets stay in order and match NASA NSSDCA reference values", () => {
  const { PLANETS, BELT, SUN } = solar;
  assert.deepEqual(
    PLANETS.map((p) => p.key),
    ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"],
  );

  // NASA NSSDCA Planetary Fact Sheet (Metric), last updated 13 Nov 2026.
  const nasa = {
    mercury: { periodDays: 88.0, eccentricity: 0.206, inclinationDeg: 7.0, axialTiltDeg: 0.034, realRadiusKm: 4879 / 2, realOrbitAU: 0.387 },
    venus: { periodDays: 224.7, eccentricity: 0.007, inclinationDeg: 3.4, axialTiltDeg: 177.4, realRadiusKm: 12104 / 2, realOrbitAU: 0.723 },
    earth: { periodDays: 365.2, eccentricity: 0.017, inclinationDeg: 0.0, axialTiltDeg: 23.4, realRadiusKm: 12756 / 2, realOrbitAU: 1.0 },
    mars: { periodDays: 687.0, eccentricity: 0.094, inclinationDeg: 1.8, axialTiltDeg: 25.2, realRadiusKm: 6792 / 2, realOrbitAU: 1.524 },
    jupiter: { periodDays: 4331, eccentricity: 0.049, inclinationDeg: 1.3, axialTiltDeg: 3.1, realRadiusKm: 142984 / 2, realOrbitAU: 5.204 },
    saturn: { periodDays: 10747, eccentricity: 0.052, inclinationDeg: 2.5, axialTiltDeg: 26.7, realRadiusKm: 120536 / 2, realOrbitAU: 9.573 },
    uranus: { periodDays: 30589, eccentricity: 0.047, inclinationDeg: 0.8, axialTiltDeg: 97.8, realRadiusKm: 51118 / 2, realOrbitAU: 19.165 },
    neptune: { periodDays: 59800, eccentricity: 0.010, inclinationDeg: 1.8, axialTiltDeg: 28.3, realRadiusKm: 49528 / 2, realOrbitAU: 30.178 },
  };
  for (const spec of PLANETS) {
    for (const [field, expected] of Object.entries(nasa[spec.key])) {
      assert.ok(
        Math.abs(spec[field] - expected) < 1e-9,
        `${spec.key}.${field}: ${spec[field]} !== ${expected}`,
      );
    }
  }

  // Visual layout: compressed orbits still ordered outward, with non-overlapping
  // radial bands (including Earth's Moon, Saturn/Uranus rings and the belt).
  const reach = (spec) => {
    let r = spec.bodyRadius;
    if (spec.hasMoon) r = Math.max(r, spec.bodyRadius * (solar.MOON.orbitScale + solar.MOON.radiusScale));
    if (spec.ring === "saturn") r = Math.max(r, spec.bodyRadius * 1.95);
    if (spec.ring === "uranus") r = Math.max(r, spec.bodyRadius * 1.86);
    return r;
  };
  const bands = [];
  for (let i = 0; i < PLANETS.length; i += 1) {
    const spec = PLANETS[i];
    if (i > 0) {
      assert.ok(spec.orbitRadius > PLANETS[i - 1].orbitRadius, `${spec.key} orbit order`);
      assert.ok(spec.realOrbitAU > PLANETS[i - 1].realOrbitAU, `${spec.key} NASA orbit order`);
      assert.ok(spec.periodDays > PLANETS[i - 1].periodDays, `${spec.key} NASA period order`);
    }
    const center = spec.orbitRadius;
    const band = {
      inner: center * (1 - spec.eccentricity) - reach(spec),
      outer: center * (1 + spec.eccentricity) + reach(spec),
    };
    bands.push(band);
    if (i > 0) {
      assert.ok(
        band.inner > bands[i - 1].outer,
        `${spec.key} visual band overlaps ${PLANETS[i - 1].key}`,
      );
    }
  }
  assert.ok(bands[0].inner > SUN.bodyRadius, "Mercury clears the Sun");
  const mars = bands[3];
  const jupiter = bands[4];
  assert.ok(BELT.inner > mars.outer, "belt clears Mars");
  assert.ok(BELT.outer + BELT.rockMax < jupiter.inner, "Jupiter clears the belt");
});

test("Kepler motion is prograde, periodic and bounded by each orbit", () => {
  const { PLANETS, orbitPeriodSeconds } = solar;
  const { orbitQuaternion, planetPosition } = orbit;
  assert.ok(Math.abs(orbitPeriodSeconds(365.2) - 40) < 1e-9);
  assert.ok(orbitPeriodSeconds(88.0) < 40);
  assert.ok(orbitPeriodSeconds(59800) > 40);

  for (const spec of PLANETS) {
    const quat = orbitQuaternion(spec);
    const period = orbitPeriodSeconds(spec.periodDays);
    const p0 = planetPosition(spec, quat, 0, new THREE.Vector3());
    const p1 = planetPosition(spec, quat, period, new THREE.Vector3());
    assert.ok(p0.distanceTo(p1) < 1e-3, `${spec.key} returns after one period`);

    const next = planetPosition(spec, quat, 0.1, new THREE.Vector3());
    assert.ok(new THREE.Vector3().crossVectors(p0, next).y > 0, `${spec.key} is prograde`);

    // Kepler's laws keep every point between perihelion and aphelion.
    const minR = spec.orbitRadius * (1 - spec.eccentricity) - 1e-3;
    const maxR = spec.orbitRadius * (1 + spec.eccentricity) + 1e-3;
    for (let k = 0; k < 48; k += 1) {
      const p = planetPosition(spec, quat, (period * k) / 48, new THREE.Vector3());
      const r = p.length();
      assert.ok(r >= minR && r <= maxR, `${spec.key} radial bound at sample ${k}`);
    }
  }
});

test("near-Earth asteroids pass beside Earth but can never collide", () => {
  const { createNearEarthRock, ROCK_MAX_EXTENT } = nearEarth;
  const { mulberry32 } = spaceMath;
  const { NEAR_EARTH } = solar;
  const rand = mulberry32(20261231);
  for (let i = 0; i < 2000; i += 1) {
    const rock = createNearEarthRock(rand, i % 2 === 0);
    const rockMaxR =
      rock.baseR * Math.max(rock.stretch.x, rock.stretch.y, rock.stretch.z) * ROCK_MAX_EXTENT;
    const closest = rock.lateral.length();

    assert.ok(Math.abs(rock.dir.length() - 1) < 1e-9, "dir is a unit vector");
    assert.ok(Math.abs(rock.lateral.dot(rock.dir)) < 1e-9, "lateral is perpendicular to dir");
    // In Earth radii: Earth radius is 1 and the rock's own radius is rockMaxR.
    assert.ok(closest > 1 + rockMaxR, "closest approach clears Earth and the rock");
    assert.ok(rock.baseR >= NEAR_EARTH.rockMin && rock.baseR <= NEAR_EARTH.rockMax);
    assert.ok(rock.speed >= NEAR_EARTH.speedMin && rock.speed <= NEAR_EARTH.speedMax);
    assert.ok(Math.abs(rock.s) <= NEAR_EARTH.passHalf + 1e-12);
    if (i % 2 === 1) assert.ok(Math.abs(rock.s + NEAR_EARTH.passHalf) < 1e-12);

    // s = 0 is the closest point of the pass; the entry endpoint is farther.
    const atEntry = rock.dir
      .clone()
      .multiplyScalar(-NEAR_EARTH.passHalf)
      .add(rock.lateral)
      .length();
    assert.ok(atEntry > 1 + rockMaxR);
  }
});

test("hero scroll progress is reversible and bounded", () => {
  const { computeHeroProgress } = scroll;
  const height = 1350; // 150svh at a 900px viewport
  const viewport = 900;

  assert.equal(computeHeroProgress({ top: 0, height, viewport }), 0);
  assert.ok(computeHeroProgress({ top: -1, height, viewport }) > 0);
  assert.ok(
    Math.abs(computeHeroProgress({ top: -180, height, viewport }) - 0.4) < 1e-9,
  );
  assert.equal(computeHeroProgress({ top: -450, height, viewport }), 1);

  // Scrolling back up produces the same values (no accumulated state).
  assert.ok(
    Math.abs(computeHeroProgress({ top: -180, height, viewport }) - 0.4) < 1e-9,
  );
  assert.equal(computeHeroProgress({ top: 0, height, viewport }), 0);

  // Overshoot clamps to [0, 1].
  assert.equal(computeHeroProgress({ top: 200, height, viewport }), 0);
  assert.equal(computeHeroProgress({ top: -900, height, viewport }), 1);

  // A section shorter than the viewport never divides by zero.
  assert.equal(computeHeroProgress({ top: 0, height: 600, viewport: 900 }), 0);
  assert.equal(computeHeroProgress({ top: -1, height: 600, viewport: 900 }), 1);

  // Non-finite input is treated as the start.
  assert.equal(scroll.clamp01(Number.NaN), 0);
  assert.equal(scroll.clamp01(-3), 0);
  assert.equal(scroll.clamp01(2), 1);
});

test("hero journey phases are bounded, reversible and peak once", () => {
  const { heroJourneyState } = scroll;

  // At the top nothing has changed: the resting hero is identical.
  const start = heroJourneyState(0);
  assert.equal(start.progress, 0);
  assert.equal(start.sunSwell, 1);
  assert.equal(start.blast, 0);
  assert.equal(start.dissolve, 0);
  assert.equal(start.shockwave, 0);
  assert.equal(start.nextRise, 0);

  // By the end the blast has faded, copy is gone, the shockwave has passed
  // and the next section is fully risen, while the Sun stays swollen.
  const end = heroJourneyState(1);
  assert.equal(end.progress, 1);
  assert.equal(end.blast, 0);
  assert.equal(end.dissolve, 1);
  assert.equal(end.shockwave, 1);
  assert.equal(end.nextRise, 1);
  assert.ok(end.sunSwell > 1.05 && end.sunSwell < 1.2);

  // One single blast pulse around 0.5.
  const peak = heroJourneyState(0.5);
  assert.ok(peak.blast > 0.999, "blast peaks at 0.5");
  assert.ok(peak.sunSwell > 1.3, "Sun is largest around the blast");
  assert.ok(peak.dissolve > 0.5 && peak.dissolve < 1, "copy is mid-dissolve");
  assert.ok(peak.nextRise < 0.1, "next section has not risen yet at the peak");

  let previous = heroJourneyState(0);
  const samples = [previous];
  for (let i = 1; i <= 1000; i += 1) {
    const p = i / 1000;
    const state = heroJourneyState(p);
    assert.ok(state.progress >= 0 && state.progress <= 1);
    assert.ok(state.sunSwell >= 1 && state.sunSwell <= scroll.HERO_JOURNEY.swell.max + 1e-9);
    assert.ok(state.blast >= 0 && state.blast <= 1);
    assert.ok(state.dissolve >= 0 && state.dissolve <= 1);
    assert.ok(state.shockwave >= 0 && state.shockwave <= 1);
    assert.ok(state.nextRise >= 0 && state.nextRise <= 1);

    // Dissolve, shockwave and rise only move forward (reversing scroll
    // therefore plays the exact same values backwards).
    assert.ok(state.dissolve >= previous.dissolve - 1e-12);
    assert.ok(state.shockwave >= previous.shockwave - 1e-12);
    assert.ok(state.nextRise >= previous.nextRise - 1e-12);

    samples.push(state);
    previous = state;
  }

  // The blast has exactly one contiguous peak plateau, rising before it and
  // falling after it — never a second flash.
  const maxBlast = Math.max(...samples.map((s) => s.blast));
  const peakIndices = samples
    .map((s, index) => (s.blast >= maxBlast - 1e-9 ? index : -1))
    .filter((index) => index >= 0);
  assert.ok(peakIndices.length > 0);
  const firstPeak = peakIndices[0];
  const lastPeak = peakIndices[peakIndices.length - 1];
  assert.equal(peakIndices.length, lastPeak - firstPeak + 1, "one peak plateau");
  for (let i = 1; i <= firstPeak; i += 1) {
    assert.ok(samples[i].blast >= samples[i - 1].blast - 1e-12, "blast rises to the peak");
  }
  for (let i = lastPeak + 1; i < samples.length; i += 1) {
    assert.ok(samples[i].blast <= samples[i - 1].blast + 1e-12, "blast falls after the peak");
  }

  // Pure function: evaluating the same progress twice is identical.
  assert.deepEqual(heroJourneyState(0.37), heroJourneyState(0.37));
  // Out-of-range progress clamps to the resting / final state.
  assert.deepEqual(heroJourneyState(-2), start);
  assert.deepEqual(heroJourneyState(4), end);
});

test("hero text particles start inside the real text line boxes", () => {
  const { buildHeroTextParticles } = heroParticles;
  const { mulberry32 } = spaceMath;
  const viewport = { width: 1440, height: 900 };
  const sunNdc = { x: 0.36, y: 0.12 };
  const rects = [
    { left: 80, top: 200, width: 560, height: 70 },
    { left: 80, top: 285, width: 480, height: 70 },
    { left: 80, top: 390, width: 520, height: 32 },
  ];
  const count = 900;
  const built = buildHeroTextParticles({
    rects,
    viewport,
    sunNdc,
    count,
    rand: mulberry32(20270104),
  });

  assert.equal(built.count, count);
  assert.equal(built.positions.length, count * 3);
  assert.equal(built.directions.length, count * 2);
  assert.equal(built.delays.length, count);
  assert.equal(built.seeds.length, count);
  assert.equal(built.sizes.length, count);
  assert.equal(built.colors.length, count * 3);

  // Union of the three line boxes.
  const minX = (80 / 1440) * 2 - 1;
  const maxX = ((80 + 560) / 1440) * 2 - 1;
  const minY = 1 - ((390 + 32) / 900) * 2;
  const maxY = 1 - (200 / 900) * 2;
  let moved = 0;
  let nearDelay = 0;
  let farDelay = 0;
  let nearCount = 0;
  let farCount = 0;
  for (let i = 0; i < count; i += 1) {
    const x = built.positions[i * 3];
    const y = built.positions[i * 3 + 1];
    assert.ok(x >= minX - 1e-6 && x <= maxX + 1e-6, "particle starts in a text line");
    assert.ok(y >= minY - 1e-6 && y <= maxY + 1e-6, "particle starts in a text line");
    assert.equal(built.positions[i * 3 + 2], 0);

    assert.ok(Number.isFinite(built.directions[i * 2]));
    assert.ok(Number.isFinite(built.directions[i * 2 + 1]));
    if (Math.hypot(built.directions[i * 2], built.directions[i * 2 + 1]) > 0.05) moved += 1;

    assert.ok(built.delays[i] >= 0 && built.delays[i] <= 1);
    assert.ok(built.seeds[i] >= 0 && built.seeds[i] <= 1);
    assert.ok(built.sizes[i] >= 1 && built.sizes[i] <= 4.7);
    for (let c = 0; c < 3; c += 1) {
      assert.ok(built.colors[i * 3 + c] >= 0 && built.colors[i * 3 + c] <= 1);
    }

    const distance = Math.hypot(x - sunNdc.x, y - sunNdc.y);
    if (distance < 1.0) {
      nearDelay += built.delays[i];
      nearCount += 1;
    } else {
      farDelay += built.delays[i];
      farCount += 1;
    }
  }
  assert.ok(moved > count * 0.9, "particles get a real travel vector");
  assert.ok(nearCount > 0 && farCount > 0);
  // Lines nearer the Sun release earlier than lines far from it.
  assert.ok(nearDelay / nearCount < farDelay / farCount);

  // Same seed → identical cloud; empty input → no particles.
  const again = buildHeroTextParticles({
    rects,
    viewport,
    sunNdc,
    count,
    rand: mulberry32(20270104),
  });
  assert.deepEqual(Array.from(again.positions), Array.from(built.positions));
  assert.equal(
    buildHeroTextParticles({
      rects: [],
      viewport,
      sunNdc,
      count,
      rand: mulberry32(1),
    }).count,
    0,
  );
});
