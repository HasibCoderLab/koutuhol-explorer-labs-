"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Sun } from "./sun";
import { viewHalfHeight, viewHalfWidth } from "./space-math";

type PlanetKey =
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

interface PlanetSpec {
  key: PlanetKey;
  texture: string;
  /** Screen composition in NDC fractions (0.5 = halfway from centre to edge). */
  nx: number;
  ny: number;
  /** Depth. Everything lives on the right half of the wide screen. */
  z: number;
  /** Radius as a fraction of the half viewport width at that depth. */
  r: number;
  spin: number;
  tilt: [number, number, number];
  phase: number;
}

interface SunSpec {
  nx: number;
  ny: number;
  z: number;
  r: number;
}

/* ------------------------------- Layouts -------------------------------- */

const WIDE_SUN: SunSpec = { nx: 0.48, ny: 0.32, z: -4.0, r: 0.2 };

const WIDE_PLANETS: PlanetSpec[] = [
  {
    key: "mercury",
    texture: "/textures/2k_mercury.jpg",
    nx: 0.2,
    ny: 0.44,
    z: -3.6,
    r: 0.027,
    spin: 0.18,
    tilt: [0.05, 0, 0.02],
    phase: 0.4,
  },
  {
    key: "venus",
    texture: "/textures/2k_venus_atmosphere.jpg",
    nx: 0.3,
    ny: -0.08,
    z: -2.0,
    r: 0.052,
    spin: -0.1,
    tilt: [0.15, 0, 0.2],
    phase: 1.3,
  },
  {
    key: "earth",
    texture: "/textures/2k_earth_daymap.jpg",
    nx: 0.57,
    ny: -0.36,
    z: 1.6,
    r: 0.13,
    spin: 0.2,
    tilt: [0, 0, 0.41],
    phase: 2.1,
  },
  {
    key: "mars",
    texture: "/textures/2k_mars.jpg",
    nx: 0.33,
    ny: 0.74,
    z: -2.6,
    r: 0.028,
    spin: 0.26,
    tilt: [0.15, 0, -0.2],
    phase: 0.2,
  },
  {
    key: "jupiter",
    texture: "/textures/2k_jupiter.jpg",
    nx: 0.95,
    ny: 0.26,
    z: -8.5,
    r: 0.135,
    spin: 0.3,
    tilt: [0.04, 0, 0.05],
    phase: 0.7,
  },
  {
    key: "saturn",
    texture: "/textures/2k_saturn.jpg",
    nx: 0.82,
    ny: -0.58,
    z: -6.0,
    r: 0.078,
    spin: 0.22,
    tilt: [0.42, 0, -0.38],
    phase: 1.9,
  },
  {
    key: "uranus",
    texture: "/textures/2k_uranus.jpg",
    nx: 0.98,
    ny: -0.2,
    z: -11,
    r: 0.055,
    spin: -0.18,
    tilt: [0.1, 0, 1.1],
    phase: 0.9,
  },
  {
    key: "neptune",
    texture: "/textures/2k_neptune.jpg",
    nx: 0.37,
    ny: -0.78,
    z: -8.2,
    r: 0.05,
    spin: 0.2,
    tilt: [0.06, 0, 0.25],
    phase: 2.4,
  },
];

const NARROW_SUN: SunSpec = { nx: 0.54, ny: 0.6, z: -8.0, r: 0.42 };

