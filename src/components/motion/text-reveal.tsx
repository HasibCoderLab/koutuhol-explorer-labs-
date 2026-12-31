"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface TextRevealProps {
  /** Text to animate. Split by whitespace only (safe for Bengali words). */
  text: string;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  className?: string;
  /** Delay before the first word/line starts. */
  delay?: number;
  /** Stagger between words. */
  stagger?: number;
  /** Vertical travel in px. */
  y?: number;
  /** Render as a single block reveal instead of per-word spans. */
  mode?: "words" | "block";
}

/**
 * Animated typography that keeps real text in the DOM.
 *
 * - Splits by whitespace only, so Bengali/Unicode words are never broken into
 *   characters/graphemes.
 * - Reduced motion: renders the final visible state immediately.
 * - No-JS: `[data-reveal]` is forced visible by the root layout noscript style
 *   and the globals reduced-motion rule.
 */
export function TextReveal({
  text,
  as = "span",
  className,
  delay = 0,
  stagger = 0.045,
  y = 18,
  mode = "words",
}: TextRevealProps) {
  const reduceMotion = useReducedMotion();
  const Tag = motion[as] as typeof motion.span;
  const tokens = mode === "words" ? text.trim().split(/\s+/).filter(Boolean) : [text];

  if (mode === "block" || tokens.length <= 1) {
    return (
      <Tag
        data-reveal=""
        className={cn("inline-block", className)}
        initial={{ opacity: 0, y }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, amount: 0.2, margin: "0px 0px -8% 0px" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }
        }
      >
        {text}
      </Tag>
    );
  }

  return (
    <Tag
      className={cn("inline", className)}
      initial="hidden"
      whileInView={reduceMotion ? undefined : "show"}
      animate={reduceMotion ? "show" : undefined}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px -8% 0px" }}
      aria-label={text}
    >
      {tokens.map((token, index) => (
        <span
          key={`${index}-${token}`}
          className="inline-block overflow-hidden align-[inherit] pb-[0.08em]"
          aria-hidden="true"
        >
          <motion.span
            data-reveal=""
            className="inline-block will-change-transform"
            variants={{
              hidden: { opacity: 0, y, filter: "blur(4px)" },
              show: {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                transition: {
                  duration: 0.62,
                  delay: delay + index * stagger,
                  ease: [0.22, 1, 0.36, 1],
                },
              },
            }}
          >
            {token}
            {index < tokens.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface RevealLineProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealLine({ children, className, delay = 0, y = 16 }: RevealLineProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      data-reveal=""
      className={cn("inline-block", className)}
      initial={{ opacity: 0, y }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px -8% 0px" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.span>
  );
}
