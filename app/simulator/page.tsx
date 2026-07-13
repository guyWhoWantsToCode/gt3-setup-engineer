"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { SavedSetup, Setup } from "@/lib/types";
import { DEFAULT_SETUP, randomizeSetup } from "@/lib/defaults";
import { classifySetup, computePerformance } from "@/lib/physics";
import { generateFeedback } from "@/lib/feedback";
import { SetupControls } from "@/components/simulator/SetupControls";
import { TrackPresets } from "@/components/simulator/TrackPresets";
import { Dashboard } from "@/components/simulator/Dashboard";
import { EngineerFeedback } from "@/components/simulator/EngineerFeedback";
import { ComparePanel } from "@/components/simulator/ComparePanel";
import { PrintSheet } from "@/components/simulator/PrintSheet";

export default function SimulatorPage() {
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP);
  const [savedA, setSavedA] = useState<SavedSetup | null>(null);
  const [activeTrack, setActiveTrack] = useState<string | null>(null);

  /* All heavy math is memoised — recomputes once per setup change. */
  const perf = useMemo(() => computePerformance(setup), [setup]);
  const rating = useMemo(() => classifySetup(setup, perf), [setup, perf]);
  const notes = useMemo(() => generateFeedback(setup, perf), [setup, perf]);

  const handleChange = useCallback((key: keyof Setup, value: number | string) => {
    setSetup((prev) => ({ ...prev, [key]: value }));
    // Manual edits mean we're no longer exactly on a preset.
    setActiveTrack(null);
  }, []);

  const applyPreset = useCallback((preset: Setup, name: string) => {
    setSetup(preset);
    setActiveTrack(name);
  }, []);

  const reset = useCallback(() => {
    setSetup(DEFAULT_SETUP);
    setActiveTrack(null);
  }, []);

  const randomize = useCallback(() => {
    setSetup((prev) => randomizeSetup(prev));
    setActiveTrack(null);
  }, []);

  const saveA = useCallback(() => {
    setSavedA({ label: "Setup A", setup: { ...setup }, performance: perf });
  }, [setup, perf]);

  const printSheet = useCallback(() => window.print(), []);

  return (
    <>
      <main className="no-print mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        {/* ---- Toolbar ---- */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-5 flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <h1 className="text-xl font-bold text-white">Setup Simulator</h1>
            <p className="text-[13px] text-muted">
              {activeTrack ? `Baseline: ${activeTrack}` : "Custom setup"} — every change updates
              the model instantly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ToolbarButton onClick={randomize} title="Generate a random realistic setup">
              ⚄ Randomize
            </ToolbarButton>
            <ToolbarButton onClick={reset} title="Restore default GT3 setup">
              ↺ Reset
            </ToolbarButton>
            <ToolbarButton onClick={printSheet} title="Save the setup sheet as a PDF">
              ⤓ Export PDF
            </ToolbarButton>
            <ToolbarButton onClick={printSheet} title="Print the setup sheet">
              ⎙ Print
            </ToolbarButton>
          </div>
        </motion.div>

        {/* ---- Presets ---- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mb-5"
        >
          <TrackPresets onApply={applyPreset} activeTrack={activeTrack} />
        </motion.div>

        {/* ---- Split layout: controls left, dashboard right ---- */}
        <div className="grid gap-5 lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr]">
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:sticky lg:top-[4.25rem] lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1"
          >
            <SetupControls setup={setup} onChange={handleChange} />
          </motion.aside>

          <motion.section
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="space-y-5"
          >
            <Dashboard setup={setup} perf={perf} rating={rating} saved={savedA} />
            <EngineerFeedback notes={notes} />
            <ComparePanel
              saved={savedA}
              current={perf}
              onSave={saveA}
              onClear={() => setSavedA(null)}
            />
          </motion.section>
        </div>
      </main>

      {/* Printable / PDF-exportable sheet (visible only when printing) */}
      <PrintSheet setup={setup} perf={perf} rating={rating} trackName={activeTrack} />
    </>
  );
}

function ToolbarButton({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ y: -1 }}
      onClick={onClick}
      title={title}
      className="rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium text-gray-200 transition-colors hover:border-accent/60 hover:text-white"
    >
      {children}
    </motion.button>
  );
}
