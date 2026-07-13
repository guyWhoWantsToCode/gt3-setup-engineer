"use client";

import { memo } from "react";
import type { Setup, TrackType, Weather } from "@/lib/types";
import { SLIDER_SPECS, TRACK_TYPE_LABELS, WEATHER_LABELS } from "@/lib/defaults";
import { Slider } from "@/components/ui/Slider";
import { Select } from "@/components/ui/Select";

interface SetupControlsProps {
  setup: Setup;
  onChange: (key: keyof Setup, value: number | string) => void;
}

/** Groups of sliders, in the order an engineer would work through the car. */
const GROUPS: { title: string; keys: (keyof Setup)[] }[] = [
  { title: "Aero & Platform", keys: ["frontRideHeight", "rearRideHeight", "rearWing"] },
  { title: "Suspension", keys: ["frontARB", "rearARB", "frontSpring", "rearSpring"] },
  { title: "Brakes & Driveline", keys: ["brakeBias", "differential"] },
  { title: "Tires & Fuel", keys: ["tirePressure", "fuelLoad"] },
  { title: "Conditions", keys: ["trackTemp", "airTemp"] },
];

function SetupControlsInner({ setup, onChange }: SetupControlsProps) {
  return (
    <div className="space-y-5">
      {GROUPS.map((group) => (
        <section key={group.title} className="glass p-4 sm:p-5">
          <h3 className="eyebrow mb-4">{group.title}</h3>
          <div className="space-y-4">
            {group.keys.map((key) => {
              const spec = SLIDER_SPECS.find((s) => s.key === key)!;
              return (
                <Slider
                  key={key}
                  label={spec.label}
                  value={setup[key] as number}
                  min={spec.min}
                  max={spec.max}
                  step={spec.step}
                  unit={spec.unit}
                  hint={spec.hint}
                  onChange={(v) => onChange(key, v)}
                />
              );
            })}
          </div>
        </section>
      ))}

      <section className="glass p-4 sm:p-5">
        <h3 className="eyebrow mb-4">Circuit & Weather</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select<TrackType>
            label="Track Type"
            value={setup.trackType}
            options={(Object.keys(TRACK_TYPE_LABELS) as TrackType[]).map((t) => ({
              value: t,
              label: TRACK_TYPE_LABELS[t],
            }))}
            onChange={(v) => onChange("trackType", v)}
          />
          <Select<Weather>
            label="Weather"
            value={setup.weather}
            options={(Object.keys(WEATHER_LABELS) as Weather[]).map((w) => ({
              value: w,
              label: WEATHER_LABELS[w],
            }))}
            onChange={(v) => onChange("weather", v)}
          />
        </div>
      </section>
    </div>
  );
}

export const SetupControls = memo(SetupControlsInner);
