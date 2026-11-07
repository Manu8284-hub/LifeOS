import React, { useState } from 'react';
import { Info, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DemoModeBadge() {
  const { demoMode } = useAuth();
  const [showTooltip, setShowTooltip] = useState(false);

  if (!demoMode) return null;

  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip((p) => !p)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 transition-all select-none"
      >
        <Sparkles className="h-3 w-3 animate-pulse text-secondary" />
        <span>DEMO MODE</span>
        <Info className="h-3 w-3 opacity-60" />
      </button>

      {showTooltip && (
        <div className="absolute right-0 top-full mt-2 w-72 p-3.5 glass-panel bg-surface-elevated/95 border border-border-strong rounded-2xl shadow-xl z-50 text-xs text-text animate-in fade-in zoom-in-95 duration-150">
          <div className="font-semibold text-primary mb-1 flex items-center gap-1.5">
            <span>Simulated Environment Active</span>
          </div>
          <p className="text-muted leading-relaxed">
            The app is running in resilient demo mode. Daily behavior simulations, ML predictions, and AI recommendations are safely modeled locally using our high-fidelity scoring engines.
          </p>
        </div>
      )}
    </div>
  );
}
