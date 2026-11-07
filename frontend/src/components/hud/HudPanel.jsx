import React from 'react';

/**
 * HudPanel — The core surface component of the Holographic Life Cockpit.
 * Features frosted glass, glowing borders, corner HUD brackets, tick marks,
 * and decorative telemetry headers.
 */
export default function HudPanel({
  children,
  title,
  telemetryTag = '// TELEMETRY_ONLINE',
  status = 'nominal', // 'nominal' | 'alert' | 'warning' | 'standby'
  glow = 'cyan', // 'cyan' | 'violet' | 'magenta' | 'none'
  interactive = false,
  className = '',
  headerAction = null,
  ...rest
}) {
  const statusColors = {
    nominal: 'bg-good text-good shadow-[0_0_8px_rgba(61,255,162,0.6)]',
    alert: 'bg-danger text-danger shadow-[0_0_8px_rgba(255,77,109,0.8)]',
    warning: 'bg-warm text-warm shadow-[0_0_8px_rgba(255,179,71,0.6)]',
    standby: 'bg-primary text-primary shadow-[0_0_8px_rgba(0,229,255,0.6)]',
  };

  const glowStyles = {
    cyan: 'hover:border-primary/50 hover:shadow-[0_0_30px_-5px_rgba(0,229,255,0.22)]',
    violet: 'hover:border-secondary/50 hover:shadow-[0_0_30px_-5px_rgba(139,92,255,0.22)]',
    magenta: 'hover:border-accent/50 hover:shadow-[0_0_30px_-5px_rgba(255,61,203,0.22)]',
    none: '',
  };

  return (
    <div
      className={`relative rounded-2xl glass-panel p-5 sm:p-6 transition-all duration-300 ${
        interactive ? 'glass-panel-interactive cursor-pointer' : ''
      } ${glowStyles[glow]} ${className}`}
      {...rest}
    >
      {/* ─── Corner HUD Brackets ─── */}
      <span aria-hidden="true" className="absolute -top-[1px] -left-[1px] h-3 w-3 border-t-2 border-l-2 border-primary/60 rounded-tl-sm pointer-events-none transition-all duration-200" />
      <span aria-hidden="true" className="absolute -top-[1px] -right-[1px] h-3 w-3 border-t-2 border-r-2 border-primary/60 rounded-tr-sm pointer-events-none transition-all duration-200" />
      <span aria-hidden="true" className="absolute -bottom-[1px] -left-[1px] h-3 w-3 border-b-2 border-l-2 border-primary/60 rounded-bl-sm pointer-events-none transition-all duration-200" />
      <span aria-hidden="true" className="absolute -bottom-[1px] -right-[1px] h-3 w-3 border-b-2 border-r-2 border-primary/60 rounded-br-sm pointer-events-none transition-all duration-200" />

      {/* ─── Subtle Side Tick Marks ─── */}
      <div aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-1 -translate-x-[1px] pointer-events-none opacity-40">
        <span className="h-2 w-[2px] bg-primary/70" />
        <span className="h-1 w-[2px] bg-primary/40" />
      </div>
      <div aria-hidden="true" className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-1 translate-x-[1px] pointer-events-none opacity-40">
        <span className="h-2 w-[2px] bg-primary/70" />
        <span className="h-1 w-[2px] bg-primary/40" />
      </div>

      {/* ─── HUD Top Telemetry Bar (if title or tag provided) ─── */}
      {(title || telemetryTag || headerAction) && (
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full shrink-0 animate-pulse ${statusColors[status] || statusColors.nominal}`}
            />
            {title && (
              <h3 className="font-hud text-xs sm:text-sm font-bold tracking-wider uppercase text-text truncate">
                {title}
              </h3>
            )}
            {telemetryTag && (
              <span
                aria-hidden="true"
                className="hidden md:inline-block font-mono text-[10px] tracking-widest text-primary/70 uppercase"
              >
                {telemetryTag}
              </span>
            )}
          </div>

          {headerAction && (
            <div className="flex items-center gap-2 shrink-0">
              {headerAction}
            </div>
          )}
        </div>
      )}

      {/* Panel Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
