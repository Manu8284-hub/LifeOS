import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePerformance } from '../../context/PerformanceContext';

const SpotlightContext = createContext({ mouseX: 0, mouseY: 0 });

export function SpotlightProvider({ children }) {
  const { performanceMode } = usePerformance();
  const spotlightRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    setIsDesktop(window.matchMedia?.('(pointer: fine)')?.matches);
  }, []);

  useEffect(() => {
    if (performanceMode || !isDesktop) return;

    let rafId = null;
    let targetX = -500;
    let targetY = -500;

    const handlePointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          if (spotlightRef.current) {
            spotlightRef.current.style.transform = `translate3d(${targetX - 250}px, ${targetY - 250}px, 0)`;
          }
          rafId = null;
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [performanceMode, isDesktop]);

  return (
    <SpotlightContext.Provider value={{ isDesktop }}>
      {/* Dynamic Cursor Spotlight (Soft Cyan Glow) */}
      {!performanceMode && isDesktop && (
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="fixed top-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none z-30 opacity-25 mix-blend-screen transition-opacity duration-500 will-change-transform"
          style={{
            background: 'radial-gradient(circle, rgba(0, 229, 255, 0.28) 0%, rgba(139, 92, 255, 0.12) 40%, transparent 70%)',
            transform: 'translate3d(-500px, -500px, 0)',
          }}
        />
      )}
      {children}
    </SpotlightContext.Provider>
  );
}

export const useSpotlight = () => useContext(SpotlightContext);
