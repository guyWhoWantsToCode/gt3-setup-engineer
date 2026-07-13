"use client";

import { memo } from "react";
import { motion } from "framer-motion";

export interface BarDatum {
  label: string;
  value: number; // 0–100
  color: string;
}

/**
 * Animated vertical bar chart (pure SVG + Framer Motion springs).
 * Used for the Top Speed / Grip / Braking / Acceleration / Tire Wear panel.
 */
function PerformanceBarsInner({ data }: { data: BarDatum[] }) {
  const W = 460;
  const H = 190;
  const padB = 26;
  const padT = 18;
  const chartH = H - padB - padT;
  const slot = W / data.length;
  const barW = Math.min(46, slot * 0.52);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Performance bar chart">
      {/* gridlines */}
      {[0, 25, 50, 75, 100].map((g) => {
        const y = padT + chartH - (g / 100) * chartH;
        return (
          <g key={g}>
            <line x1={0} x2={W} y1={y} y2={y} stroke="#2a2e37" strokeWidth={g === 0 ? 1.5 : 0.5} strokeDasharray={g === 0 ? "" : "3 4"} />
            <text x={2} y={y - 3} fill="#5b616c" fontSize={8} fontFamily="monospace">
              {g}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.value / 100) * chartH;
        const x = i * slot + (slot - barW) / 2;
        return (
          <g key={d.label}>
            <motion.rect
              x={x}
              width={barW}
              rx={5}
              fill={d.color}
              animate={{ y: padT + chartH - h, height: h }}
              initial={false}
              transition={{ type: "spring", stiffness: 150, damping: 22 }}
              style={{ filter: `drop-shadow(0 0 6px ${d.color}55)` }}
            />
            <motion.text
              textAnchor="middle"
              fill="#e9ebee"
              fontSize={10.5}
              fontWeight={700}
              fontFamily="monospace"
              animate={{ x: x + barW / 2, y: padT + chartH - h - 6 }}
              transition={{ type: "spring", stiffness: 150, damping: 22 }}
            >
              {Math.round(d.value)}
            </motion.text>
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" fill="#8b919c" fontSize={9.5}>
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const PerformanceBars = memo(PerformanceBarsInner);
