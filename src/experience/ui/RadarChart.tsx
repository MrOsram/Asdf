"use client";

import { motion } from "framer-motion";
import type { RadarAxis } from "@/lib/scoring";

const SIZE = 420;
const C = SIZE / 2;
const R = 140;
const N = 6;

const pt = (i: number, r: number) => {
  const a = (Math.PI * 2 * i) / N - Math.PI / 2;
  return [C + Math.cos(a) * r, C + Math.sin(a) * r] as const;
};

/**
 * Six-axis radar drawn as a gold crest (mon). Missing axes are never drawn
 * as zero — they render as a dashed axis with a "not assessed" marker.
 */
export function RadarChart({
  axes,
  animate = true,
}: {
  axes: RadarAxis[];
  animate?: boolean;
}) {
  const rings = [0.25, 0.5, 0.75, 1];

  const present = axes
    .map((a, i) => ({ a, i }))
    .filter((x) => x.a.value !== null);

  const points = present.map(({ a, i }) => {
    const r = R * ((a.value ?? 0) / 100);
    const [x, y] = pt(i, r);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const closed = points.length >= 3;
  const path = points.join(" ");

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full" role="img"
        aria-label="نمودار شش‌محورهٔ مهارت‌ها">
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#f0654a" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#d8452f" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#c9a44c" stopOpacity="0.16" />
          </radialGradient>
          <filter id="radarGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* rings */}
        {rings.map((f) => (
          <polygon
            key={f}
            points={Array.from({ length: N }, (_, i) => pt(i, R * f).join(",")).join(" ")}
            fill="none"
            stroke="#ede4d3"
            strokeOpacity={f === 1 ? 0.32 : 0.13}
            strokeWidth={f === 1 ? 1.4 : 1}
          />
        ))}

        {/* axes */}
        {axes.map((a, i) => {
          const [x, y] = pt(i, R);
          const [lx, ly] = pt(i, R + 40);
          const missing = a.value === null;
          return (
            <g key={a.key}>
              <line
                x1={C}
                y1={C}
                x2={x}
                y2={y}
                stroke={missing ? "#a49b8a" : "#ede4d3"}
                strokeOpacity={missing ? 0.3 : 0.2}
                strokeWidth="1"
                strokeDasharray={missing ? "3 5" : undefined}
              />
              <text
                x={lx}
                y={ly - 6}
                textAnchor="middle"
                className="font-display"
                fill={missing ? "#6f695d" : "#ede4d3"}
                fontSize="17"
                fontWeight="700"
              >
                {a.label}
              </text>
              <text
                x={lx}
                y={ly + 14}
                textAnchor="middle"
                fill={missing ? "#6f695d" : "#c9a44c"}
                fontSize="15"
                fontFamily="Vazirmatn Variable, Tahoma, sans-serif"
              >
                {missing ? "—" : a.value}
              </text>
            </g>
          );
        })}

        {/* plotted shape */}
        {points.length >= 2 && (
          <motion.g
            initial={animate ? { scale: 0.25, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.35 }}
            style={{ transformOrigin: `${C}px ${C}px` }}
            filter="url(#radarGlow)"
          >
            <polygon
              points={path}
              fill="url(#radarFill)"
              stroke="#f0654a"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeDasharray={closed ? undefined : "6 4"}
            />
            {present.map(({ a, i }) => {
              const r = R * ((a.value ?? 0) / 100);
              const [x, y] = pt(i, r);
              return (
                <circle key={a.key} cx={x} cy={y} r="5" fill="#eccd87" stroke="#08090b" strokeWidth="1.5" />
              );
            })}
          </motion.g>
        )}

        <circle cx={C} cy={C} r="3" fill="#ede4d3" fillOpacity="0.6" />
      </svg>
    </div>
  );
}
