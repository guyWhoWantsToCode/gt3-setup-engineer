"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { EngineerNote } from "@/lib/types";

const SEVERITY_STYLE: Record<EngineerNote["severity"], { dot: string; border: string; label: string }> = {
  critical: { dot: "bg-bad", border: "border-bad/40", label: "Critical" },
  warning: { dot: "bg-warn", border: "border-warn/30", label: "Warning" },
  info: { dot: "bg-signal", border: "border-signal/30", label: "Note" },
  positive: { dot: "bg-good", border: "border-good/30", label: "Signed off" },
};

/** Live race-engineer recommendations, animated as they appear/disappear. */
function EngineerFeedbackInner({ notes }: { notes: EngineerNote[] }) {
  return (
    <div className="glass p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="eyebrow">Engineer Feedback</h3>
        <span className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-good" /> Live
        </span>
      </div>
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {notes.map((n) => {
            const s = SEVERITY_STYLE[n.severity];
            return (
              <motion.li
                key={n.message}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.22 }}
                className={`flex items-start gap-3 rounded-xl border ${s.border} bg-white/[0.025] px-3 py-2.5`}
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${s.dot}`} />
                <div>
                  <span className="mr-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                    {s.label}
                  </span>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-gray-200">{n.message}</p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export const EngineerFeedback = memo(EngineerFeedbackInner);
