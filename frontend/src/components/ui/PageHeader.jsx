import React from 'react';
import SectionLabel from './SectionLabel';

export default function PageHeader({ title, subtitle, eyebrow, actions, className = '' }) {
  return (
    <header className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="min-w-0">
        {eyebrow && <SectionLabel className="mb-1.5">{eyebrow}</SectionLabel>}
        <h1 className="font-heading text-2xl font-semibold text-text sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
