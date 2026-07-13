"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { Performance, Setup, SetupRating, SavedSetup } from "@/lib/types";
import { RATING_DESCRIPTIONS } from "@/lib/physics";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { MetricBar } from "@/components/ui/MetricBar";
import { PerformanceBars } from "@/components/charts/PerformanceBars";
import { RadarChart } from "@/components/charts/RadarChart";

interface DashboardProps {
  setup: Setup;
  perf: Performance;
  rating: SetupRating;
  saved: SavedSetup | null;
}

const RATING_COLOR: Record<SetupRating, string> = {
  Beginner: "#3b9eff",
  Safe: "#33d17a",
  Balanced: "#e9ebee",
  Aggressive: "#ff7a1a",
  Qualifying: "#ff4d4d",
  "Wet Setup": "#3b9eff",
  Endurance: "#ffcf33",
};

function radarData(p: Performance) {
  return [
    { label: "Speed", value: p.topSpeedRating },
    { label: "Accel", value: p.acceleration },
    { label: "Grip", value: p.corneringGrip },
    { label: "Braking", value: p.brakingStability },
    { label: "Tire Life", value: 100 - p.tireWear },
    { label: "Confidence", value: p.driverConfidence },
  ];
}

/** The right-hand live performance dashboard. */
function DashboardInner({ setup, perf, rating, saved }: DashboardProps) {
  return (
    <div className="space-y-5">
      {/* ---- Headline: overall score + rating + top speed ---- */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div layout className="glass-strong relative overflow-hidden p-5">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{ background: "radial-gradient(120px 80px at 20% 0%, #ff7a1a, transparent 70%)" }}
          />
          <p className="eyebrow">Overall Setup Score</p>
          <p className="mt-2 font-mono text-5xl font-bold tabular-nums text-white">
            <AnimatedNumber value={perf.overallScore} />
            <span className="text-lg text-muted">/100</span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/70">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent to-signal"
              animate={{ width: `${perf.overallScore}%` }}
              transition={{ type: "spring", stiffness: 150, damping: 24 }}
            />
          </div>
        </motion.div>

        <motion.div layout className="glass-strong p-5">
          <p className="eyebrow">Setup Rating</p>
          <motion.p
            key={rating}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-3xl font-bold"
            style={{ color: RATING_COLOR[rating] }}
          >
            {rating}
          </motion.p>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            {RATING_DESCRIPTIONS[rating]}
          </p>
        </motion.div>

        <motion.div layout className="glass-strong p-5">
          <p className="eyebrow">Top Speed</p>
          <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-signal">
            <AnimatedNumber value={perf.topSpeed} decimals={1} />
            <span className="ml-1 text-base text-muted">km/h</span>
          </p>
          <p className="mt-2 text-[12px] text-muted">
            Fuel use ≈{" "}
            <span className="font-mono text-gray-300">
              {perf.fuelConsumption.toFixed(2)} L/lap
            </span>{" "}
            · Stint ≈{" "}
            <span className="font-mono text-gray-300">
              {Math.max(1, Math.floor(setup.fuelLoad / perf.fuelConsumption))} laps
            </span>
          </p>
        </motion.div>
      </div>

      {/* ---- Handling phases ---- */}
      <div className="glass p-4 sm:p-5">
        <h3 className="eyebrow mb-4">Handling</h3>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <MetricBar label="Corner Entry" value={perf.cornerEntry} />
          <MetricBar label="Mid Corner Stability" value={perf.midCorner} />
          <MetricBar label="Corner Exit" value={perf.cornerExit} />
          <MetricBar label="Braking Stability" value={perf.brakingStability} />
          <MetricBar label="Acceleration" value={perf.acceleration} />
          <MetricBar label="Driver Confidence" value={perf.driverConfidence} />
        </div>
      </div>

      {/* ---- Balance ---- */}
      <div className="glass p-4 sm:p-5">
        <h3 className="eyebrow mb-4">Balance</h3>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <MetricBar label="Understeer Rating" value={perf.understeer} accent="blue" />
          <MetricBar label="Oversteer Rating" value={perf.oversteer} accent="orange" />
          <MetricBar label="Setup Balance" value={perf.setupBalance} />
          <MetricBar label="Tire Wear" value={perf.tireWear} invert />
        </div>
        {/* Balance beam: where the car sits between push and loose */}
        <div className="mt-5">
          <div className="mb-1 flex justify-between text-[11px] text-muted">
            <span>Oversteer (loose)</span>
            <span>Neutral</span>
            <span>Understeer (push)</span>
          </div>
          <div className="relative h-2.5 rounded-full bg-gradient-to-r from-accent via-line to-signal">
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-carbon shadow-glow"
              style={{ height: 18, width: 18 }}
              animate={{ left: `calc(${clampPct(50 + perf.balanceValue)}% - 9px)` }}
              transition={{ type: "spring", stiffness: 150, damping: 22 }}
            />
          </div>
        </div>
      </div>

      {/* ---- Charts ---- */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass p-4 sm:p-5">
          <h3 className="eyebrow mb-3">Performance Channels</h3>
          <PerformanceBars
            data={[
              { label: "Top Speed", value: perf.topSpeedRating, color: "#3b9eff" },
              { label: "Grip", value: perf.corneringGrip, color: "#ff7a1a" },
              { label: "Braking", value: perf.brakingStability, color: "#33d17a" },
              { label: "Accel", value: perf.acceleration, color: "#ffcf33" },
              { label: "Tire Wear", value: perf.tireWear, color: "#ff4d4d" },
            ]}
          />
        </div>
        <div className="glass flex flex-col items-center p-4 sm:p-5">
          <div className="mb-1 flex w-full items-center justify-between">
            <h3 className="eyebrow">Overall Radar</h3>
            {saved && (
              <span className="text-[11px] text-muted">
                <span className="text-signal">- - A saved</span>{" "}
                <span className="ml-2 text-accent">— B live</span>
              </span>
            )}
          </div>
          <RadarChart data={radarData(perf)} ghost={saved ? radarData(saved.performance) : undefined} />
        </div>
      </div>
    </div>
  );
}

function clampPct(v: number) {
  return Math.min(97, Math.max(3, v));
}

export const Dashboard = memo(DashboardInner);
