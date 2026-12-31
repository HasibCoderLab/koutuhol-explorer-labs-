"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  QUALITY_SETTINGS,
  texturePath,
  type QualityLevel,
} from "@/components/experience/quality";
import { scrollStore } from "@/components/experience/scroll-store";
import { heroJourneyState } from "@/lib/scroll-progress";
import { Sun } from "./sun";
import { earthWorld } from "./earth-tracker";
import { orbitLinePositions, orbitQuaternion, planetPosition } from "./orbit-math";
import {
  MOON,
  PLANETS,
  SUN,
  isRetrograde,
  renderAxialTiltDeg,
  type PlanetSpec,
} from "./solar-config";

const DEG2RAD = Math.PI / 180;

function prepareTexture(texture: THREE.Texture, anisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
}

/**
 * Cinematic solar system: the Sun fixed at the world origin, eight planets on
 * inclined Kepler ellipses (Sun at one focus), Earth's Moon, Saturn/Uranus
 * rings and faint orbit lines. The camera framing puts the Sun near 68% of
 * the wide viewport, while the hero copy sits over a dark left scrim.
 */
export function SolarSystem({ quality }: { quality: QualityLevel }) {
  const orbitQuats = useMemo(
    () =>
      Object.fromEntries(
        PLANETS.map((spec) => [spec.key, orbitQuaternion(spec)]),
      ) as Record<PlanetSpec["key"], THREE.Quaternion>,
    [],
  );

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const pointRef = useRef<THREE.PointLight>(null);
  const directionalRef = useRef<THREE.DirectionalLight>(null);

  useEffect(
    () => () => {
      earthWorld.ready = false;
    },
    [],
  );

  // The solar blast briefly floods the planets with extra light; the values
  // return to the exact resting intensities when scroll progress is 0.
  useFrame(() => {
    const { blast } = heroJourneyState(scrollStore.get().heroProgress);
    if (ambientRef.current) ambientRef.current.intensity = 0.36 + blast * 0.1;
    if (pointRef.current) pointRef.current.intensity = 1.3 + blast * 2.4;
    if (directionalRef.current) directionalRef.current.intensity = 0.3 + blast * 0.85;
  });

  return (
    <group>
      {/* Day/night lighting comes from the Sun; a little ambient keeps the
          night side readable against the dark sky. */}
      <ambientLight ref={ambientRef} intensity={0.36} color="#b9ccff" />
      <pointLight ref={pointRef} color="#fff3de" intensity={1.3} decay={0} distance={0} />
      <directionalLight
        ref={directionalRef}
        position={[0, 8, 20]}
        intensity={0.3}
        color="#cfe0ff"
      />

      <Sun position={[0, 0, 0]} radius={SUN.bodyRadius} quality={quality} />

      <OrbitLines quality={quality} quats={orbitQuats} />

      {PLANETS.map((spec) => (
        <Planet key={spec.key} spec={spec} quat={orbitQuats[spec.key]} quality={quality} />
      ))}
    </group>
  );
}

/* ------------------------------ Orbit lines ----------------------------- */

function OrbitLines({
  quality,
  quats,
}: {
  quality: QualityLevel;
  quats: Record<PlanetSpec["key"], THREE.Quaternion>;
}) {
  const settings = QUALITY_SETTINGS[quality];
  const segments = settings.orbitSegments;
  const lines = useMemo(
    () =>
      PLANETS.map((spec) => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.BufferAttribute(
            orbitLinePositions(spec, quats[spec.key], segments),
            3,
          ),
        );
        const material = new THREE.LineBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: settings.orbitOpacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        return new THREE.Line(geometry, material);
      }),
    [quats, segments, settings.orbitOpacity],
  );

  useEffect(
    () => () => {
      for (const line of lines) {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      }
    },
    [lines],
  );

  return (
    <group>
      {lines.map((line, index) => (
        <primitive key={PLANETS[index]?.key ?? index} object={line} />
      ))}
    </group>
  );
}

/* -------------------------------- Planet -------------------------------- */

function Planet({
  spec,
  quat,
  quality,
}: {
  spec: PlanetSpec;
  quat: THREE.Quaternion;
  quality: QualityLevel;
}) {
  const map = useTexture(texturePath(spec.texture, quality));
  const settings = QUALITY_SETTINGS[quality];
  useMemo(() => prepareTexture(map, settings.anisotropy), [map, settings.anisotropy]);

  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Mesh>(null);
  const scratch = useMemo(() => new THREE.Vector3(), []);

  const tiltRad = renderAxialTiltDeg(spec.axialTiltDeg) * DEG2RAD;
  const spinDirection = isRetrograde(spec.axialTiltDeg) ? -1 : 1;
  const segments = settings.planetSegments;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const group = groupRef.current;
    if (group) {
      planetPosition(spec, quat, t, scratch);
      group.position.copy(scratch);
      if (spec.key === "earth") {
        earthWorld.position.copy(scratch);
        earthWorld.radius = spec.bodyRadius;
        earthWorld.ready = true;
      }
    }
    if (spinRef.current) {
      spinRef.current.rotation.y = t * spec.spinRate * spinDirection + spec.startAnomalyDeg;
    }
  });

  const radius = spec.bodyRadius;

  return (
    <group ref={groupRef}>
      {/* Axial tilt: the spin axis leans from the orbital normal. */}
      <group rotation={[0, 0, tiltRad]}>
        {spec.ring === "saturn" ? (
          <SaturnBody
            map={map}
            radius={radius}
            spinRef={spinRef}
            quality={quality}
          />
        ) : (
          <mesh ref={spinRef}>
            <sphereGeometry args={[radius, segments[0], segments[1]]} />
            <meshStandardMaterial map={map} roughness={0.92} metalness={0.02} />
          </mesh>
        )}

        {spec.key === "earth" && <Atmosphere radius={radius} quality={quality} />}
        {spec.ring === "uranus" && <UranusRings radius={radius} quality={quality} />}
      </group>

      {spec.hasMoon && <Moon earthRadius={radius} quality={quality} />}
    </group>
  );
}

