import React from 'react';

export default function Slider({
  label,
  value,
  min = 0,
  max = 10,
  step = 1,
  unit = '',
  onChange,
  color = 'var(--primary)',
  subtext,
  className = '',
}) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-sm">
        <label className="font-medium text-text">{label}</label>
        <span className="font-mono font-semibold text-primary">
          {value} {unit}
        </span>
      </div>

      <div className="relative flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-surface border border-border focus:outline-none"
          style={{
            background: `linear-gradient(to right, #7C6CFF ${percentage}%, var(--border) ${percentage}%)`,
          }}
        />
      </div>

      {subtext && <p className="text-xs text-muted">{subtext}</p>}
    </div>
  );
}
