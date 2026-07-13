import type { Performance, Setup, SetupRating, TrackType, Weather } from "./types";

/* ------------------------------------------------------------------ */
/* Math helpers                                                        */
/* ------------------------------------------------------------------ */

export const clamp = (v: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, v));

/**
 * Bell-curve response, 1.0 at `mu`, falling off with `sigma`.
 * Used for "optimal window" behaviours (tire pressure, brake bias, diff).
 */
const gauss = (x: number, mu: number, sigma: number) =>
  Math.exp(-((x - mu) ** 2) / (2 * sigma ** 2));

/* ------------------------------------------------------------------ */
/* Environmental factors                                               */
/* ------------------------------------------------------------------ */

/** Overall grip multiplier for the surface condition. */
const WEATHER_GRIP: Record<Weather, number> = {
  dry: 1.0,
  lightRain: 0.84,
  heavyRain: 0.68,
};

/** Optimal cold tire pressure shifts down in the wet (less heat build-up). */
const OPTIMAL_PRESSURE: Record<Weather, number> = {
  dry: 27,
  lightRain: 25,
  heavyRain: 23.5,
};

/** Optimal front brake bias drops in rain — less forward weight transfer. */
const OPTIMAL_BIAS: Record<Weather, number> = {
  dry: 60,
  lightRain: 57.5,
  heavyRain: 55.5,
};

/* ------------------------------------------------------------------ */
/* Main model                                                          */
/* ------------------------------------------------------------------ */

/**
 * Computes every live performance metric from the current setup.
 * All ratings are 0–100. The relationships are simplified but directionally
 * faithful to real GT3 engineering trade-offs.
 */
