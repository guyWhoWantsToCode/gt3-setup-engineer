"use client";

import { memo } from "react";
import { motion } from "framer-motion";

export interface RadarDatum {
  label: string;
  value: number; // 0–100
}

interface RadarChartProps {
  data: RadarDatum[];
  /** Optional second series (ghost) — used to overlay saved Setup A. */
  ghost?: RadarDatum[];
}

const SIZE = 300;
const CX = SIZE / 2;
const CY = SIZE / 2 + 4;
const R = 104;

/** Converts a metric value on axis `i` of `n` into an x,y point. */
function point(i: number, n: number, value: number): [number, number] {
  const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
  const r = (value / 100) * R;
  return [CX + Math.cos(angle) * r, CY + Math.sin(angle) * r];
}

function polygonPath(data: RadarDatum[]): string {
  return (
    data.map((d, i) => point(i, data.length, d.value).join(",")).join(" ")
  );
}

/** Animated radar / spider chart comparing overall car performance. */
function RadarChartInner({ data, ghost }: RadarChartProps) {
  const n = data.length;
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[340px]" role="img" aria-label="Performance radar chart">
      {/* concentric rings */}
      {[25, 50, 75, 100].map((ring) => (
        <polygon
          key={ring}
          points={data.map((_, i) => point(i, n, ring).join(",")).join(" ")}
          fill="none"
          stroke="#2a2e37"
          strokeWidth={ring === 100 ? 1.2 : 0.6}
        />
      ))}
      {/* spokes + labels */}
      {data.map((d, i) => {
        const [x, y] = point(i, n, 100);
        const [lx, ly] = point(i, n, 122);
        return (
          <g key={d.label}>
            <line x1={CX} y1={CY} x2={x} y2={y} stroke="#2a2e37" strokeWidth={0.6} />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#8b919c"
              fontSize={9.5}
            >
              {d.label}
            </text>
          </g>
        );
      })}
      {/* ghost series (Setup A) */}
      {ghost && (
        <motion.polygon
          animate={{ points: polygonPath(ghost) }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          fill="rgba(59,158,255,0.12)"
          stroke="#3b9eff"
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />
      )}
      {/* live series */}
      <motion.polygon
        animate={{ points: polygonPath(data) }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        fill="rgba(255,122,26,0.16)"
        stroke="#ff7a1a"
        strokeWidth={2}
        style={{ filter: "drop-shadow(0 0 8px rgba(255,122,26,0.4))" }}
      />
      {data.map((d, i) => {
        const [x, y] = point(i, n, d.value);
        return (
          <motion.circle
            key={d.label}
            animate={{ cx: x, cy: y }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            r={3}
            fill="#ff7a1a"
          />
        );
      })}
    </svg>
  );
}

export const RadarChart = memo(RadarChartInner);
