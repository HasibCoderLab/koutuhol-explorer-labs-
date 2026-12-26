"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before animating (ignored when reduced motion is on). */
  delay?: number;
  /** Distance travelled upwards in pixels. */
  y?: number;
}

/**
 * Scroll-triggered fade + rise built with Motion.
 *
 * - Plays once when the element enters the viewport.
 * - Reduced-motion users get the final state immediately (`animate` instead of
 *   `whileInView`), and globals.css also forces `[data-reveal]` visible inside
 *   a `prefers-reduced-motion` media query.
 * - A <noscript> style in the root layout keeps content visible without JS.
 */
export function Reveal({ children, className, delay = 0, y = 26 }: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      // 5% (not 15%) so very tall wrappers — e.g. the whole Explore browser
      // on a phone, taller than the viewport — still reveal as soon as they
      // scroll in instead of waiting for most of their height to be visible.
      viewport={{ once: true, amount: 0.05, margin: "0px 0px -6% 0px" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  );
}
