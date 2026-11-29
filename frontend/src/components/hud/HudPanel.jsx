import React from 'react';
import Card from '../ui/Card';

/**
 * Shared card surface for page sections and dashboard panels.
 */
export default function HudPanel({
  children,
  title,
  telemetryTag = '',
  status = 'nominal', // 'nominal' | 'alert' | 'warning' | 'standby'
  glow = 'cyan', // 'cyan' | 'violet' | 'magenta' | 'none'
  interactive = false,
  className = '',
  headerAction = null,
  ...rest
}) {
  const hasCustomPadding = /\b(?:p|px|py|pt|pb|pl|pr|ps|pe)-/.test(className);

  return (
    <Card
      interactive={interactive}
      className={`${hasCustomPadding ? '' : 'p-5 sm:p-6'} ${className}`}
      {...rest}
    >
      {(title || headerAction) && (
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0">
            {title && (
              <h3 className="truncate font-heading text-sm font-semibold text-text sm:text-base">
                {title}
              </h3>
            )}
          </div>

          {headerAction && (
            <div className="flex items-center gap-2 shrink-0">
              {headerAction}
            </div>
          )}
        </div>
      )}

      <div>{children}</div>
    </Card>
  );
}
