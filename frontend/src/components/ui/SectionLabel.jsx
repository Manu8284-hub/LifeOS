import React from 'react';

export default function SectionLabel({ children, className = '' }) {
  return (
    <p className={`text-[11px] font-medium text-muted ${className}`}>
      {children}
    </p>
  );
}
