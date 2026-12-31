"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type PreviewId = "human-science" | "what-if" | "real-world-mysteries";

export function ThemeWorldPreview({
  id,
  className,
}: {
  id: PreviewId;
  className?: string;
}) {
  if (id === "human-science") return <MindPreview className={className} />;
  if (id === "what-if") return <WhatIfPreview className={className} />;
  return <MysteryPreview className={className} />;
}

function usePointer() {
  const ref = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState({ x: 0.5, y: 0.5, active: false });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPoint({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    });
  };
  const onLeave = () => setPoint((p) => ({ ...p, active: false }));

  return { ref, point, onMove, onLeave };
}

function MindPreview({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const { ref, point, onMove, onLeave } = usePointer();
  const nodes = [
    [18, 28], [35, 18], [55, 14], [74, 26], [84, 46],
    [72, 64], [52, 74], [30, 66], [16, 50], [42, 40],
    [60, 36], [48, 54], [66, 50], [28, 44],
  ];
  const links: Array<[number, number]> = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],
    [0,9],[1,9],[2,10],[3,10],[4,12],[5,12],[6,11],[7,11],[8,13],[9,10],[10,12],[12,11],[11,9],[13,9],[13,7],[10,11],
  ];

  return (
    <div
      ref={ref}
      onPointerMove={reduceMotion ? undefined : onMove}
      onPointerLeave={reduceMotion ? undefined : onLeave}
      className={cn("relative mx-auto mt-2 -mb-2 aspect-square w-[64%] max-w-[230px]", className)}
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(168,85,247,0.28),rgba(11,16,36,0.0)_68%)]" />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        <defs>
          <filter id="mind-glow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {links.map(([a, b], i) => {
          const ax = nodes[a][0];
          const ay = nodes[a][1];
          const bx = nodes[b][0];
          const by = nodes[b][1];
          const mx = (ax + bx) / 2 / 100;
          const my = (ay + by) / 2 / 100;
          const dx = mx - point.x;
          const dy = my - point.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const hot = point.active ? Math.max(0, 1 - dist / 0.28) : 0;
          return (
            <line
              key={i}
              x1={ax}
              y1={ay}
              x2={bx}
              y2={by}
              stroke={hot > 0.1 ? "#D946EF" : "#A855F7"}
              strokeOpacity={0.18 + hot * 0.75}
              strokeWidth={0.5 + hot * 1.1}
              style={{ transition: reduceMotion ? "none" : "stroke-opacity 180ms linear, stroke-width 180ms linear" }}
            />
          );
        })}
        {nodes.map(([x, y], i) => {
          const dx = x / 100 - point.x;
          const dy = y / 100 - point.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const hot = point.active ? Math.max(0, 1 - dist / 0.24) : 0;
          return (
            <g key={i} filter={hot > 0.2 ? "url(#mind-glow)" : undefined}>
              <circle
                cx={x}
                cy={y}
                r={1.6 + hot * 1.8}
                fill={hot > 0.15 ? "#F0ABFC" : "#C084FC"}
                fillOpacity={0.55 + hot * 0.45}
                style={{ transition: reduceMotion ? "none" : "all 180ms linear" }}
              />
            </g>
          );
        })}
        {!reduceMotion && (
          <circle cx="50" cy="45" r="28" fill="none" stroke="#D946EF" strokeOpacity="0.12" strokeDasharray="2 4">
            <animateTransform attributeName="transform" type="rotate" from="0 50 45" to="360 50 45" dur="28s" repeatCount="indefinite" />
          </circle>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-latin text-[9px] font-semibold tracking-[0.2em] text-fuchsia-200/70 uppercase">
        Neural signals
      </div>
    </div>
  );
}

const WHAT_IF_STATES = [
  { name: "Calm", colorA: "#1d4ed8", colorB: "#00D9FF", ring: "#67e8f9", land: "#38bdf8" },
  { name: "Storm", colorA: "#6d28d9", colorB: "#D946EF", ring: "#f0abfc", land: "#a855f7" },
  { name: "Frozen", colorA: "#0f766e", colorB: "#67e8f9", ring: "#e0f2fe", land: "#99f6e4" },
] as const;

