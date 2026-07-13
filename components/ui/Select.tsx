"use client";

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Themed dropdown used for track type and weather. */
export function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <div>
      <label className="mb-1 block text-[13px] font-medium text-gray-300">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
