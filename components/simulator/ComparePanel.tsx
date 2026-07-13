"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { Performance, SavedSetup } from "@/lib/types";

interface ComparePanelProps {
  saved: SavedSetup | null;
  current: Performance;
  onSave: () => void;
  onClear: () => void;
}

/** Metrics compared between saved Setup A and the live Setup B. */
const COMPARE_ROWS: { key: keyof Performance; label: string; invert?: boolean; unit?: string; decimals?: number }[] = [
  { key: "overallScore", label: "Overall Score" },
  { key: "topSpeed", label: "Top Speed", unit: "km/h", decimals: 1 },
  { key: "corneringGrip", label: "Cornering Grip" },
  { key: "acceleration", label: "Acceleration" },
  { key: "brakingStability", label: "Braking Stability" },
  { key: "driverConfidence", label: "Driver Confidence" },
  { key: "setupBalance", label: "Setup Balance" },
  { key: "tireWear", label: "Tire Wear", invert: true },
  { key: "fuelConsumption", label: "Fuel Use", invert: true, unit: "L/lap", decimals: 2 },
];

/**
 * Compare mode: snapshot the current car as Setup A, keep tuning, and see
 * per-metric deltas against the live Setup B. Green = improvement.
 */
function ComparePanelInner({ saved, current, onSave, onClear }: ComparePanelProps) {
  return (
    <div className="glass p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="eyebrow">Compare Mode</h3>
        <div className="flex gap-2">
          <button
            onClick={onSave}
            className="rounded-lg border border-signal/50 bg-signal/10 px-3 py-1.5 text-[12px] font-semibold text-signal transition-all hover:bg-signal/20"
          >
            {saved ? "Re-save Setup A" : "Save as Setup A"}
          </button>
          {saved && (
            <button
              onClick={onClear}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-[12px] text-gray-400 transition-colors hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {!saved ? (
        <p className="text-[13px] leading-relaxed text-muted">
          Save the current car as <span className="text-signal">Setup A</span>, keep adjusting,
          and every change will be scored against it here.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/[0.06]">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.03] text-left text-muted">
                <th className="px-3 py-2 font-medium">Metric</th>
                <th className="px-3 py-2 text-right font-medium text-signal">A (saved)</th>
                <th className="px-3 py-2 text-right font-medium text-accent">B (live)</th>
                <th className="px-3 py-2 text-right font-medium">Δ</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => {
                const a = saved.performance[row.key] as number;
                const b = current[row.key] as number;
                const delta = b - a;
                // For inverted metrics (wear, fuel use) a decrease is the improvement.
                const improved = row.invert ? delta < 0 : delta > 0;
                const changed = Math.abs(delta) > (row.decimals ? 0.005 : 0.5);
                const d = row.decimals ?? 0;
                return (
                  <tr key={row.key} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-3 py-1.5 text-gray-300">{row.label}</td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-gray-400">
                      {a.toFixed(d)}{row.unit && <span className="ml-1 text-[10px] text-muted">{row.unit}</span>}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-white">
                      {b.toFixed(d)}{row.unit && <span className="ml-1 text-[10px] text-muted">{row.unit}</span>}
                    </td>
                    <td
                      className={`px-3 py-1.5 text-right font-mono font-semibold tabular-nums ${
                        !changed ? "text-muted" : improved ? "text-good" : "text-bad"
                      }`}
                    >
                      {changed ? (
                        <motion.span
                          key={delta.toFixed(d)}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          {delta > 0 ? "+" : ""}
                          {delta.toFixed(d)}
                        </motion.span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export const ComparePanel = memo(ComparePanelInner);