export function computePerformance(s: Setup): Performance {
  const wx = WEATHER_GRIP[s.weather];
  const pOpt = OPTIMAL_PRESSURE[s.weather];
  const biasOpt = OPTIMAL_BIAS[s.weather];

  const avgRideHeight = (s.frontRideHeight + s.rearRideHeight) / 2;
  /** Positive rake (rear higher than front) improves front aero + rotation. */
  const rake = s.rearRideHeight - s.frontRideHeight;

  /* ---------------- Aerodynamics ---------------- */
  // Wing contribution (0–1) and underbody contribution from running low (0–1).
  const wingDF = s.rearWing / 15;
  const floorDF = clamp((80 - avgRideHeight) / 60, 0, 1);
  const downforce = 0.55 * wingDF + 0.45 * floorDF; // 0–1 total aero load

  /* ---------------- Tires ---------------- */
  // Pressure window: grip peaks at the optimum and falls off either side.
  const pressureGrip = gauss(s.tirePressure, pOpt, 3.2); // 0–1
  // Track temperature window: ~30°C is ideal; cold = no grip, hot = greasy.
  const tempGrip = gauss(s.trackTemp, 30, 13); // 0–1
  // Under-inflated tires generate more heat through carcass flex.
  const heatFromLowPressure = Math.max(0, pOpt - s.tirePressure) * 1.6;

  /* ---------------- Mass ---------------- */
  // 5–120 L → 0–1 penalty scale (each litre ≈ 0.75 kg).
  const fuelFactor = (s.fuelLoad - 5) / 115;

  /* ---------------- Chassis stiffness ---------------- */
  const frontStiff = s.frontARB + s.frontSpring; // 2–20
  const rearStiff = s.rearARB + s.rearSpring; // 2–20
  const totalStiff = frontStiff + rearStiff; // 4–40

  /* ---------------- Top speed (km/h) ---------------- */
  // Base 292 km/h, minus induced drag from wing and ride height,
  // plus a small engine-power gain in cooler, denser air.
  const topSpeed =
    292 -
    s.rearWing * 2.35 - // wing drag
    (avgRideHeight < 45 ? 0 : (avgRideHeight - 45) * 0.1) - // body drag
    (s.weather === "dry" ? 0 : s.weather === "lightRain" ? 6 : 14) - // spray/lift
    fuelFactor * 3 + // mass barely matters at vmax, but a little
    (20 - s.airTemp) * 0.18; // air density
  const topSpeedRating = clamp(((topSpeed - 235) / (300 - 235)) * 100);

  /* ---------------- Acceleration ---------------- */
  // Fuel mass is the dominant penalty; diff lock and a soft rear give traction.
  const traction =
    gauss(s.differential, 62, 26) * 10 + (10 - s.rearSpring) * 0.7;
  const acceleration = clamp(
    86 -
      fuelFactor * 26 - // weight
      s.rearWing * 0.65 + // drag
      traction +
      (wx - 1) * 40 // wheelspin in the wet
  );

  /* ---------------- Corner entry ---------------- */
  // Front-end response: soft front bar/springs, rake, aero and tire window.
  const cornerEntry = clamp(
    (34 +
      pressureGrip * 20 +
      tempGrip * 8 +
      downforce * 20 +
      (10 - s.frontARB) * 1.3 +
      (10 - s.frontSpring) * 0.9 +
      clamp(rake, -20, 20) * 0.45 -
      Math.max(0, s.differential - 70) * 0.12) * // locked diff pushes on entry
      wx
  );

  /* ---------------- Mid corner ---------------- */
  // A stable aero platform: downforce, matched roll stiffness, tires in window.
  const cornerMid = clamp(
    (30 +
      downforce * 26 +
      pressureGrip * 16 +
      tempGrip * 8 +
      totalStiff * 0.55 -
      Math.abs(s.frontARB - s.rearARB) * 1.6) *
      wx
  );

  /* ---------------- Corner exit ---------------- */
  // Traction phase: soft rear, diff in its window, wing over the rear axle.
  const cornerExit = clamp(
    (32 +
      (10 - s.rearSpring) * 1.6 +
      (10 - s.rearARB) * 1.1 +
      gauss(s.differential, 58, 22) * 16 +
      wingDF * 12 +
      pressureGrip * 10 -
      fuelFactor * 6) *
      wx
  );

  /* ---------------- Braking stability ---------------- */
  // Bias window + aero braking − fuel mass (longer stopping distances).
  const brakingStability = clamp(
    (38 +
      gauss(s.brakeBias, biasOpt, 4.2) * 32 +
      wingDF * 10 +
      s.frontSpring * 0.8 -
      fuelFactor * 10) *
      (0.55 + 0.45 * wx)
  );

  /* ---------------- Balance (understeer vs oversteer) ---------------- */
  // Positive = understeer bias, negative = oversteer bias.
  let balanceValue =
    (frontStiff - rearStiff) * 1.9 + // stiff front pushes
    (s.rearWing - 7) * 1.5 + // big wing plants the rear
    (s.differential - 55) * 0.09 - // lock = push on entry
    rake * 0.55; // rake = rotation
  // Rain unloads the rear tires → everything drifts toward oversteer.
  if (s.weather === "lightRain") balanceValue -= 4;
  if (s.weather === "heavyRain") balanceValue -= 9;
  balanceValue = clamp(balanceValue, -50, 50);

  const understeer = clamp(50 + balanceValue);
  const oversteer = clamp(50 - balanceValue);
  const setupBalance = clamp(100 - Math.abs(balanceValue) * 2);

  /* ---------------- Tire wear (higher = worse) ---------------- */
  const tireWear = clamp(
    24 +
      Math.abs(s.tirePressure - pOpt) * 3.4 + // out of window
      heatFromLowPressure + // carcass heat
      Math.max(0, s.trackTemp - 32) * 1.25 + // hot track
      Math.max(0, s.brakeBias - 62) * 2.2 + // front lock-up wear
      (totalStiff - 22) * 0.55 + // sliding a stiff car
      wingDF * 7 + // aero load
      Math.abs(balanceValue) * 0.35 // scrubbing an unbalanced car
  );

  /* ---------------- Fuel consumption (L/lap) ---------------- */
  const trackFuel: Record<TrackType, number> = {
    highSpeed: 0.35,
    balanced: 0.15,
    highDownforce: 0.1,
    street: 0,
  };
  const fuelConsumption =
    2.55 + s.rearWing * 0.05 + trackFuel[s.trackType] + fuelFactor * 0.25 - (wx < 1 ? 0.3 : 0);
  const fuelConsumptionRating = clamp(((4.1 - fuelConsumption) / 1.7) * 100);

  /* ---------------- Driver confidence ---------------- */
  // Drivers trust a stable, predictable car; snap oversteer kills confidence.
  const driverConfidence = clamp(
    0.32 * cornerMid +
      0.24 * brakingStability +
      0.44 * clamp(100 - Math.abs(balanceValue) * 1.7) -
      Math.max(0, -balanceValue - 8) * 1.4 - // extra penalty for loose cars
      (s.weather !== "dry" && s.tirePressure > pOpt + 2 ? 8 : 0)
  );

  /* ---------------- Composite grip & overall score ---------------- */
  const corneringGrip = clamp(
    0.3 * cornerEntry + 0.4 * cornerMid + 0.3 * cornerExit
  );

  // Track-type weighting: what "fast" means depends on the circuit.
  const W: Record<TrackType, { speed: number; corner: number; brake: number; accel: number }> = {
    highDownforce: { speed: 0.1, corner: 0.5, brake: 0.15, accel: 0.25 },
    balanced: { speed: 0.22, corner: 0.36, brake: 0.18, accel: 0.24 },
    highSpeed: { speed: 0.42, corner: 0.2, brake: 0.16, accel: 0.22 },
    street: { speed: 0.14, corner: 0.34, brake: 0.24, accel: 0.28 },
  };
  const w = W[s.trackType];
  const raw =
    w.speed * topSpeedRating +
    w.corner * corneringGrip +
    w.brake * brakingStability +
    w.accel * acceleration;

  // Consistency modifiers: balance, confidence and tire life matter everywhere.
  const overallScore = clamp(
    raw * 0.72 +
      setupBalance * 0.1 +
      driverConfidence * 0.1 +
      (100 - tireWear) * 0.08
  );

  return {
    topSpeed: Math.round(topSpeed * 10) / 10,
    topSpeedRating: Math.round(topSpeedRating),
    acceleration: Math.round(acceleration),
    cornerEntry: Math.round(cornerEntry),
    midCorner: Math.round(cornerMid),
    cornerExit: Math.round(cornerExit),
    brakingStability: Math.round(brakingStability),
    understeer: Math.round(understeer),
    oversteer: Math.round(oversteer),
    tireWear: Math.round(tireWear),
    fuelConsumption: Math.round(fuelConsumption * 100) / 100,
    fuelConsumptionRating: Math.round(fuelConsumptionRating),
    driverConfidence: Math.round(driverConfidence),
    setupBalance: Math.round(setupBalance),
    overallScore: Math.round(overallScore),
    corneringGrip: Math.round(corneringGrip),
    balanceValue: Math.round(balanceValue * 10) / 10,
  };
}

