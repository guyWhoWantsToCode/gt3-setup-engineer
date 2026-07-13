"use client";

import { memo } from "react";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  hint?: string;
  onChange: (value: number) => void;
}

/**
 * Styled range input with a filled track. Memoised so only the slider whose
 * value changed re-renders while dragging.
 */
function SliderInner({ label, value, min, max, step, unit, hint, onChange }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="group">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label className="text-[13px] font-medium text-gray-300">{label}</label>
        <span className="font-mono text-[13px] font-semibold tabular-nums text-accent">
          {value}
          {unit && <span className="ml-0.5 text-[11px] text-muted">{unit}</span>}
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ["--fill" as string]: `${fill}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && (
        <p className="mt-0.5 h-0 overflow-hidden text-[11px] text-muted opacity-0 transition-all duration-200 group-hover:h-4 group-hover:opacity-100">
          {hint}
        </p>
      )}
    </div>
  );
}

export const Slider = memo(SliderInner);
