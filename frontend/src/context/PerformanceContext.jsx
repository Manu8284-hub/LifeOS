import React, { createContext, useContext, useState, useEffect } from 'react';

const PerformanceContext = createContext({
  performanceMode: false,
  setPerformanceMode: () => {},
  togglePerformanceMode: () => {},
  isLowPowerDetected: false,
});

export function PerformanceProvider({ children }) {
  const [performanceMode, setPerformanceModeState] = useState(() => {
    const saved = localStorage.getItem('lifeos_perf_mode');
    if (saved !== null) {
      return saved === 'true';
    }

    // Auto-detection for low-power or constrained environments
    const isReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const isSaveData = Boolean(navigator.connection?.saveData);
    const isLowCores = Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;

    return Boolean(isReducedMotion || isSaveData || (isLowCores && isTouch));
  });

  const [isLowPowerDetected] = useState(() => {
    const isReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const isSaveData = Boolean(navigator.connection?.saveData);
    const isLowCores = Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    return Boolean(isReducedMotion || isSaveData || isLowCores);
  });

  const setPerformanceMode = (val) => {
    setPerformanceModeState(val);
    localStorage.setItem('lifeos_perf_mode', String(val));
  };

  const togglePerformanceMode = () => {
    setPerformanceModeState((prev) => {
      const next = !prev;
      localStorage.setItem('lifeos_perf_mode', String(next));
      return next;
    });
  };

  useEffect(() => {
    if (performanceMode) {
      document.documentElement.classList.add('perf-mode');
    } else {
      document.documentElement.classList.remove('perf-mode');
    }
  }, [performanceMode]);

  return (
    <PerformanceContext.Provider
      value={{
        performanceMode,
        setPerformanceMode,
        togglePerformanceMode,
        isLowPowerDetected,
      }}
    >
      {children}
    </PerformanceContext.Provider>
  );
}

export const usePerformance = () => useContext(PerformanceContext);