/* ------------------------------------------------------------------ */
/* Setup classification                                                */
/* ------------------------------------------------------------------ */

/** Classifies the character of the current setup for the rating badge. */
export function classifySetup(s: Setup, p: Performance): SetupRating {
  const softCar = s.frontSpring + s.rearSpring <= 9 && s.frontARB + s.rearARB <= 9;

  if (
    s.weather !== "dry" &&
    s.tirePressure <= OPTIMAL_PRESSURE[s.weather] + 1.5 &&
    s.rearWing >= 8 &&
    softCar
  ) {
    return "Wet Setup";
  }
  if (s.fuelLoad <= 20 && p.overallScore >= 55) return "Qualifying";
  if (s.fuelLoad >= 90 && p.tireWear <= 48) return "Endurance";
  if (p.balanceValue <= -9) return "Aggressive";
  if (p.balanceValue >= 14 && p.driverConfidence >= 60 && s.rearWing >= 9) return "Beginner";
  if (p.balanceValue >= 8 && p.driverConfidence >= 55) return "Safe";
  if (Math.abs(p.balanceValue) <= 8) return "Balanced";
  return p.balanceValue > 0 ? "Safe" : "Aggressive";
}

export const RATING_DESCRIPTIONS: Record<SetupRating, string> = {
  Beginner: "Very stable and forgiving. The car will push wide before it ever snaps.",
  Safe: "Understeer-biased and predictable. Easy to drive, leaves lap time on the table.",
  Balanced: "Neutral platform. The car does what the driver asks — nothing more.",
  Aggressive: "Oversteer-biased and pointy. Fast in the right hands, punishing otherwise.",
  Qualifying: "Low fuel, maximum attack. One flying lap before the tires give up.",
  "Wet Setup": "Soft, low pressures, high wing. Built to find grip that isn't there.",
  Endurance: "Heavy fuel, gentle on tires. Built for the long run, not the fast lap.",
};