/* ------------------------------ Saturn rings ----------------------------- */

/**
 * The Solar System Scope ring texture is a horizontal radial strip
 * (u: inner → outer). RingGeometry's UVs are planar, so remap every vertex:
 * u = normalised radius, v = 0.5.
 */
function createSaturnRingGeometry(
  inner: number,
  outer: number,
  segments: [number, number],
) {
  const geometry = new THREE.RingGeometry(inner, outer, segments[0], segments[1]);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  const span = outer - inner;

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const r = Math.sqrt(x * x + y * y);
    uv.setXY(i, THREE.MathUtils.clamp((r - inner) / span, 0, 1), 0.5);
  }

  uv.needsUpdate = true;
  geometry.computeBoundingSphere();
  return geometry;
}

function SaturnBody({
  map,
  radius,
  spinRef,
  quality,
}: {
  map: THREE.Texture;
  radius: number;
  spinRef: RefObject<THREE.Mesh | null>;
  quality: QualityLevel;
}) {
  const settings = QUALITY_SETTINGS[quality];
  const segments = settings.planetSegments;
  const ringMap = useTexture(texturePath("2k_saturn_ring_alpha.png", quality));
  useMemo(() => {
    ringMap.colorSpace = THREE.SRGBColorSpace;
    ringMap.anisotropy = settings.anisotropy;
    ringMap.needsUpdate = true;
  }, [ringMap, settings.anisotropy]);

  const ringGeometry = useMemo(
    () => createSaturnRingGeometry(radius * 1.3, radius * 1.95, settings.ringSegments),
    [radius, settings.ringSegments],
  );
  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);

  return (
    <group>
      <mesh ref={spinRef}>
        <sphereGeometry args={[radius, segments[0], segments[1]]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0} />
      </mesh>

      <mesh geometry={ringGeometry} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <meshBasicMaterial
          map={ringMap}
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Simple pale procedural rings for Uranus (real rings are dark and faint). */
function UranusRings({ radius, quality }: { radius: number; quality: QualityLevel }) {
  const settings = QUALITY_SETTINGS[quality];
  const rings = useMemo(
    () => [
      { inner: radius * 1.45, outer: radius * 1.56, opacity: 0.34 },
      { inner: radius * 1.62, outer: radius * 1.74, opacity: 0.26 },
      { inner: radius * 1.79, outer: radius * 1.86, opacity: 0.2 },
    ],
    [radius],
  );

  return (
    <group>
      {rings.map((ring, index) => (
        <mesh key={index} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <ringGeometry args={[ring.inner, ring.outer, settings.uranusRingSegments]} />
          <meshBasicMaterial
            color="#bfe9ff"
            transparent
            opacity={ring.opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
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

/** Thin blue atmospheric halo around Earth (additive rim, lit naturally). */
function Atmosphere({ radius, quality }: { radius: number; quality: QualityLevel }) {
  const segments = QUALITY_SETTINGS[quality].atmosphereSegments;
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          u_color: { value: new THREE.Color("#6cc4ff") },
          u_intensity: { value: 0.55 },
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
    <mesh scale={1.04} renderOrder={2}>
      <sphereGeometry args={[radius, segments[0], segments[1]]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/* --------------------------------- Moon --------------------------------- */

function Moon({ earthRadius, quality }: { earthRadius: number; quality: QualityLevel }) {
  const settings = QUALITY_SETTINGS[quality];
  const map = useTexture(texturePath(MOON.texture, quality));
  useMemo(() => prepareTexture(map, settings.anisotropy), [map, settings.anisotropy]);

  const orbitRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);

  const orbitRadius = earthRadius * MOON.orbitScale;
  const moonRadius = earthRadius * MOON.radiusScale;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (orbitRef.current) {
      orbitRef.current.rotation.y = 0.6 + t * ((Math.PI * 2) / MOON.periodSec);
    }
    if (moonRef.current) moonRef.current.rotation.y = -t * 0.45;
  });

  return (
    <group rotation={[MOON.inclinationDeg * DEG2RAD, 0, 0]}>
      <group ref={orbitRef}>
        <mesh ref={moonRef} position={[orbitRadius, 0, 0]}>
          <sphereGeometry
            args={[moonRadius, settings.moonSegments[0], settings.moonSegments[1]]}
          />
          <meshStandardMaterial map={map} roughness={1} metalness={0} />
        </mesh>
      </group>
    </group>
  );
}
