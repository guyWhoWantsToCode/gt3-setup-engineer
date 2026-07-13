import type { EngineerNote, Performance, Setup, TrackType } from "./types";

/** Sensible wing windows for each circuit archetype. */
const WING_WINDOW: Record<TrackType, [number, number]> = {
  highSpeed: [1, 6],
  balanced: [6, 10],
  highDownforce: [9, 14],
  street: [6, 11],
};

const TRACK_NAME: Record<TrackType, string> = {
  highSpeed: "a high-speed circuit",
  balanced: "a balanced circuit",
  highDownforce: "a high-downforce circuit",
  street: "a street circuit",
};

/**
 * Rule-based race engineer. Reads the setup + computed performance and
 * returns prioritised, human-sounding recommendations.
 */
export function generateFeedback(s: Setup, p: Performance): EngineerNote[] {
  const notes: EngineerNote[] = [];
  const [wingMin, wingMax] = WING_WINDOW[s.trackType];

  /* ---- Aero vs circuit ---- */
  if (s.rearWing > wingMax) {
    notes.push({
      severity: "warning",
      message: `Rear wing (${s.rearWing}) is too high for ${TRACK_NAME[s.trackType]} — we're giving away ${(
        (s.rearWing - wingMax) * 2.35
      ).toFixed(0)} km/h on the straights.`,
    });
  } else if (s.rearWing < wingMin && s.weather === "dry") {
    notes.push({
      severity: "warning",
      message: `Rear wing (${s.rearWing}) is below the window for ${TRACK_NAME[s.trackType]}. Expect a nervous rear in fast corners.`,
    });
  }

  /* ---- Braking ---- */
  if (s.brakeBias >= 63) {
    notes.push({
      severity: "critical",
      message: `Brake bias at ${s.brakeBias}% is causing excessive front tire wear and lock-ups into slow corners. Bring it back toward 60%.`,
    });
  } else if (s.brakeBias <= 54) {
    notes.push({
      severity: "critical",
      message: `Brake bias at ${s.brakeBias}% is dangerously rearward — the car will want to swap ends under hard braking.`,
    });
  }
  if (s.weather !== "dry" && s.brakeBias > 59) {
    notes.push({
      severity: "warning",
      message: "In the rain there's less forward weight transfer — move brake bias rearward 2–3% to stop front lock-ups.",
    });
  }

  /* ---- Fuel ---- */
  if (s.fuelLoad >= 85) {
    notes.push({
      severity: "info",
      message: `${s.fuelLoad} L of fuel is costing us roughly ${((s.fuelLoad - 60) * 0.03).toFixed(1)} s per lap in acceleration and braking distance.`,
    });
  } else if (s.fuelLoad <= 15) {
    notes.push({
      severity: "info",
      message: "Fuel load is qualifying-spec. Great for a flyer, but we won't finish a stint on this.",
    });
  }

  /* ---- Balance ---- */
  if (p.balanceValue <= -12) {
    notes.push({
      severity: "critical",
      message: "Rear suspension is producing oversteer on corner exit. Soften the rear anti-roll bar or add rear wing before the driver loses trust.",
    });
  } else if (p.balanceValue >= 15) {
    notes.push({
      severity: "warning",
      message: "Strong understeer mid-corner. Soften the front anti-roll bar, add front ride-height rake, or trim rear wing.",
    });
  }

  /* ---- Tires ---- */
  const wetTarget = s.weather === "dry" ? 27 : s.weather === "lightRain" ? 25 : 23.5;
  if (s.tirePressure <= wetTarget - 3) {
    notes.push({
      severity: "warning",
      message: `Tire pressure (${s.tirePressure} PSI) is well under the window — more contact patch, but carcass temperatures will spike and wear will climb.`,
    });
  } else if (s.tirePressure >= wetTarget + 3.5) {
    notes.push({
      severity: "warning",
      message: `Tire pressure (${s.tirePressure} PSI) is over-inflated — the contact patch is crowned and we're skating on the centre of the tire.`,
    });
  }
  if (s.trackTemp >= 40) {
    notes.push({
      severity: "info",
      message: `Track is ${s.trackTemp}°C. Expect thermal degradation — consider raising pressures slightly less and softening the car.`,
    });
  }
  if (p.tireWear >= 65) {
    notes.push({
      severity: "critical",
      message: "Projected tire wear is severe. This setup won't live beyond a handful of laps at race pace.",
    });
  }

  /* ---- Differential ---- */
  if (s.differential >= 80) {
    notes.push({
      severity: "warning",
      message: `Diff lock at ${s.differential}% will drag the front wide on corner entry and overheat the rear tires on exit.`,
    });
  } else if (s.differential <= 15) {
    notes.push({
      severity: "info",
      message: "Diff is nearly open — good rotation, but expect inside-wheel spin off slow corners.",
    });
  }

  /* ---- Ride height ---- */
  const rake = s.rearRideHeight - s.frontRideHeight;
  if (rake < 0) {
    notes.push({
      severity: "warning",
      message: "Negative rake (front higher than rear) kills front downforce. Run the rear 4–8 mm higher than the front.",
    });
  }
  if ((s.frontRideHeight <= 28 || s.rearRideHeight <= 28) && s.trackType === "street") {
    notes.push({
      severity: "warning",
      message: "Running this low on a street circuit risks bottoming over bumps and kerbs — the platform will be unpredictable.",
    });
  }

  /* ---- Weather ---- */
  if (s.weather === "heavyRain" && (s.frontSpring + s.rearSpring > 11 || s.tirePressure > 26)) {
    notes.push({
      severity: "critical",
      message: "Heavy rain: soften springs and drop pressures to ~23–24 PSI. A stiff dry setup will aquaplane at the first braking zone.",
    });
  }
  if (s.weather === "dry" && s.airTemp <= 8) {
    notes.push({
      severity: "info",
      message: "Cold air is worth a few horsepower, but tire warm-up will take an extra lap — don't push on the out-lap.",
    });
  }

  /* ---- Positive reinforcement when it's genuinely good ---- */
  if (notes.filter((n) => n.severity !== "info").length === 0) {
    if (p.overallScore >= 70) {
      notes.push({
        severity: "positive",
        message: "Setup is in a strong window for these conditions. I'd sign this off for the race stint.",
      });
    } else {
      notes.push({
        severity: "positive",
        message: "No red flags in this setup — refine the details for more pace.",
      });
    }
  }
  if (p.setupBalance >= 88 && p.driverConfidence >= 65) {
    notes.push({
      severity: "positive",
      message: "Front and rear are working together — the balance window is excellent.",
    });
  }

  // Critical first, then warnings, then the rest.
  const order = { critical: 0, warning: 1, info: 2, positive: 3 };
  return notes.sort((a, b) => order[a.severity] - order[b.severity]).slice(0, 6);
}
