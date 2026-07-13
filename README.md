# GT3 Setup Engineer

An interactive GT3 race car setup simulator — an engineering dashboard where you experiment with
vehicle setup and instantly see how it affects car performance. Runs entirely in the browser:
no backend, no database, no API keys.

## Quick start

```bash
npm install
npm run build
npm start        # production server on http://localhost:3000
# or, for development:
npm run dev
```

## Features

- **13 live setup parameters** — ride heights, anti-roll bars, springs, brake bias, rear wing,
  differential, tire pressure, fuel load, track/air temperature, track type and weather.
- **Live performance model** — top speed, acceleration, corner entry/mid/exit, braking stability,
  understeer/oversteer, tire wear, fuel consumption, driver confidence, balance and an overall score.
- **Animated charts** — spring-animated bar chart and a radar chart (custom SVG, no chart library).
- **Track presets** — Spa, Monza, Silverstone, Suzuka, Bathurst, Nürburgring, Daytona.
- **Engineer feedback** — a rule-based race engineer that flags setup problems live.
- **Setup rating** — Beginner / Safe / Balanced / Aggressive / Qualifying / Wet Setup / Endurance.
- **Compare mode** — snapshot Setup A, keep tuning, see per-metric deltas vs live Setup B
  (including a ghost overlay on the radar chart).
- **Reset & Randomize** — restore the default GT3 baseline or generate a plausible random setup.
- **Export / Print** — a clean print stylesheet turns the current setup into a printable sheet;
  use the browser's "Save as PDF" destination for PDF export.
- **Help page** — beginner-friendly explanations of every parameter with inline SVG diagrams.

## Project structure

```
app/                 Pages (App Router)
  page.tsx           Home / hero
  simulator/         The simulator dashboard
  help/              Setup guide with diagrams
components/
  ui/                Slider, Select, AnimatedNumber, MetricBar
  charts/            PerformanceBars, RadarChart (custom SVG + Framer Motion)
  simulator/         SetupControls, Dashboard, TrackPresets, EngineerFeedback,
                     ComparePanel, PrintSheet
lib/
  types.ts           Shared TypeScript types
  defaults.ts        Default setup, slider specs, track presets, randomizer
  physics.ts         The performance model (commented formulas)
  feedback.ts        Rule-based engineer recommendations
```

## Tech

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Framer Motion
