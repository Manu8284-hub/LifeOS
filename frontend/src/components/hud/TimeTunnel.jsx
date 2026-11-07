import React, { useRef, useEffect, useState } from 'react';
import { Sparkles, Compass, AlertTriangle, ArrowRight, Zap } from 'lucide-react';
import { usePerformance } from '../../context/PerformanceContext';

const TIMEFRAMES = [
  { label: '1 Month', months: 1, multiplier: 1 },
  { label: '3 Months', months: 3, multiplier: 1.15 },
  { label: '6 Months', months: 6, multiplier: 1.35 },
  { label: '1 Year', months: 12, multiplier: 1.7 },
  { label: '3 Years', months: 36, multiplier: 2.3 },
  { label: '5 Years', months: 60, multiplier: 3.1 },
];

/**
 * TimeTunnel — Flagship 3D Branching Timeline Scene.
 * Displays two diverging timelines ("Current Trajectory" vs "Optimized Trajectory").
 * Features warp-speed hyperspace transition, interactive scrubbable slider (1m to 5y),
 * interactive milestone nodes, and a lightweight 2D SVG fallback.
 */
export default function TimeTunnel({
  baseScore = 78,
  targetScore = 91,
  onMilestoneSelect,
  isWarping = false,
}) {
  const canvasRef = useRef(null);
  const { performanceMode } = usePerformance();
  const isReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const [timeIndex, setTimeIndex] = useState(1); // default 3 Months
  const [hoveredNode, setHoveredNode] = useState(null);

  const selectedHorizon = TIMEFRAMES[timeIndex];

  // Calculate dynamic projected scores based on time horizon
  const projectedCurrent = Math.max(48, Math.round(baseScore - (selectedHorizon.multiplier * 3.5)));
  const projectedOptimized = Math.min(99, Math.round(baseScore + ((targetScore - baseScore) * (selectedHorizon.multiplier / 2))));

  useEffect(() => {
    if (performanceMode || isReducedMotion || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let time = 0;

    const width = (canvas.width = 640);
    const height = (canvas.height = 360);
    const cx = width / 2;
    const cy = height / 2;

    // Warp speed hyperspace stars
    const stars = Array.from({ length: isWarping ? 160 : 70 }, () => ({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: Math.random() * width,
      pz: Math.random() * width,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += isWarping ? 0.08 : 0.02;

      // ─── 1. Hyperspace Starfield / Warp Effect ───
      const warpSpeed = isWarping ? 32 : 2.5;
      stars.forEach((star) => {
        star.z -= warpSpeed;
        if (star.z <= 0) {
          star.z = width;
          star.pz = width;
          star.x = (Math.random() - 0.5) * width;
          star.y = (Math.random() - 0.5) * height;
        }

        const k = 220 / star.z;
        const px = star.x * k + cx;
        const py = star.y * k + cy;

        const pk = 220 / star.pz;
        const ppx = star.x * pk + cx;
        const ppy = star.y * pk + cy;
        star.pz = star.z;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.moveTo(ppx, ppy);
          ctx.lineTo(px, py);
          ctx.strokeStyle = isWarping ? '#00E5FF' : 'rgba(120, 200, 255, 0.4)';
          ctx.lineWidth = isWarping ? 2.5 : 1;
          ctx.stroke();
        }
      });

      if (!isWarping) {
        // ─── 2. Branching Timeline Paths ───
        const originX = 80;
        const originY = cy;

        // Path A: "If I continue" (dimmer red-violet, declining trajectory)
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.bezierCurveTo(originX + 160, originY + 20, width - 160, originY + 90, width - 60, originY + 100);
        ctx.strokeStyle = '#FF4D6D';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(255, 77, 109, 0.7)';
        ctx.stroke();

        // Path B: "If I change" (bright hologram cyan-mint, ascending trajectory)
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.bezierCurveTo(originX + 160, originY - 20, width - 160, originY - 90, width - 60, originY - 100);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 3.5;
        ctx.shadowBlur = 18;
        ctx.shadowColor = 'rgba(0, 229, 255, 0.8)';
        ctx.stroke();

        // ─── 3. Origin Node ───
        ctx.beginPath();
        ctx.arc(originX, originY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00E5FF';
        ctx.fill();

        // Origin Label
        ctx.fillStyle = '#A0B2CD';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 0;
        ctx.fillText('PRESENT', originX, originY + 20);

        // ─── 4. End Horizon Nodes ───
        // Optimized End
        ctx.beginPath();
        ctx.arc(width - 60, originY - 100, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#3DFFA2';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#3DFFA2';
        ctx.fill();
        ctx.fillText(`OPTIMIZED: ${projectedOptimized} PTS`, width - 60, originY - 116);

        // Current End
        ctx.beginPath();
        ctx.arc(width - 60, originY + 100, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#FF4D6D';
        ctx.shadowBlur = 16;
        ctx.shadowColor = '#FF4D6D';
        ctx.fill();
        ctx.fillText(`CURRENT: ${projectedCurrent} PTS`, width - 60, originY + 124);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [performanceMode, isReducedMotion, isWarping, timeIndex, projectedCurrent, projectedOptimized]);

  return (
    <div className="relative w-full rounded-2xl glass-panel border border-primary/40 overflow-hidden select-none">
      {/* ─── Top Telemetry Header ─── */}
      <div className="flex items-center justify-between p-4 border-b border-border/70 bg-surface-elevated/40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary animate-pulse" />
          <span className="font-hud text-xs font-bold uppercase tracking-wider text-text">
            Chrono-Branching Time Tunnel
          </span>
          <span className="font-mono text-[9px] text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
            HORIZON: {selectedHorizon.label.toUpperCase()}
          </span>
        </div>

        {/* Horizon Scrubber Slider */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted uppercase">Scrub Horizon:</span>
          <input
            type="range"
            min="0"
            max={TIMEFRAMES.length - 1}
            step="1"
            value={timeIndex}
            onChange={(e) => setTimeIndex(Number(e.target.value))}
            className="w-28 sm:w-36 accent-primary h-1.5 bg-surface rounded cursor-pointer"
          />
        </div>
      </div>

      {/* ─── 3D Tunnel / Hyperspace Canvas ─── */}
      <div className="relative flex items-center justify-center p-4 min-h-[360px] bg-[#03050B]">
        {!performanceMode && !isReducedMotion ? (
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            className="w-full max-w-[640px] h-[360px]"
          />
        ) : (
          /* SVG Lightweight 2D Branching Fallback */
          <div className="w-full max-w-lg py-8 px-4 flex flex-col gap-6">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-muted">PRESENT ({baseScore} pts)</span>
              <span className="text-primary font-bold">TIMEFRAME: {selectedHorizon.label}</span>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-good/10 border border-good/40 flex justify-between items-center">
                <span className="font-hud text-sm font-bold text-good">OPTIMIZED HABITS</span>
                <span className="font-hud text-2xl font-black text-good">{projectedOptimized} PTS</span>
              </div>
              <div className="p-4 rounded-xl bg-danger/10 border border-danger/40 flex justify-between items-center">
                <span className="font-hud text-sm font-bold text-danger">STATUS QUO TRAJECTORY</span>
                <span className="font-hud text-2xl font-black text-danger">{projectedCurrent} PTS</span>
              </div>
            </div>
          </div>
        )}

        {/* Warp Speed Overlay Text */}
        {isWarping && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-30">
            <span className="font-hud text-xl sm:text-2xl font-black text-primary tracking-widest animate-pulse">
              WARPING TEMPORAL VECTORS...
            </span>
            <span className="font-mono text-xs text-muted mt-2">
              PROJECTING {selectedHorizon.label.toUpperCase()} TRAJECTORY
            </span>
          </div>
        )}
      </div>

      {/* ─── Horizon Selector Chips ─── */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-3 border-t border-border/60 bg-surface/30">
        {TIMEFRAMES.map((item, idx) => (
          <button
            key={item.label}
            onClick={() => setTimeIndex(idx)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
              timeIndex === idx
                ? 'bg-primary text-black shadow-[0_0_12px_#00E5FF]'
                : 'text-muted hover:text-text bg-surface/50 border border-border/50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
