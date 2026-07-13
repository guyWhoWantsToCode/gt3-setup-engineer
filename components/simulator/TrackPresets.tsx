"use client";

import { memo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TRACK_PRESETS } from "@/lib/defaults";
import type { Setup } from "@/lib/types";

interface TrackPresetsProps {
  onApply: (setup: Setup, name: string) => void;
  activeTrack: string | null;
}

/** One-click baseline setups for famous circuits. */
function TrackPresetsInner({ onApply, activeTrack }: TrackPresetsProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const note =
    TRACK_PRESETS.find((t) => t.name === (hovered ?? activeTrack))?.note ?? null;

  return (
    <div className="glass p-4 sm:p-5">
      <h3 className="eyebrow mb-3">Track Presets</h3>
      <div className="flex flex-wrap gap-2">
        {TRACK_PRESETS.map((t) => {
          const active = activeTrack === t.name;
          return (
            <motion.button
              key={t.name}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => setHovered(t.name)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onApply({ ...t.setup }, t.name)}
              className={`rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-all ${
                active
                  ? "border-accent bg-accent/15 text-accent shadow-glow"
                  : "border-white/10 bg-white/[0.03] text-gray-300 hover:border-signal/60 hover:text-white"
              }`}
            >
              {t.name}
              <span className="ml-1.5 font-mono text-[10px] text-muted">{t.country}</span>
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        {note && (
          <motion.p
            key={note}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-3 text-[12px] leading-relaxed text-muted"
          >
            {note}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export const TrackPresets = memo(TrackPresetsInner);