function WhatIfPreview({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const state = WHAT_IF_STATES[index];

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % WHAT_IF_STATES.length), 2200);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  return (
    <div
      className={cn("relative mx-auto mt-2 -mb-2 aspect-square w-[64%] max-w-[230px]", className)}
      aria-hidden="true"
      onPointerEnter={() => setIndex((i) => (i + 1) % WHAT_IF_STATES.length)}
    >
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(0,217,255,0.2),rgba(11,16,36,0.0)_68%)]" />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        <defs>
          <radialGradient id={`whatif-${index}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={state.colorB} />
            <stop offset="100%" stopColor={state.colorA} />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="52" rx="38" ry="12" fill="none" stroke={state.ring} strokeOpacity="0.28" />
        <circle cx="50" cy="48" r="24" fill={`url(#whatif-${index})`} style={{ transition: reduceMotion ? "none" : "fill 600ms ease" }} />
        <path d="M34 44c4-6 10-8 16-6 4 2 8 2 12-2 2 6-1 14-8 18-8 5-16 2-20-10Z" fill={state.land} fillOpacity="0.35" />
        <path d="M58 54c4 1 7 4 8 8-5 3-11 3-16 0 1-4 4-7 8-8Z" fill={state.land} fillOpacity="0.28" />
        <ellipse cx="50" cy="52" rx="38" ry="12" fill="none" stroke={state.ring} strokeOpacity="0.55" strokeDasharray="70 170" />
        {!reduceMotion && (
          <g>
            <circle cx="50" cy="48" r="28" fill="none" stroke={state.ring} strokeOpacity="0.12" strokeDasharray="3 6">
              <animateTransform attributeName="transform" type="rotate" from="0 50 48" to="360 50 48" dur="18s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-latin text-[9px] font-semibold tracking-[0.2em] text-cyan-100/75 uppercase">
        {state.name} world
      </div>
    </div>
  );
}

function MysteryPreview({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const { ref, point, onMove, onLeave } = usePointer();
  const px = point.active ? point.x * 100 : 50;
  const py = point.active ? point.y * 100 : 45;
  const maskId = "mystery-mask";

  return (
    <div
      ref={ref}
      onPointerMove={reduceMotion ? undefined : onMove}
      onPointerLeave={reduceMotion ? undefined : onLeave}
      className={cn("relative mx-auto mt-2 -mb-2 aspect-square w-[64%] max-w-[230px]", className)}
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(217,70,239,0.16),rgba(11,16,36,0.0)_70%)]" />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        <defs>
          <radialGradient id={maskId} cx={`${px}%`} cy={`${py}%`} r="32%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="mystery-reveal">
            <rect width="100" height="100" fill="black" />
            <rect width="100" height="100" fill={`url(#${maskId})`} />
          </mask>
        </defs>
        {/* Base faint layer */}
        <g opacity="0.28">
          <circle cx="50" cy="50" r="24" fill="none" stroke="#A855F7" strokeWidth="0.8" />
          <path d="M30 64 L45 36 L58 58 L72 30" fill="none" stroke="#D946EF" strokeWidth="0.8" />
          <circle cx="45" cy="36" r="1.8" fill="#F0ABFC" />
          <circle cx="72" cy="30" r="1.8" fill="#F0ABFC" />
          <circle cx="58" cy="58" r="1.8" fill="#F0ABFC" />
          <text x="22" y="78" fontSize="7" fill="#C084FC" fontFamily="sans-serif">?</text>
          <text x="74" y="74" fontSize="6" fill="#C084FC" fontFamily="sans-serif">?</text>
        </g>
        {/* Revealed layer */}
        <g mask={reduceMotion ? undefined : "url(#mystery-reveal)"} opacity={reduceMotion ? 0.9 : 1}>
          <circle cx="50" cy="50" r="24" fill="none" stroke="#D946EF" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="10" fill="none" stroke="#00D9FF" strokeWidth="0.8" />
          <path d="M30 64 L45 36 L58 58 L72 30" fill="none" stroke="#F0ABFC" strokeWidth="1.2" />
          <circle cx="45" cy="36" r="2.4" fill="#F0ABFC" />
          <circle cx="72" cy="30" r="2.4" fill="#F0ABFC" />
          <circle cx="58" cy="58" r="2.4" fill="#F0ABFC" />
          <circle cx="50" cy="50" r="2.2" fill="#00D9FF" />
          <path d="M20 50H80M50 20V80" stroke="#A855F7" strokeOpacity="0.25" />
          <text x="22" y="78" fontSize="7" fill="#F5D0FE" fontFamily="sans-serif">?</text>
          <text x="74" y="74" fontSize="6" fill="#F5D0FE" fontFamily="sans-serif">?</text>
        </g>
        {!reduceMotion && !point.active && (
          <circle cx="50" cy="45" r="18" fill="none" stroke="#D946EF" strokeOpacity="0.18">
            <animate attributeName="r" values="16;20;16" dur="3.6s" repeatCount="indefinite" />
          </circle>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-latin text-[9px] font-semibold tracking-[0.2em] text-fuchsia-200/70 uppercase">
        Reveal the unknown
      </div>
    </div>
  );
}
