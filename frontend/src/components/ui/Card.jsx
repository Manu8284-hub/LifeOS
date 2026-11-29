import React from 'react';

export default function Card({
  children,
  as: Element = 'div',
  className = '',
  interactive = false,
  glow: _glow = false,
  glowColor: _glowColor = 'primary',
  onClick,
  ...props
}) {
  const hasPaddingClass = /\b(?:p|px|py|pt|pb|pl|pr|ps|pe)-/.test(className);

  return (
    <Element
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(event);
        }
      } : undefined}
      className={`rounded-card border border-border bg-surface ${hasPaddingClass ? '' : 'p-5'} ${
        interactive ? 'cursor-pointer transition-colors hover:bg-surface-hover' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
