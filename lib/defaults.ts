import type { Setup, SliderSpec, TrackType, Weather } from "./types";

/** Factory-default GT3 setup — a neutral, driveable baseline. */
export const DEFAULT_SETUP: Setup = {
  frontRideHeight: 52,
  rearRideHeight: 58,
  frontARB: 5,
  rearARB: 5,
  frontSpring: 6,
  rearSpring: 5,
  brakeBias: 60,
  rearWing: 8,
  differential: 55,
  tirePressure: 27,
  fuelLoad: 60,
  trackTemp: 28,
  airTemp: 22,
  trackType: "balanced",
  weather: "dry",
};

export const SLIDER_SPECS: SliderSpec[] = [
  { key: "frontRideHeight", label: "Front Ride Height", min: 20, max: 80, step: 1, unit: "mm", hint: "Lower = more front downforce" },
  { key: "rearRideHeight", label: "Rear Ride Height", min: 20, max: 80, step: 1, unit: "mm", hint: "Rake changes aero balance" },
  { key: "frontARB", label: "Front Anti-Roll Bar", min: 1, max: 10, step: 1, unit: "", hint: "Stiffer = more understeer" },
  { key: "rearARB", label: "Rear Anti-Roll Bar", min: 1, max: 10, step: 1, unit: "", hint: "Stiffer = more oversteer" },
  { key: "frontSpring", label: "Front Spring Rate", min: 1, max: 10, step: 1, unit: "", hint: "Stiff = platform, less grip" },
  { key: "rearSpring", label: "Rear Spring Rate", min: 1, max: 10, step: 1, unit: "", hint: "Soft rear = traction" },
  { key: "brakeBias", label: "Brake Bias", min: 50, max: 70, step: 0.5, unit: "%", hint: "% of braking on front axle" },
  { key: "rearWing", label: "Rear Wing", min: 0, max: 15, step: 1, unit: "", hint: "Grip vs drag trade-off" },
  { key: "differential", label: "Differential Lock", min: 0, max: 100, step: 1, unit: "%", hint: "Lock % on power" },
  { key: "tirePressure", label: "Tire Pressure", min: 20, max: 35, step: 0.5, unit: "PSI", hint: "Optimal window ≈ 26–28 dry" },
  { key: "fuelLoad", label: "Fuel Load", min: 5, max: 120, step: 1, unit: "L", hint: "Weight hurts accel & braking" },
  { key: "trackTemp", label: "Track Temperature", min: 10, max: 50, step: 1, unit: "°C", hint: "Tires like ≈ 30°C" },
  { key: "airTemp", label: "Air Temperature", min: 0, max: 40, step: 1, unit: "°C", hint: "Cool air = engine power" },
];

export const TRACK_TYPE_LABELS: Record<TrackType, string> = {
  highDownforce: "High Downforce",
  balanced: "Balanced",
  highSpeed: "High Speed",
  street: "Street Circuit",
};

export const WEATHER_LABELS: Record<Weather, string> = {
  dry: "Dry",
  lightRain: "Light Rain",
  heavyRain: "Heavy Rain",
};

export interface TrackPreset {
  name: string;
  country: string;
  setup: Setup;
  note: string;
}

/**
 * Real-world-inspired baseline setups. Each preset also sets the track type,
 * which changes how the overall score is weighted.
 */
export const TRACK_PRESETS: TrackPreset[] = [
  {
    name: "Spa",
    country: "BE",
    note: "Medium-high wing balancing Eau Rouge commitment against the Kemmel straight.",
    setup: { ...DEFAULT_SETUP, trackType: "balanced", rearWing: 9, frontRideHeight: 50, rearRideHeight: 58, frontSpring: 6, rearSpring: 5, brakeBias: 59.5, differential: 55, fuelLoad: 65 },
  },
  {
    name: "Monza",
    country: "IT",
    note: "Trimmed-out low-drag setup. Stability under braking for the chicanes.",
    setup: { ...DEFAULT_SETUP, trackType: "highSpeed", rearWing: 3, frontRideHeight: 55, rearRideHeight: 60, frontARB: 6, rearARB: 5, frontSpring: 7, rearSpring: 6, brakeBias: 61, differential: 45, fuelLoad: 55 },
  },
  {
    name: "Silverstone",
    country: "GB",
    note: "Aero platform for Maggotts–Becketts; stiff enough to stay flat in high-speed changes of direction.",
    setup: { ...DEFAULT_SETUP, trackType: "balanced", rearWing: 8, frontRideHeight: 48, rearRideHeight: 55, frontARB: 6, rearARB: 6, frontSpring: 7, rearSpring: 6, brakeBias: 59, differential: 58, fuelLoad: 60 },
  },
  {
    name: "Suzuka",
    country: "JP",
    note: "Maximum downforce for the Esses. Front end response is everything here.",
    setup: { ...DEFAULT_SETUP, trackType: "highDownforce", rearWing: 12, frontRideHeight: 44, rearRideHeight: 52, frontARB: 5, rearARB: 6, frontSpring: 7, rearSpring: 6, brakeBias: 58.5, differential: 62, fuelLoad: 60 },
  },
  {
    name: "Bathurst",
    country: "AU",
    note: "Street-circuit compromise: compliance over the Mountain, low drag down Conrod.",
    setup: { ...DEFAULT_SETUP, trackType: "street", rearWing: 7, frontRideHeight: 56, rearRideHeight: 62, frontARB: 4, rearARB: 4, frontSpring: 5, rearSpring: 4, brakeBias: 60.5, differential: 50, fuelLoad: 58 },
  },
  {
    name: "Nürburgring",
    country: "DE",
    note: "GP-circuit balance with softer springs for the kerbs in the Mercedes Arena.",
    setup: { ...DEFAULT_SETUP, trackType: "balanced", rearWing: 9, frontRideHeight: 50, rearRideHeight: 57, frontARB: 5, rearARB: 5, frontSpring: 5, rearSpring: 5, brakeBias: 59.5, differential: 55, fuelLoad: 62 },
  },
  {
    name: "Daytona",
    country: "US",
    note: "Endurance trim: low drag for the banking, heavy fuel, gentle on tires.",
    setup: { ...DEFAULT_SETUP, trackType: "highSpeed", rearWing: 4, frontRideHeight: 54, rearRideHeight: 60, frontARB: 4, rearARB: 4, frontSpring: 5, rearSpring: 4, brakeBias: 60, differential: 48, fuelLoad: 110, tirePressure: 26.5 },
  },
];

/** Random value helper bounded to a slider's realistic range. */
function rand(min: number, max: number, step: number): number {
  const steps = Math.round((max - min) / step);
  return min + Math.round(Math.random() * steps) * step;
}

/** Generates a random but *plausible* setup (values stay in sane racing windows). */
export function randomizeSetup(current: Setup): Setup {
  return {
    ...current,
    frontRideHeight: rand(38, 68, 1),
    rearRideHeight: rand(44, 74, 1),
    frontARB: rand(2, 9, 1),
    rearARB: rand(2, 9, 1),
    frontSpring: rand(3, 9, 1),
    rearSpring: rand(2, 8, 1),
    brakeBias: rand(55, 65, 0.5),
    rearWing: rand(1, 14, 1),
    differential: rand(25, 85, 1),
    tirePressure: rand(23, 30, 0.5),
    fuelLoad: rand(10, 110, 1),
  };
}
