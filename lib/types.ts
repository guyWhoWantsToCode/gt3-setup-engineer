/** Track archetypes the aero/physics model targets. */
export type TrackType = "highDownforce" | "balanced" | "highSpeed" | "street";

/** Weather conditions affecting grip, braking and optimal pressures. */
export type Weather = "dry" | "lightRain" | "heavyRain";

/** The full, user-controlled vehicle setup. */
export interface Setup {
  frontRideHeight: number; // mm, 20–80
  rearRideHeight: number; // mm, 20–80
  frontARB: number; // 1–10 (10 = stiffest)
  rearARB: number; // 1–10
  frontSpring: number; // 1–10
  rearSpring: number; // 1–10
  brakeBias: number; // % front, 50–70
  rearWing: number; // 0–15
  differential: number; // % lock, 0–100
  tirePressure: number; // PSI, 20–35
  fuelLoad: number; // L, 5–120
  trackTemp: number; // °C, 10–50
  airTemp: number; // °C, 0–40
  trackType: TrackType;
  weather: Weather;
}

/** All live-computed performance metrics. Ratings are 0–100 unless noted. */
export interface Performance {
  topSpeed: number; // km/h (absolute)
  topSpeedRating: number; // normalised 0–100
  acceleration: number;
  cornerEntry: number;
  midCorner: number;
  cornerExit: number;
  brakingStability: number;
  understeer: number; // higher = more understeer
  oversteer: number; // higher = more oversteer
  tireWear: number; // higher = worse (more wear)
  fuelConsumption: number; // L per lap (absolute)
  fuelConsumptionRating: number; // 0–100, higher = more efficient
  driverConfidence: number;
  setupBalance: number;
  overallScore: number;
  corneringGrip: number; // composite used by charts
  /** signed balance: positive = understeer bias, negative = oversteer bias */
  balanceValue: number;
}

export type SetupRating =
  | "Beginner"
  | "Safe"
  | "Balanced"
  | "Aggressive"
  | "Qualifying"
  | "Wet Setup"
  | "Endurance";

export interface EngineerNote {
  severity: "info" | "warning" | "critical" | "positive";
  message: string;
}

/** A saved snapshot for compare mode. */
export interface SavedSetup {
  label: string;
  setup: Setup;
  performance: Performance;
}

export interface SliderSpec {
  key: keyof Setup;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  hint: string;
}
