"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/components/experience/scroll-store";
import { heroJourneyState } from "@/lib/scroll-progress";
import { TAN_HALF_FOV, getFraming } from "./solar-config";

/**
 * Fixed-distance cinematic camera, slightly above the orbital plane (~20-22°)
 * with a gentle pointer parallax that orbits the camera around the Sun. The
 * Sun centre stays at the configured screen position (68% width on desktop,
 * upper centre on phones) because the framing yaw/pitch offsets are applied
 * after lookAt. Never zooms automatically.
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const aspect = size.width / Math.max(size.height, 1);
  const framing = useMemo(() => getFraming(aspect), [aspect]);

  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });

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

  // Apply the resting pose immediately so the first painted frame is framed.
  useEffect(() => {
    const yaw = Math.atan(framing.sunNdcX * TAN_HALF_FOV * aspect);
    const pitch = Math.atan(framing.sunNdcY * TAN_HALF_FOV);
    const elev = (framing.elevationDeg * Math.PI) / 180;
    camera.position.set(
      0,
      Math.sin(elev) * framing.distance,
      Math.cos(elev) * framing.distance,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    camera.rotateY(yaw);
    camera.rotateX(-pitch);
    camera.updateMatrixWorld();
  }, [camera, framing, aspect]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smooth.current.x = THREE.MathUtils.damp(smooth.current.x, pointer.current.x, 2.4, dt);
    smooth.current.y = THREE.MathUtils.damp(smooth.current.y, pointer.current.y, 2.4, dt);

    const sx = smooth.current.x + Math.sin(t * 0.11) * 0.12;
    const sy = smooth.current.y + Math.cos(t * 0.09) * 0.08;

    const azimuth = sx * framing.parallaxAzimuth;
    const elevation =
      (framing.elevationDeg * Math.PI) / 180 - sy * framing.parallaxElevation;

    // Gentle scroll-linked push-in as the Sun swells and releases the blast.
    // At progress 0 the factor is exactly 1, so the resting framing is intact.
    const { sunSwell, blast } = heroJourneyState(scrollStore.get().heroProgress);
    const push = 1 - (sunSwell - 1) * 0.09 - blast * 0.05;
    const distance = framing.distance * push;

    const horizontal = Math.cos(elevation) * distance;
    camera.position.set(
      Math.sin(azimuth) * horizontal,
      Math.sin(elevation) * distance,
      Math.cos(azimuth) * horizontal,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);

    // Keep the Sun anchored at the composition point while the camera moves.
    const yaw = Math.atan(framing.sunNdcX * TAN_HALF_FOV * aspect);
    const pitch = Math.atan(framing.sunNdcY * TAN_HALF_FOV);
    camera.rotateY(yaw);
    camera.rotateX(-pitch);
  });

  return null;
}
