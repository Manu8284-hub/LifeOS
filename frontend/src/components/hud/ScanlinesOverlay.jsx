import React from 'react';
import { usePerformance } from '../../context/PerformanceContext';

/**
 * ScanlinesOverlay — Provides subtle CRT scanlines and tech grid background
 * to complete the Holographic Life Cockpit ambiance.
 * Disabled automatically in Performance Mode or with prefers-reduced-motion.
 */
export default function ScanlinesOverlay() {
  const { performanceMode } = usePerformance();

  if (performanceMode) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
    >
      {/* Subtle CRT Scanlines */}
      <div className="absolute inset-0 hud-scanlines opacity-[0.035]" />

      {/* Very subtle grain */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: 'radial-gradient(var(--accent) 0.5px, transparent 0.5px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
