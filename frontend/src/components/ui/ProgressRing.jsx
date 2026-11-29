import React from 'react';

export default function ProgressRing({
  value = 0,
  max = 100,
  size = 100,
  strokeWidth = 8,
  color = 'var(--accent)',
  gradientId,
  gradientColors,
  label,
  sublabel,
  showValue = true,
  className = '',
}) {
  const normalizedValue = Math.min(Math.max(value, 0), max);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedValue / max) * circumference;

  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          className="h-full w-full -rotate-90 transform"
          viewBox={`0 0 ${size} ${size}`}
          aria-valuenow={normalizedValue}
          aria-valuemin={0}
          aria-valuemax={max}
          role="progressbar"
        >
          {gradientId && gradientColors && (
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={gradientColors[0]} />
                <stop offset="100%" stopColor={gradientColors[1]} />
              </linearGradient>
            </defs>
          )}

          {/* Track background */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--ring-track)"
            strokeWidth={strokeWidth}
          />

          {/* Progress fill */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={gradientId ? `url(#${gradientId})` : color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </svg>

        {showValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono font-bold text-text" style={{ fontSize: size * 0.24 }}>
              {Math.round(normalizedValue)}
            </span>
            {sublabel && (
              <span className="text-[10px] uppercase tracking-wider text-muted font-medium">
                {sublabel}
              </span>
            )}
          </div>
        )}
      </div>

      {label && (
        <span className="mt-2 text-xs font-medium text-text text-center">
          {label}
        </span>
      )}
    </div>
  );
}
