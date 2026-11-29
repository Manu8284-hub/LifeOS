import React from 'react';

export default function Chip({
  children,
  active = false,
  className = '',
  onClick,
  ...props
}) {
  const Element = onClick ? 'button' : 'span';

  return (
    <Element
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-control border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none ${
        active
          ? 'border-primary bg-primary text-accent-contrast'
          : 'border-border bg-surface text-muted hover:bg-surface-hover hover:text-text'
      } ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
