import React from 'react';

export default function AuroraBackground({ children, className = '' }) {
  return (
    <div className={`min-h-screen w-full bg-background ${className}`}>
      {children}
    </div>
  );
}
