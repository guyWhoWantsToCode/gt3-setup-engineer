"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const card = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

/* ------------------------------------------------------------------ */
/* Small inline SVG diagrams                                           */
/* ------------------------------------------------------------------ */

function CarSide({ frontLow }: { frontLow: boolean }) {
  const fy = frontLow ? 46 : 38;
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <line x1="0" y1="62" x2="220" y2="62" stroke="#2a2e37" strokeWidth="2" />
      {/* body with rake */}
      <path
        d={`M30 ${fy + 8} L60 ${fy} L120 ${fy - 6} L175 ${fy - 2} L192 ${fy + 10} L30 ${fy + 10} Z`}
        fill="#1b1e25"
        stroke="#3b9eff"
        strokeWidth="1.5"
      />
      {/* wing */}
      <rect x="178" y={fy - 12} width="22" height="4" rx="2" fill="#ff7a1a" />
      <circle cx="60" cy="58" r="9" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
      <circle cx="165" cy="58" r="9" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
      {/* ride height markers */}
      <line x1="60" y1={fy + 10} x2="60" y2="49" stroke="#ff7a1a" strokeWidth="1.5" strokeDasharray="2 2" />
      <line x1="165" y1={fy + 8} x2="165" y2="49" stroke="#ff7a1a" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}

function RollDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <line x1="0" y1="62" x2="220" y2="62" stroke="#2a2e37" strokeWidth="2" />
      {/* leaning body */}
      <g transform="rotate(-7 110 45)">
        <rect x="55" y="30" width="110" height="20" rx="6" fill="#1b1e25" stroke="#3b9eff" strokeWidth="1.5" />
      </g>
      <circle cx="70" cy="57" r="8" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
      <circle cx="150" cy="57" r="8" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
      {/* anti-roll bar */}
      <path d="M70 52 Q110 40 150 52" fill="none" stroke="#ff7a1a" strokeWidth="2.5" />
      <text x="110" y="20" textAnchor="middle" fill="#8b919c" fontSize="9">
        body roll in a corner
      </text>
    </svg>
  );
}

function BiasDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <line x1="0" y1="62" x2="220" y2="62" stroke="#2a2e37" strokeWidth="2" />
      <rect x="40" y="34" width="140" height="16" rx="6" fill="#1b1e25" stroke="#3b9eff" strokeWidth="1.5" />
      <circle cx="65" cy="56" r="9" fill="#0a0a0c" stroke="#ff7a1a" strokeWidth="3" />
      <circle cx="155" cy="56" r="9" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
      <text x="65" y="26" textAnchor="middle" fill="#ff7a1a" fontSize="9">60%</text>
      <text x="155" y="26" textAnchor="middle" fill="#8b919c" fontSize="9">40%</text>
      <path d="M188 42 L206 42" stroke="#33d17a" strokeWidth="2" markerEnd="" />
      <text x="110" y="14" textAnchor="middle" fill="#8b919c" fontSize="9">
        braking force split front / rear
      </text>
    </svg>
  );
}

function WingDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <path d="M40 40 Q110 22 180 40" fill="none" stroke="#ff7a1a" strokeWidth="4" strokeLinecap="round" />
      {/* downforce arrows */}
      {[70, 110, 150].map((x) => (
        <g key={x}>
          <line x1={x} y1="44" x2={x} y2="60" stroke="#3b9eff" strokeWidth="2" />
          <path d={`M${x - 4} 56 L${x} 62 L${x + 4} 56`} fill="none" stroke="#3b9eff" strokeWidth="2" />
        </g>
      ))}
      <text x="110" y="14" textAnchor="middle" fill="#8b919c" fontSize="9">
        airflow → downforce (and drag)
      </text>
    </svg>
  );
}

function TireDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      {[
        { x: 40, w: 26, label: "low", c: "#ffcf33" },
        { x: 97, w: 18, label: "optimal", c: "#33d17a" },
        { x: 152, w: 10, label: "high", c: "#ff4d4d" },
      ].map((t) => (
        <g key={t.label}>
          <circle cx={t.x + 13} cy="34" r="16" fill="#0a0a0c" stroke="#8b919c" strokeWidth="2" />
          <rect x={t.x + 13 - t.w / 2} y="49" width={t.w} height="4" rx="2" fill={t.c} />
          <text x={t.x + 13} y="66" textAnchor="middle" fill="#8b919c" fontSize="8.5">
            {t.label} PSI
          </text>
        </g>
      ))}
      <text x="110" y="10" textAnchor="middle" fill="#8b919c" fontSize="9">
        contact patch vs pressure
      </text>
    </svg>
  );
}

function DiffDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <line x1="40" y1="35" x2="180" y2="35" stroke="#8b919c" strokeWidth="3" />
      <rect x="98" y="24" width="24" height="22" rx="4" fill="#1b1e25" stroke="#ff7a1a" strokeWidth="2" />
      <circle cx="40" cy="35" r="13" fill="#0a0a0c" stroke="#3b9eff" strokeWidth="2.5" />
      <circle cx="180" cy="35" r="13" fill="#0a0a0c" stroke="#3b9eff" strokeWidth="2.5" />
      <text x="40" y="62" textAnchor="middle" fill="#8b919c" fontSize="8.5">inside wheel</text>
      <text x="180" y="62" textAnchor="middle" fill="#8b919c" fontSize="8.5">outside wheel</text>
      <text x="110" y="14" textAnchor="middle" fill="#8b919c" fontSize="9">
        diff controls wheel-speed difference
      </text>
    </svg>
  );
}

function FuelDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      <rect x="55" y="18" width="46" height="42" rx="6" fill="#1b1e25" stroke="#8b919c" strokeWidth="1.5" />
      <rect x="58" y="34" width="40" height="23" rx="4" fill="#ff7a1a" opacity="0.75" />
      <text x="78" y="14" textAnchor="middle" fill="#8b919c" fontSize="9">fuel = mass</text>
      <path d="M120 40 L165 40" stroke="#3b9eff" strokeWidth="2" />
      <path d="M160 35 L168 40 L160 45" fill="none" stroke="#3b9eff" strokeWidth="2" />
      <text x="145" y="58" textAnchor="middle" fill="#8b919c" fontSize="8.5">
        slower accel, longer braking
      </text>
    </svg>
  );
}

