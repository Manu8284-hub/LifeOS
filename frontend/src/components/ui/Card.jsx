import React from 'react';

export default function Card({
  children,
  className = '',
  interactive = false,
  glow = false,
  glowColor = 'primary',
  onClick,
  ...props
}) {
  const glowClasses = {
    primary: 'hover:shadow-[0_0_35px_-5px_rgba(124,108,255,0.25)] hover:border-primary/40',
    secondary: 'hover:shadow-[0_0_35px_-5px_rgba(45,226,196,0.22)] hover:border-secondary/40',
    warm: 'hover:shadow-[0_0_35px_-5px_rgba(255,184,107,0.22)] hover:border-warm/40',
  };

  return (
    <div
      onClick={onClick}
      className={`glass-panel rounded-2xl p-5 ${
        interactive ? 'glass-panel-interactive cursor-pointer' : ''
      } ${glow ? glowClasses[glowColor] || glowClasses.primary : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
