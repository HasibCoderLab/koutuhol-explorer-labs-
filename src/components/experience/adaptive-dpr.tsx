"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

interface AdaptiveDprProps {
  min: number;
  max: number;
}

const WINDOW_SECONDS = 1.2;
const LOW_FPS = 42;
const HIGH_FPS = 57;
const DPR_STEP = 0.25;

/**
 * Watches real frame rate and trims pixel ratio when the GPU cannot keep up.
 *
 * Lowering DPR reduces fill-rate cost immediately without rebuilding
 * geometry or textures. It only steps back up after several calm windows so
 * quality never oscillates on the edge of a threshold. The hard min/max come
 * from the active quality tier.
 */
export function AdaptiveDpr({ min, max }: AdaptiveDprProps) {
  const gl = useThree((state) => state.gl);
  const setDpr = useThree((state) => state.setDpr);

  const windowTime = useRef(0);
  const windowFrames = useRef(0);
  const lowStreak = useRef(0);
  const highStreak = useRef(0);

  useFrame((_state, delta) => {
    // Skip the first frame after a pause/tab switch, where delta is huge.
    if (delta > 0.25) return;

    windowTime.current += delta;
    windowFrames.current += 1;
    if (windowTime.current < WINDOW_SECONDS) return;

    const fps = windowFrames.current / windowTime.current;
    windowTime.current = 0;
    windowFrames.current = 0;

    const current = gl.getPixelRatio();

    if (fps < LOW_FPS) {
      highStreak.current = 0;
      lowStreak.current += 1;
      if (lowStreak.current >= 2 && current > min + 0.01) {
        setDpr(Math.max(min, current - DPR_STEP));
        lowStreak.current = 0;
      }
      return;
    }

    if (fps > HIGH_FPS) {
      lowStreak.current = 0;
      highStreak.current += 1;
      if (highStreak.current >= 4 && current < max - 0.01) {
        setDpr(Math.min(max, current + DPR_STEP / 2));
        highStreak.current = 0;
      }
      return;
    }

    lowStreak.current = 0;
    highStreak.current = 0;
  });

  return null;
}