function SpringDiagram() {
  return (
    <svg viewBox="0 0 220 70" className="w-full max-w-[260px]">
      {[
        { x: 60, coils: 3, label: "soft = grip", c: "#33d17a" },
        { x: 150, coils: 6, label: "stiff = platform", c: "#3b9eff" },
      ].map((s) => (
        <g key={s.label}>
          <path
            d={Array.from({ length: s.coils }, (_, i) => {
              const y = 16 + (i * 34) / s.coils;
              const step = 34 / s.coils;
              return `M${s.x - 12} ${y} L${s.x + 12} ${y + step / 2} L${s.x - 12} ${y + step}`;
            }).join(" ")}
            fill="none"
            stroke={s.c}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text x={s.x} y="64" textAnchor="middle" fill="#8b919c" fontSize="8.5">
            {s.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const TOPICS: { title: string; diagram: React.ReactNode; body: string[]; rule: string }[] = [
  {
    title: "Ride Height",
    diagram: <CarSide frontLow />,
    body: [
      "Ride height is how far the car's floor sits above the track, front and rear. A GT3 car generates a lot of its downforce from the underbody, so running lower generally means more grip.",
      "The difference between rear and front height is called rake. A few millimetres of positive rake (rear higher) loads the front axle and helps the car turn in. Go too low and the floor slams into bumps and kerbs, making the platform unpredictable — especially on street circuits.",
    ],
    rule: "Lower = more grip, until the car starts bottoming out.",
  },
  {
    title: "Anti-Roll Bars",
    diagram: <RollDiagram />,
    body: [
      "When the car corners, its body leans (rolls) and squashes the outside tires. Anti-roll bars are torsion springs connecting the left and right wheels that resist this lean.",
      "The key is the front/rear split: a stiffer front bar makes the front slide first (understeer), a stiffer rear bar makes the rear slide first (oversteer). Engineers use the bars as the main fine-tuning tool for balance.",
    ],
    rule: "Stiffen an end to make that end slide more.",
  },
  {
    title: "Springs",
    diagram: <SpringDiagram />,
    body: [
      "Springs hold the car up and control how the body moves over bumps, braking and acceleration. Soft springs let the tire follow the road, which means mechanical grip — great for traction and bumpy tracks.",
      "Stiff springs keep the aerodynamic platform steady in fast corners so the underbody keeps working, at the cost of grip over bumps. Soft rear springs in particular help the car put power down out of slow corners.",
    ],
    rule: "Soft = mechanical grip, stiff = stable aero platform.",
  },
  {
    title: "Brake Bias",
    diagram: <BiasDiagram />,
    body: [
      "Brake bias is the percentage of braking force sent to the front axle. Under braking, weight transfers forward, so the front tires can handle more braking than the rears — around 60% front is typical in the dry.",
      "Too far forward and the fronts lock, the car ploughs straight on and front tire wear climbs fast. Too far rearward and the rear axle locks first, which can spin the car instantly. In the rain there is less weight transfer, so bias moves rearward.",
    ],
    rule: "Front lock-ups = move bias back. Nervous rear on braking = move it forward.",
  },
  {
    title: "Differential",
    diagram: <DiffDiagram />,
    body: [
      "In a corner the outside wheel travels further than the inside wheel, so they need to spin at different speeds. The differential controls how much they're allowed to differ — its 'lock' percentage.",
      "A more open diff (low %) lets the car rotate freely but spins up the unloaded inside tire on corner exit. A locked diff (high %) gives strong drive traction but drags the car straight on corner entry — classic power understeer.",
    ],
    rule: "More lock = more traction, less rotation.",
  },
  {
    title: "Rear Wing",
    diagram: <WingDiagram />,
    body: [
      "The rear wing pushes the rear of the car into the track using airflow. More wing means more cornering grip and a more stable rear — but the same airflow also creates drag, which directly cuts top speed.",
      "That's the fundamental setup trade-off: every circuit has an ideal wing level depending on how much of the lap is corners versus straights. Monza wants almost none; Suzuka wants nearly all of it.",
    ],
    rule: "Wing buys corner speed and sells straight-line speed.",
  },
  {
    title: "Tire Pressure",
    diagram: <TireDiagram />,
    body: [
      "Tire pressure shapes the contact patch — the palm-sized piece of rubber actually touching the road. There's a narrow optimal window (roughly 26–28 PSI hot in the dry) where the patch is largest and evenly loaded.",
      "Lower pressures grow the contact patch and add grip, but the tire's carcass flexes more, building heat and wear. Higher pressures make the tire crowned, so only the centre touches the road. In the rain, targets drop a couple of PSI because the tires generate less heat.",
    ],
    rule: "Stay in the window: a little low for grip, never far in either direction.",
  },
  {
    title: "Fuel Load",
    diagram: <FuelDiagram />,
    body: [
      "Fuel is pure weight — every litre is roughly three quarters of a kilogram the engine has to accelerate and the brakes have to stop. A full 120 L tank costs seconds per lap versus a qualifying splash.",
      "That's why qualifying setups run minimum fuel, and why race cars get faster as a stint goes on. Fuel load is a strategy decision: enough to reach your pit window, and not a litre more.",
    ],
    rule: "Weight is lap time. Carry only the fuel the stint needs.",
  },
];

export default function HelpPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="eyebrow">Setup Guide</p>
        <h1 className="mt-2 text-4xl font-bold text-white">How each setting shapes the car</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-gray-400">
          Beginner-friendly explanations of every parameter in the simulator. Each card ends with
          the one rule of thumb race engineers actually use.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {TOPICS.map((t, i) => (
          <motion.article
            key={t.title}
            variants={card}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="glass p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-white">{t.title}</h2>
              <span className="font-mono text-[11px] text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-4 flex justify-center rounded-xl border border-white/[0.05] bg-carbon/60 py-3">
              {t.diagram}
            </div>
            {t.body.map((p) => (
              <p key={p.slice(0, 24)} className="mt-3 text-[13.5px] leading-relaxed text-gray-400">
                {p}
              </p>
            ))}
            <p className="mt-4 rounded-lg border border-accent/30 bg-accent/[0.07] px-3 py-2 text-[13px] font-medium text-accent">
              {t.rule}
            </p>
          </motion.article>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-12 text-center"
      >
        <Link
          href="/simulator"
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-black shadow-glow transition-transform hover:scale-[1.03]"
        >
          Try it in the simulator →
        </Link>
      </motion.div>
    </main>
  );
}