const NARROW_PLANETS: PlanetSpec[] = [
  {
    key: "mercury",
    texture: "/textures/2k_mercury.jpg",
    nx: 0.16,
    ny: 0.72,
    z: -6.5,
    r: 0.04,
    spin: 0.18,
    tilt: [0.05, 0, 0.02],
    phase: 0.4,
  },
  {
    key: "venus",
    texture: "/textures/2k_venus_atmosphere.jpg",
    nx: 0.22,
    ny: 0.3,
    z: -6.0,
    r: 0.075,
    spin: -0.1,
    tilt: [0.15, 0, 0.2],
    phase: 1.3,
  },
  {
    key: "earth",
    texture: "/textures/2k_earth_daymap.jpg",
    nx: 0.68,
    ny: 0.34,
    z: -3.2,
    r: 0.19,
    spin: 0.2,
    tilt: [0, 0, 0.41],
    phase: 2.1,
  },
  {
    key: "mars",
    texture: "/textures/2k_mars.jpg",
    nx: 0.88,
    ny: 0.72,
    z: -6.0,
    r: 0.05,
    spin: 0.26,
    tilt: [0.15, 0, -0.2],
    phase: 0.2,
  },
  {
    key: "jupiter",
    texture: "/textures/2k_jupiter.jpg",
    nx: 0.08,
    ny: 0.95,
    z: -12,
    r: 0.17,
    spin: 0.3,
    tilt: [0.04, 0, 0.05],
    phase: 0.7,
  },
  {
    key: "saturn",
    texture: "/textures/2k_saturn.jpg",
    nx: 0.9,
    ny: 0.06,
    z: -9.5,
    r: 0.14,
    spin: 0.22,
    tilt: [0.42, 0, -0.38],
    phase: 1.9,
  },
  {
    key: "uranus",
    texture: "/textures/2k_uranus.jpg",
    nx: 0.96,
    ny: 0.52,
    z: -13,
    r: 0.09,
    spin: -0.18,
    tilt: [0.1, 0, 1.1],
    phase: 0.9,
  },
  {
    key: "neptune",
    texture: "/textures/2k_neptune.jpg",
    nx: 0.1,
    ny: 0.5,
    z: -12,
    r: 0.085,
    spin: 0.2,
    tilt: [0.06, 0, 0.25],
    phase: 2.4,
  },
];

/** Narrower than this aspect → portrait / phone layout. */
const NARROW_ASPECT = 0.82;

function prepareTexture(texture: THREE.Texture, anisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
}

/* ----------------------------- Solar system ----------------------------- */

/**
 * Sun + all eight planets + Earth's Moon. Positions are derived from NDC
 * composition specs so the Sun always sits on the visual side (right on
 * desktop, upper area on phones) and never behind the hero copy column.
 */
export function SolarSystem({ low }: { low: boolean }) {
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const narrow = aspect < NARROW_ASPECT;
  const sunSpec = narrow ? NARROW_SUN : WIDE_SUN;
  const planetSpecs = narrow ? NARROW_PLANETS : WIDE_PLANETS;

  const sunPos: [number, number, number] = [
    sunSpec.nx * viewHalfWidth(sunSpec.z, aspect),
    sunSpec.ny * viewHalfHeight(sunSpec.z),
    sunSpec.z,
  ];
  const sunRadius = sunSpec.r * viewHalfWidth(sunSpec.z, aspect);

  return (
    <group>
      <ambientLight intensity={0.34} color="#cfe0ff" />
      {/* Gentle key light from the viewer's side so the naturally coloured
          textures stay readable on the camera-facing hemisphere. */}
      <directionalLight position={[5, 5, 9]} intensity={1.95} color="#fff4e6" />

      <Sun position={sunPos} radius={sunRadius} low={low} />

      {planetSpecs.map((spec) => (
        <Planet
          key={spec.key}
          spec={spec}
          position={[
            spec.nx * viewHalfWidth(spec.z, aspect),
            spec.ny * viewHalfHeight(spec.z),
            spec.z,
          ]}
          radius={spec.r * viewHalfWidth(spec.z, aspect)}
          low={low}
        />
      ))}
    </group>
  );
}

/* -------------------------------- Planets ------------------------------- */

interface PlanetProps {
  spec: PlanetSpec;
  position: [number, number, number];
  radius: number;
  low: boolean;
}

function Planet({ spec, position, radius, low }: PlanetProps) {
  const map = useTexture(spec.texture);
  useMemo(() => prepareTexture(map, low ? 2 : 8), [map, low]);

  const spinRef = useRef<THREE.Mesh>(null);
  const segments: [number, number] = low ? [26, 18] : [48, 32];

  useFrame((_, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * spec.spin;
    }
  });

  return (
    <group position={position}>
      <group rotation={spec.tilt}>
        {spec.key === "saturn" ? (
          <SaturnBody
            map={map}
            radius={radius}
            spin={spec.spin}
            phase={spec.phase}
            segments={segments}
            low={low}
          />
        ) : (
          <mesh ref={spinRef} rotation={[0, spec.phase, 0]}>
            <sphereGeometry args={[radius, segments[0], segments[1]]} />
            <meshStandardMaterial map={map} roughness={0.92} metalness={0.02} />
          </mesh>
        )}

        {spec.key === "earth" && <Atmosphere radius={radius} />}
      </group>

      {spec.key === "earth" && <Moon earthRadius={radius} low={low} />}
    </group>
  );
}

