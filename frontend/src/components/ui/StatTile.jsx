import React from 'react';
import Card from './Card';

export default function StatTile({
  label,
  value,
  unit = '',
  description,
  icon: Icon,
  adornment,
  onClick,
  className = '',
}) {
  return (
    <Card
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={`flex min-h-[116px] items-center justify-between gap-4 p-5 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm text-muted">
          {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />}
          <span className="truncate">{label}</span>
        </div>
        <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-text">
          {value}
          {unit && <span className="ml-1 text-sm font-medium text-muted">{unit}</span>}
        </p>
        {description && <p className="mt-1 text-xs text-muted">{description}</p>}
      </div>
      {adornment && <div className="shrink-0">{adornment}</div>}
    </Card>
  );
}
