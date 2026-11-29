import React, { useId } from 'react';

export default function SliderField({
  label,
  value,
  min = 0,
  max = 10,
  step = 1,
  unit = '',
  onChange,
  color = 'var(--accent)',
  subtext,
  baseline,
  className = '',
}) {
  const inputId = useId();
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <label htmlFor={inputId} className="font-medium text-text">{label}</label>
        <div className="shrink-0 text-right">
          <span className="font-semibold tabular-nums text-primary">
            {value} {unit}
          </span>
          {baseline && <span className="ml-2 text-xs text-muted">{baseline}</span>}
        </div>
      </div>
      <div className="relative flex items-center">
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="h-11 min-h-11 w-full cursor-pointer appearance-none rounded-control border border-border bg-surface focus:outline-none"
          style={{
            background: `linear-gradient(to right, ${color} ${percentage}%, var(--border) ${percentage}%)`,
          }}
        />
      </div>
      {subtext && <p className="text-xs text-muted">{subtext}</p>}
    </div>
  );
}