/* ------------------------------ Saturn rings ----------------------------- */

/**
 * The Solar System Scope ring texture is a horizontal radial strip
 * (u: inner → outer). RingGeometry's default UVs are planar, so remap every
 * vertex: u = normalised radius, v = 0.5 (a clean radial slice of the strip).
 */
function createSaturnRingGeometry(inner: number, outer: number, low: boolean) {
  const geometry = new THREE.RingGeometry(inner, outer, low ? 64 : 128, low ? 14 : 28);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  const span = outer - inner;

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const radius = Math.sqrt(x * x + y * y);
    uv.setXY(i, THREE.MathUtils.clamp((radius - inner) / span, 0, 1), 0.5);
  }

  uv.needsUpdate = true;
  geometry.computeBoundingSphere();
  return geometry;
}

interface SaturnBodyProps {
  map: THREE.Texture;
  radius: number;
  spin: number;
  phase: number;
  segments: [number, number];
  low: boolean;
}

function SaturnBody({ map, radius, spin, phase, segments, low }: SaturnBodyProps) {
  const ringMap = useTexture("/textures/2k_saturn_ring_alpha.png");
  useMemo(() => {
    ringMap.colorSpace = THREE.SRGBColorSpace;
    ringMap.anisotropy = low ? 2 : 8;
    ringMap.needsUpdate = true;
  }, [ringMap, low]);

  const ringGeometry = useMemo(
    () => createSaturnRingGeometry(radius * 1.32, radius * 2.34, low),
    [radius, low],
  );
  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);

  const spinRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * spin;
    }
  });

  return (
    <group>
      <mesh ref={spinRef} rotation={[0, phase, 0]}>
        <sphereGeometry args={[radius, segments[0], segments[1]]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0} />
      </mesh>

      <mesh geometry={ringGeometry} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <meshBasicMaterial
          map={ringMap}
          transparent
          opacity={0.96}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Soft shadow the globe casts on the inner ring (subtle, cheap fake) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[radius * 0.28, -0.01, radius * 0.22]}>
        <ringGeometry args={[radius * 1.0, radius * 1.55, 48]} />
        <meshBasicMaterial color="#050711" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------ Atmosphere ------------------------------ */

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 v_normal;
  varying vec3 v_view;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    v_normal = normalize(normalMatrix * normal);
    v_view = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 u_color;
  uniform float u_intensity;
  varying vec3 v_normal;
  varying vec3 v_view;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(v_normal), normalize(v_view))), 2.8);
    gl_FragColor = vec4(u_color * rim * u_intensity, rim * u_intensity);
  }
`;

/** Thin blue atmospheric halo around Earth (natural colour, additive rim). */
function Atmosphere({ radius }: { radius: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          u_color: { value: new THREE.Color("#6cc4ff") },
          u_intensity: { value: 1.05 },
        },
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh scale={1.06} renderOrder={2}>
      <sphereGeometry args={[radius, 40, 28]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/* --------------------------------- Moon --------------------------------- */

function Moon({ earthRadius, low }: { earthRadius: number; low: boolean }) {
  const map = useTexture("/textures/2k_moon.jpg");
  useMemo(() => prepareTexture(map, low ? 2 : 4), [map, low]);

  const orbitRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);

  const orbitRadius = earthRadius * 2.55;
  const moonRadius = earthRadius * 0.272;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (orbitRef.current) orbitRef.current.rotation.y += dt * 0.42;
    if (moonRef.current) moonRef.current.rotation.y -= dt * 0.42;
  });

  return (
    <group ref={orbitRef} rotation={[0.2, 0.5, 0.12]}>
      <mesh ref={moonRef} position={[orbitRadius, 0, 0]}>
        <sphereGeometry args={[moonRadius, low ? 16 : 28, low ? 12 : 20]} />
        <meshStandardMaterial map={map} roughness={1} metalness={0} />
      </mesh>
    </group>
  );
}
