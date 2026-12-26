"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAMERA_Z } from "./space-math";

/**
 * Gentle camera parallax driven by the pointer (or a finger's position) and
 * page scroll. Values are damped so motion feels floaty, never jumpy, and the
 * offsets are small enough that the hero text column stays clear of the Sun.
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera);

  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0, scroll: 0 });
  const lookAt = useRef(new THREE.Vector3(0, 0, -10));

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const scrollTarget = THREE.MathUtils.clamp(
      window.scrollY / Math.max(window.innerHeight, 1),
      0,
      1.2,
    );

    smooth.current.x = THREE.MathUtils.damp(smooth.current.x, pointer.current.x, 2.6, dt);
    smooth.current.y = THREE.MathUtils.damp(smooth.current.y, pointer.current.y, 2.6, dt);
    smooth.current.scroll = THREE.MathUtils.damp(smooth.current.scroll, scrollTarget, 3.2, dt);

    const s = smooth.current;
    const swayX = Math.sin(t * 0.07) * 0.24;
    const swayY = Math.cos(t * 0.055) * 0.12;

    camera.position.set(
      swayX + s.x * 0.5,
      swayY - s.y * 0.28 + s.scroll * 0.6,
      CAMERA_Z + s.scroll * 0.85,
    );

    lookAt.current.set(s.x * 0.6 + swayX * 0.25, -s.y * 0.1 + s.scroll * 0.22, -10);
    camera.lookAt(lookAt.current);
  });

  return null;
}
