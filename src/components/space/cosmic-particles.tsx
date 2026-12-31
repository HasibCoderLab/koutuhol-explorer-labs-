"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  QUALITY_SETTINGS,
  texturePath,
  type QualityLevel,
} from "@/components/experience/quality";
import { gaussian, mulberry32 } from "./space-math";

const TAU = Math.PI * 2;

/* --------------------------------- Stars -------------------------------- */

const STAR_VERTEX = /* glsl */ `
  attribute vec3 a_color;
  attribute float a_size;
  attribute float a_phase;
  uniform float u_time;
  uniform float u_pixelRatio;
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = max(-mv.z, 1.0);
    float twinkle = 0.72 + 0.28 * sin(u_time * (0.55 + a_phase * 0.8) + a_phase * 37.0);
    float size = a_size * u_pixelRatio * clamp(62.0 / dist, 0.6, 2.1);
    gl_PointSize = max(size, 1.0);

    v_color = a_color;
    v_alpha = twinkle;
  }
`;

const STAR_FRAGMENT = /* glsl */ `
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.4);
    if (glow < 0.004) discard;
    gl_FragColor = vec4(v_color, glow * v_alpha);
  }
`;

const STAR_PALETTE = ["#F8FAFC", "#F8FAFC", "#F8FAFC", "#D9F3FF", "#9CC8FF", "#C9B8FF", "#F0ABFC"];

function buildStars(count: number) {
  const rand = mulberry32(20261226);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const palette = STAR_PALETTE.map((hex) => new THREE.Color(hex));

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() * 2 - 1) * 54;
    positions[i * 3 + 1] = (rand() * 2 - 1) * 31;
    positions[i * 3 + 2] = -98 + rand() * 80;

    const base = palette[Math.floor(rand() * palette.length)];
    const brightness = 0.5 + rand() * 0.5;
    colors[i * 3] = base.r * brightness;
    colors[i * 3 + 1] = base.g * brightness;
    colors[i * 3 + 2] = base.b * brightness;

    sizes[i] = 0.55 + Math.pow(rand(), 3.4) * 1.85;
    phases[i] = rand();
  }

  return { positions, colors, sizes, phases };
}

function StarLayer({ count, dpr }: { count: number; dpr: number }) {
  const data = useMemo(() => buildStars(count), [count]);
  const pointsRef = useRef<THREE.Points>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          u_time: { value: 0 },
          u_pixelRatio: { value: dpr },
        },
        vertexShader: STAR_VERTEX,
        fragmentShader: STAR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [dpr],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    material.uniforms.u_time.value = state.clock.elapsedTime;
    if (pointsRef.current) {
      pointsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.018) * 0.025;
    }
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-a_color" args={[data.colors, 3]} />
        <bufferAttribute attach="attributes-a_size" args={[data.sizes, 1]} />
        <bufferAttribute attach="attributes-a_phase" args={[data.phases, 1]} />
      </bufferGeometry>
      <primitive object={material} attach="material" />
    </points>
  );
}

/* -------------------------------- Galaxy -------------------------------- */

const GALAXY_VERTEX = /* glsl */ `
  attribute vec3 a_color;
  attribute float a_size;
  attribute float a_phase;
  uniform float u_time;
  uniform float u_pixelRatio;
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = max(-mv.z, 1.0);
    float shimmer = 0.82 + 0.18 * sin(u_time * 0.5 + a_phase * 40.0);
    float size = a_size * u_pixelRatio * clamp(0.62 + 36.0 / dist, 0.6, 2.6);
    gl_PointSize = max(size, 1.0);

    v_color = a_color;
    v_alpha = shimmer;
  }
`;

const GALAXY_FRAGMENT = /* glsl */ `
  varying vec3 v_color;
  varying float v_alpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.1);
    if (glow < 0.004) discard;
    gl_FragColor = vec4(v_color, glow * v_alpha * 0.9);
  }
`;

const GALAXY_STOPS = ["#F8FAFC", "#A5ECFF", "#3EA1FF", "#A855F7", "#E879F9"];

function sampleGradient(stops: THREE.Color[], t: number, target: THREE.Color) {
  const clamped = THREE.MathUtils.clamp(t, 0, 0.9999);
  const scaled = clamped * (stops.length - 1);
  const index = Math.floor(scaled);
  return target.copy(stops[index]).lerp(stops[index + 1], scaled - index);
}

