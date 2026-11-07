import React, { useState, useEffect } from 'react';
import { Sparkles, Terminal, CheckCircle2 } from 'lucide-react';
import { usePerformance } from '../../context/PerformanceContext';

const BOOT_LOGS = [
  'INITIALIZING HOLOGRAPHIC LIFE COCKPIT...',
  'CONNECTING TO LOCAL BEHAVIORAL VECTOR ENGINES...',
  'CALIBRATING SLEEP, FOCUS & VITAL TELEMETRY...',
  'ALL SYSTEMS NOMINAL. COCKPIT ONLINE.',
];

export default function BootSequence({ onComplete }) {
  const { performanceMode } = usePerformance();
  const [activeStep, setActiveStep] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // If performance mode, skip instantly
    if (performanceMode) {
      sessionStorage.setItem('lifeos_booted', 'true');
      onComplete?.();
      setIsDismissed(true);
      return;
    }

    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < BOOT_LOGS.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            sessionStorage.setItem('lifeos_booted', 'true');
            setIsDismissed(true);
            onComplete?.();
          }, 450);
          return prev;
        }
      });
    }, 420);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        clearInterval(interval);
        sessionStorage.setItem('lifeos_booted', 'true');
        setIsDismissed(true);
        onComplete?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [performanceMode, onComplete]);

  if (isDismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="System Boot Sequence"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050B]/95 backdrop-blur-2xl p-6 select-none animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg p-7 rounded-2xl glass-panel border border-primary/30 shadow-[0_0_50px_rgba(0,229,255,0.2)]">
        {/* Corner HUD Brackets */}
        <span className="absolute -top-[1px] -left-[1px] h-4 w-4 border-t-2 border-l-2 border-primary" />
        <span className="absolute -top-[1px] -right-[1px] h-4 w-4 border-t-2 border-r-2 border-primary" />
        <span className="absolute -bottom-[1px] -left-[1px] h-4 w-4 border-b-2 border-l-2 border-primary" />
        <span className="absolute -bottom-[1px] -right-[1px] h-4 w-4 border-b-2 border-r-2 border-primary" />

        {/* Top Telemetry Header */}
        <div className="flex items-center justify-between pb-3 mb-5 border-b border-border/80">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
            <span className="font-hud text-xs font-bold text-primary tracking-widest uppercase">
              // BOOT_SEQUENCE_V2.4
            </span>
          </div>
          <button
            onClick={() => {
              sessionStorage.setItem('lifeos_booted', 'true');
              setIsDismissed(true);
              onComplete?.();
            }}
            className="text-[10px] font-mono text-muted hover:text-primary transition-colors border border-border/60 hover:border-primary/50 px-2 py-0.5 rounded"
          >
            SKIP [ESC]
          </button>
        </div>

        {/* Boot Terminal Output */}
        <div className="space-y-3 font-mono text-xs">
          {BOOT_LOGS.slice(0, activeStep + 1).map((log, index) => (
            <div
              key={index}
              className={`flex items-start gap-2.5 transition-all duration-200 ${
                index === activeStep ? 'text-primary font-semibold' : 'text-muted'
              }`}
            >
              <span className="text-secondary opacity-70">[{index + 1}/4]</span>
              <span>{log}</span>
              {index === activeStep && (
                <span className="inline-block w-2 h-3.5 bg-primary animate-pulse" />
              )}
            </div>
          ))}
        </div>

        {/* Progress Line */}
        <div className="mt-6 h-1 w-full rounded-full bg-surface border border-white/5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary via-secondary to-good rounded-full transition-all duration-300"
            style={{ width: `${((activeStep + 1) / BOOT_LOGS.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
