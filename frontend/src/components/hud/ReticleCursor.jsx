import React, { useEffect, useState, useRef } from 'react';
import { usePerformance } from '../../context/PerformanceContext';

/**
 * ReticleCursor — Custom high-tech HUD targeting reticle.
 * Snaps corner brackets around interactive elements.
 * Desktop only; disabled automatically on touch or performance mode.
 */
export default function ReticleCursor() {
  const { performanceMode } = usePerformance();
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cursorRef = useRef(null);

  useEffect(() => {
    // Only enable on precise mouse pointers, not touch
    const isFinePointer = window.matchMedia?.('(pointer: fine)')?.matches;
    if (!isFinePointer || performanceMode) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);
    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = null;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Check if hovering interactive target
      const target = e.target;
      const isInteractive = target && (
        target.closest('button') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('select') ||
        target.closest('textarea') ||
        target.closest('[role="button"]') ||
        target.closest('.glass-panel-interactive') ||
        target.closest('[data-interactive="true"]')
      );
      setIsHovered(Boolean(isInteractive));
    };

    const render = () => {
      // Smooth lerp cursor tracking
      currentX += (mouseX - currentX) * 0.35;
      currentY += (mouseY - currentY) * 0.35;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('pointermove', onMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [performanceMode]);

  if (!isVisible || performanceMode) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2 select-none will-change-transform"
    >
      {/* Center crosshair dot */}
      <div
        className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ${
          isHovered ? 'bg-accent scale-150 shadow-[0_0_8px_#FF3DCB]' : 'bg-primary shadow-[0_0_6px_#00E5FF]'
        }`}
      />

      {/* Target Reticle Outer Ring */}
      <div
        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 ${
          isHovered
            ? 'h-9 w-9 border-accent/60 scale-110 shadow-[0_0_12px_rgba(255,61,203,0.4)]'
            : 'h-6 w-6 border-primary/40'
        }`}
      />

      {/* 4 Corner HUD Crosshair Notches on Hover */}
      {isHovered && (
        <>
          <span className="absolute -top-4 -left-4 h-2 w-2 border-t-2 border-l-2 border-accent animate-pulse" />
          <span className="absolute -top-4 left-2 h-2 w-2 border-t-2 border-r-2 border-accent animate-pulse" />
          <span className="absolute top-2 -left-4 h-2 w-2 border-b-2 border-l-2 border-accent animate-pulse" />
          <span className="absolute top-2 left-2 h-2 w-2 border-b-2 border-r-2 border-accent animate-pulse" />
        </>
      )}
    </div>
  );
}
