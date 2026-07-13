"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.12 * i, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

const CAPABILITIES = [
  { title: "13 live setup parameters", body: "Ride height, roll bars, springs, brake bias, wing, diff, tires, fuel and conditions — every input feeds the model." },
  { title: "Instant performance model", body: "Thirteen performance metrics recompute on every slider tick, with realistic engineering trade-offs baked in." },
  { title: "A race engineer on call", body: "Live recommendations flag what the setup is doing wrong — and confirm when it's in the window." },
];

export default function HomePage() {
  return (
    <main className="relative mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-[1600px] flex-col items-center justify-center overflow-hidden px-6 py-16">
      {/* Telemetry-style decorative traces */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
        preserveAspectRatio="none"
        viewBox="0 0 1000 600"
      >
        <motion.path
          d="M0,420 C120,420 140,300 240,300 S360,470 470,470 620,220 720,220 880,380 1000,380"
          fill="none"
          stroke="#ff7a1a"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
        <motion.path
          d="M0,470 C140,470 160,360 260,360 S380,520 490,520 640,290 740,290 900,430 1000,430"
          fill="none"
          stroke="#3b9eff"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, delay: 0.25, ease: "easeInOut" }}
        />
      </svg>

      <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        <motion.p
          className="eyebrow mb-5 flex items-center gap-2"
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-good" />
          Vehicle Dynamics Workbench
        </motion.p>

        <motion.h1
          className="text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-7xl"
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
        >
          GT3 Setup{" "}
          <span className="bg-gradient-to-r from-accent to-signal bg-clip-text text-transparent">
            Engineer
          </span>
        </motion.h1>

        <motion.p
          className="mt-6 max-w-xl text-lg leading-relaxed text-gray-400"
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
        >
          Experiment with race car setup and instantly visualize how handling
          and performance change.
        </motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
          <Link
            href="/simulator"
            className="group mt-10 inline-flex items-center gap-3 rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-black shadow-glow transition-all hover:scale-[1.03] hover:bg-[#ff8c3a] active:scale-[0.98]"
          >
            Launch Simulator
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </motion.div>
      </div>

      <div className="relative z-10 mt-20 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
        {CAPABILITIES.map((c, i) => (
          <motion.div
            key={c.title}
            className="glass p-5 text-left"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4 + i}
          >
            <h2 className="text-sm font-semibold text-white">{c.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-400">{c.body}</p>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