function buildGalaxy(count: number) {
  const rand = mulberry32(77123);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const stops = GALAXY_STOPS.map((hex) => new THREE.Color(hex));
  const color = new THREE.Color();

  const ARMS = 3;
  const MAX_RADIUS = 15.2;
  const HALO_RATIO = 0.2;

  for (let i = 0; i < count; i++) {
    const isHalo = rand() < HALO_RATIO;
    let radius: number;
    let angle: number;

    if (isHalo) {
      radius = Math.sqrt(rand()) * MAX_RADIUS;
      angle = rand() * TAU;
    } else {
      const arm = Math.floor(rand() * ARMS);
      const t = Math.pow(rand(), 0.62);
      radius = 0.55 + t * MAX_RADIUS;
      angle = (arm / ARMS) * TAU + t * 3.9 + gaussian(rand) * (0.13 + 0.3 * t);
    }

    const radial = isHalo ? radius : radius + gaussian(rand) * 0.5;
    const x = Math.cos(angle) * radial;
    const z = Math.sin(angle) * radial;
    const thickness = (0.08 + 0.6 * Math.exp(-radius / 5)) * (isHalo ? 1.6 : 1);
    const y = gaussian(rand) * thickness;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const tColor = THREE.MathUtils.clamp(radius / MAX_RADIUS + (rand() - 0.5) * 0.16, 0, 1);
    sampleGradient(stops, tColor, color);
    const brightness = (isHalo ? 0.55 : 0.78) + rand() * 0.24;
    colors[i * 3] = color.r * brightness;
    colors[i * 3 + 1] = color.g * brightness;
    colors[i * 3 + 2] = color.b * brightness;

    const isCore = radius < 1.6;
    sizes[i] = isCore ? 1.5 + rand() * 0.9 : 0.55 + Math.pow(rand(), 2.2) * 1.25;
    phases[i] = rand();
  }

  return { positions, colors, sizes, phases };
}

function Galaxy({ count, dpr }: { count: number; dpr: number }) {
  const data = useMemo(() => buildGalaxy(count), [count]);
  const spinRef = useRef<THREE.Group>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          u_time: { value: 0 },
          u_pixelRatio: { value: dpr },
        },
        vertexShader: GALAXY_VERTEX,
        fragmentShader: GALAXY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [dpr],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    material.uniforms.u_time.value = state.clock.elapsedTime;
    if (spinRef.current) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * 0.045;
    }
  });

  return (
    <group position={[-15.5, 8.8, -46]} rotation={[1.2, 0.1, 0.55]}>
      <group ref={spinRef}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
            <bufferAttribute attach="attributes-a_color" args={[data.colors, 3]} />
            <bufferAttribute attach="attributes-a_size" args={[data.sizes, 1]} />
            <bufferAttribute attach="attributes-a_phase" args={[data.phases, 1]} />
          </bufferGeometry>
          <primitive object={material} attach="material" />
        </points>
      </group>
    </group>
  );
}

/* -------------------------------- Nebula -------------------------------- */

const NEBULA_VERTEX = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAGMENT = /* glsl */ `
  uniform float u_time;
  uniform float u_opacity;
  uniform float u_seed;
  uniform vec3 u_colorA;
  uniform vec3 u_colorB;
  varying vec2 v_uv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = rot * p;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 p = v_uv * 2.0 - 1.0;
    float r = length(p * vec2(1.0, 1.08));
    vec2 drift = vec2(u_seed * 3.1, u_seed * 1.7);
    vec2 q = p * 2.3 + drift + vec2(u_time * 0.012, 0.0);
    q += fbm(q * 0.7 - u_time * 0.008) * 0.9;

    float n = fbm(q);
    float wisps = smoothstep(0.28, 0.82, n);
    float falloff = smoothstep(1.0, 0.08, r);
    falloff = pow(falloff, 1.7);

    float alpha = falloff * wisps * u_opacity;
    vec3 color = mix(u_colorA, u_colorB, clamp(n * 1.35 - 0.1, 0.0, 1.0));
    // Add a little brightness to the densest filaments.
    color += vec3(0.12) * smoothstep(0.62, 0.9, n);
    gl_FragColor = vec4(color, alpha);
  }
`;

interface NebulaSpec {
  position: [number, number, number];
  size: [number, number];
  colorA: string;
  colorB: string;
  opacity: number;
  seed: number;
  rotation: number;
}

