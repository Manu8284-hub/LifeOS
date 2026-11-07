import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import Card from './Card';

export default function StatCard({
  label,
  value,
  unit = '',
  delta,
  deltaLabel = 'vs last week',
  icon: Icon,
  tone = 'primary',
  color = '#7C6CFF',
  onClick,
  sublabel,
  className = '',
}) {
  const toneMap = {
    primary: {
      bg: 'from-primary/15 to-transparent',
      border: 'border-primary/20 hover:border-primary/50',
      iconColor: 'text-primary',
    },
    secondary: {
      bg: 'from-secondary/15 to-transparent',
      border: 'border-secondary/20 hover:border-secondary/50',
      iconColor: 'text-secondary',
    },
    warm: {
      bg: 'from-warm/15 to-transparent',
      border: 'border-warm/20 hover:border-warm/50',
      iconColor: 'text-warm',
    },
    danger: {
      bg: 'from-danger/15 to-transparent',
      border: 'border-danger/20 hover:border-danger/50',
      iconColor: 'text-danger',
    },
    health: {
      bg: 'from-emerald-500/15 to-transparent',
      border: 'border-emerald-500/20 hover:border-emerald-500/50',
      iconColor: 'text-emerald-400',
    },
    coding: {
      bg: 'from-cyan-500/15 to-transparent',
      border: 'border-cyan-500/20 hover:border-cyan-500/50',
      iconColor: 'text-cyan-400',
    },
  };

  const selectedTone = toneMap[tone] || toneMap.primary;

  const isPositive = delta > 0;
  const isNegative = delta < 0;

  return (
    <Card
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={`relative overflow-hidden bg-gradient-to-br ${selectedTone.bg} ${selectedTone.border} ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && (
            <div className={`p-2 rounded-xl bg-surface-elevated/60 ${selectedTone.iconColor}`}>
              <Icon className="h-4 w-4" />
            </div>
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            {label}
          </span>
        </div>

        {delta !== undefined && (
          <div
            className={`flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-mono font-medium ${
              isPositive
                ? 'bg-secondary/10 text-secondary border border-secondary/20'
                : isNegative
                ? 'bg-danger/10 text-danger border border-danger/20'
                : 'bg-muted/10 text-muted border border-muted/20'
            }`}
          >
            {isPositive && <ArrowUpRight className="h-3 w-3" />}
            {isNegative && <ArrowDownRight className="h-3 w-3" />}
            {!isPositive && !isNegative && <Minus className="h-3 w-3" />}
            <span>{isPositive ? `+${delta}` : delta}%</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-bold font-mono text-text tracking-tight">
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-muted">{unit}</span>}
      </div>

      {(deltaLabel || sublabel) && (
        <div className="mt-2 text-xs text-muted">
          {sublabel || deltaLabel}
        </div>
      )}
    </Card>
  );
}
