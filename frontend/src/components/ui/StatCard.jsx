import React from 'react';
import StatTile from './StatTile';

export default function StatCard({
  label,
  value,
  unit = '',
  delta,
  deltaLabel = 'vs last week',
  icon: Icon,
  tone: _tone = 'primary',
  color: _color = 'var(--accent)',
  onClick,
  sublabel,
  className = '',
}) {
  return (
    <StatTile
      label={label}
      value={value}
      unit={unit}
      icon={Icon}
      onClick={onClick}
      description={sublabel || (delta !== undefined ? `${delta > 0 ? '+' : ''}${delta} ${deltaLabel}` : '')}
      className={className}
    />
  );
}