const NEBULA_SPECS: NebulaSpec[] = [
  {
    position: [11, 5.2, -36],
    size: [44, 30],
    colorA: "#A855F7",
    colorB: "#168BFF",
    opacity: 0.5,
    seed: 1.7,
    rotation: 0.25,
  },
  {
    position: [-17, -8.5, -46],
    size: [50, 30],
    colorA: "#00D9FF",
    colorB: "#168BFF",
    opacity: 0.3,
    seed: 4.2,
    rotation: -0.35,
  },
  {
    position: [-7, 16, -56],
    size: [46, 24],
    colorA: "#D946EF",
    colorB: "#A855F7",
    opacity: 0.3,
    seed: 9.1,
    rotation: 0.18,
  },
];

function NebulaPlane({ spec, phaseOffset }: { spec: NebulaSpec; phaseOffset: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      u_time: { value: phaseOffset },
      u_opacity: { value: spec.opacity },
      u_seed: { value: spec.seed },
      u_colorA: { value: new THREE.Color(spec.colorA) },
      u_colorB: { value: new THREE.Color(spec.colorB) },
    }),
    [phaseOffset, spec.opacity, spec.seed, spec.colorA, spec.colorB],
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.u_time.value = state.clock.elapsedTime + phaseOffset;
    }
  });

  return (
    <mesh
      position={spec.position}
      rotation={[0, 0, spec.rotation]}
      scale={[spec.size[0], spec.size[1], 1]}
    >
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={NEBULA_VERTEX}
        fragmentShader={NEBULA_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ------------------------------- Milky Way ------------------------------- */

const MILKY_VERTEX = /* glsl */ `
  varying vec2 v_uv;
  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MILKY_FRAGMENT = /* glsl */ `
  uniform sampler2D u_map;
  uniform float u_opacity;
  varying vec2 v_uv;

  void main() {
    vec3 tex = texture2D(u_map, v_uv).rgb;

    // Elliptical vignette + edge fades so the rectangular plane boundary can
    // never show as a straight seam in the sky.
    vec2 centered = v_uv * 2.0 - 1.0;
    float radial = length(centered * vec2(1.0, 1.12));
    float mask = 1.0 - smoothstep(0.42, 0.98, radial);
    mask *= smoothstep(0.0, 0.14, v_uv.x) * smoothstep(0.0, 0.14, 1.0 - v_uv.x);
    mask *= smoothstep(0.0, 0.2, v_uv.y) * smoothstep(0.0, 0.2, 1.0 - v_uv.y);

    // The source is an equirectangular sky map with a dark background; keep
    // only its brighter stars and galactic band before adding them on top of
    // our own procedural starfield.
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));
    vec3 color = tex * smoothstep(0.012, 0.26, lum) * 0.9;
    gl_FragColor = vec4(color, mask * u_opacity);
  }
`;

function MilkyWayBand({
  anisotropy,
  opacity,
  quality,
}: {
  anisotropy: number;
  opacity: number;
  quality: QualityLevel;
}) {
  const texture = useTexture(texturePath("2k_stars_milky_way.jpg", quality));
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
  }, [texture, anisotropy]);

  const uniforms = useMemo(
    () => ({
      u_map: { value: texture },
      u_opacity: { value: opacity },
    }),
    [texture, opacity],
  );

  return (
    <mesh position={[-6, 16, -80]} rotation={[0.22, 0.28, 0.5]} renderOrder={-5}>
      <planeGeometry args={[175, 64]} />
      <shaderMaterial
        vertexShader={MILKY_VERTEX}
        fragmentShader={MILKY_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ------------------------------- Composite ------------------------------- */

export function CosmicParticles({ quality }: { quality: QualityLevel }) {
  const settings = QUALITY_SETTINGS[quality];
  const dpr = useThree((state) => state.viewport.dpr);
  const pixelRatio = Math.min(dpr, 2);
  const nebulas = NEBULA_SPECS.slice(0, settings.nebulaCount);

  return (
    <group>
      <MilkyWayBand
        anisotropy={Math.min(settings.anisotropy, 4)}
        opacity={settings.milkyWayOpacity}
        quality={quality}
      />
      {nebulas.map((spec, index) => (
        <NebulaPlane key={spec.seed} spec={spec} phaseOffset={index * 17.3} />
      ))}
      <Galaxy count={settings.galaxyCount} dpr={pixelRatio} />
      <StarLayer count={settings.starCount} dpr={pixelRatio} />
    </group>
  );
}
