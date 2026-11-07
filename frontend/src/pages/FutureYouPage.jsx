import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, ArrowRight, AlertTriangle, TrendingUp, TrendingDown, CheckCircle2, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import Slider from '../components/ui/Slider';
import HudPanel from '../components/hud/HudPanel';
import TimeTunnel from '../components/hud/TimeTunnel';
import ScrambleText from '../components/hud/ScrambleText';
import { fetchFutureSimulation } from '../api/client';
import useCountUp from '../hooks/useCountUp';

export default function FutureYouPage() {
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [isWarping, setIsWarping] = useState(false);

  // Adjustable habit sliders
  const [sleepTarget, setSleepTarget] = useState(8);
  const [studyTarget, setStudyTarget] = useState(3.5);
  const [gamingTarget, setGamingTarget] = useState(45);
  const [exerciseTarget, setExerciseTarget] = useState(50);

  const runSimulation = async () => {
    setIsWarping(true);
    setRevealed(false);
    setLoading(true);

    try {
      const { simulation: sim } = await fetchFutureSimulation();
      setSimulation(sim);

      setTimeout(() => {
        setIsWarping(false);
        setRevealed(true);
        try {
          confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
        } catch (_) {}
      }, 1600);
    } catch (_) {
      setIsWarping(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // CHRONO_PREDICTIVE_SIMULATOR
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="Future You Time Tunnel" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Simulate compound trajectory splits across time horizons using local behavioral models.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={runSimulation}
          loading={loading || isWarping}
          icon={Sparkles}
          className="font-mono text-xs shadow-glow-cyan"
        >
          {isWarping ? 'WARPING TRAJECTORY...' : 'RUN SIMULATION'}
        </Button>
      </div>

      {/* ─── Habit Scenario Controls ─── */}
      <HudPanel title="Hypothetical Vector Controls" telemetryTag="// HABIT_PARAMETER_MATRIX" glow="cyan">
        <p className="text-xs text-muted mb-5 font-tech">
          Calibrate the behavioral interventions you want to test, then run the warp simulation.
        </p>
        <div className="grid sm:grid-cols-2 gap-6">
          <Slider
            label="Target Sleep Duration"
            value={sleepTarget}
            min={5}
            max={10}
            step={0.5}
            unit="hrs"
            onChange={setSleepTarget}
            subtext="Current average: 6.9h/day"
          />
          <Slider
            label="Study & Deep Work Target"
            value={studyTarget}
            min={0.5}
            max={8}
            step={0.5}
            unit="hrs"
            onChange={setStudyTarget}
            subtext="Current average: 2.5h/day"
          />
          <Slider
            label="Cap Gaming & Distraction"
            value={gamingTarget}
            min={0}
            max={180}
            step={15}
            unit="mins"
            onChange={setGamingTarget}
            subtext="Current average: 105min/day"
          />
          <Slider
            label="Daily Physical Exercise"
            value={exerciseTarget}
            min={0}
            max={90}
            step={5}
            unit="mins"
            onChange={setExerciseTarget}
            subtext="Current average: 35min/day"
          />
        </div>
      </HudPanel>

      {/* ─── Flagship 3D Time Tunnel ─── */}
      <TimeTunnel
        baseScore={78}
        targetScore={92}
        isWarping={isWarping}
      />

      {/* ─── Detailed Vector Breakdown Cards ─── */}
      {revealed && (
        <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <HudPanel title="Optimized Trajectory Vectors" telemetryTag="// HIGH_AFFINITY_GROWTH" glow="cyan">
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-good/10 border border-good/30 flex justify-between items-center">
                <span className="text-good font-bold">Deep Work Capacity:</span>
                <span className="text-text">+38% focus stamina</span>
              </div>
              <div className="p-3 rounded-xl bg-good/10 border border-good/30 flex justify-between items-center">
                <span className="text-good font-bold">Circadian Rest Score:</span>
                <span className="text-text">Deep sleep +1.4h / night</span>
              </div>
              <div className="p-3 rounded-xl bg-good/10 border border-good/30 flex justify-between items-center">
                <span className="text-good font-bold">Fatigue Risk Index:</span>
                <span className="text-good font-bold">LOW (12% Burnout Risk)</span>
              </div>
            </div>
          </HudPanel>

          <HudPanel title="Status Quo Forecast" telemetryTag="// DEFAULT_INERTIA" glow="magenta">
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 flex justify-between items-center">
                <span className="text-danger font-bold">Digital Fatigue Accumulation:</span>
                <span className="text-text">High screen inertia</span>
              </div>
              <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 flex justify-between items-center">
                <span className="text-danger font-bold">Weekly Goal Velocity:</span>
                <span className="text-text">~42% completion probability</span>
              </div>
              <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 flex justify-between items-center">
                <span className="text-danger font-bold">Burnout Vulnerability:</span>
                <span className="text-danger font-bold">ELEVATED (64% Risk)</span>
              </div>
            </div>
          </HudPanel>
        </div>
      )}

      {/* ─── Mandatory Ethical Disclaimer ─── */}
      <div className="p-4 rounded-xl border border-warm/40 bg-warm/5 text-xs text-muted flex gap-3 font-tech">
        <AlertTriangle className="h-4 w-4 text-warm shrink-0 mt-0.5" />
        <span>
          <strong className="text-warm font-mono uppercase">Important Disclaimer:</strong> All Future You projections are behavioral estimates calculated from heuristic lifestyle models and are <em>not</em> guarantees. They do not constitute medical, psychological, financial, or career advice. Always consult certified professionals before making major life decisions.
        </span>
      </div>
    </div>
  );
}
