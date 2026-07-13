"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { AnimatedNumber } from "./AnimatedNumber";

interface MetricBarProps {
  label: string;
  value: number; // 0–100
  /** When true, high values are bad (tire wear) and colour inverts. */
  invert?: boolean;
  /** Optional absolute readout to show instead of the 0–100 value. */
  display?: string;
  accent?: "orange" | "blue";
}

function colorFor(value: number, invert: boolean): string {
  const v = invert ? 100 - value : value;
  if (v >= 66) return "#33d17a";
  if (v >= 40) return "#ffcf33";
  return "#ff4d4d";
}

/** Animated horizontal progress bar for a single 0–100 performance metric. */
function MetricBarInner({ label, value, invert = false, display, accent }: MetricBarProps) {
  const barColor = accent === "orange" ? "#ff7a1a" : accent === "blue" ? "#3b9eff" : colorFor(value, invert);
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-[12px] font-medium text-gray-400">{label}</span>
        <span className="font-mono text-[12px] font-semibold tabular-nums text-white">
          {display ?? <AnimatedNumber value={value} />}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line/70">
        <motion.div
          className="h-full rounded-full"
          animate={{ width: `${value}%`, backgroundColor: barColor }}
          transition={{ type: "spring", stiffness: 170, damping: 26 }}
          style={{ boxShadow: `0 0 8px ${barColor}66` }}
        />
      </div>
    </div>
  );
}

export const MetricBar = memo(MetricBarInner);
