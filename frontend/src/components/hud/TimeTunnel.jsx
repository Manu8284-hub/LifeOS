import React, { useEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { usePerformance } from '../../context/PerformanceContext';
import { getThemeColor } from '../../utils/themeColors';

const scoreToY = (score) => 224 - Math.min(100, Math.max(0, score)) * 1.8;

export default function TimeTunnel({
  baseScore,
  projectedScore,
  horizonLabel = '90 days',
  isWarping = false,
}) {
  const canvasRef = useRef(null);
  const { performanceMode } = usePerformance();
  const [isReducedMotion, setIsReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
  );
  const canRenderProjection = Number.isFinite(baseScore) && Number.isFinite(projectedScore);
  const useStaticChart = performanceMode || isReducedMotion;

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const updatePreference = (event) => setIsReducedMotion(event.matches);
    query.addEventListener?.('change', updatePreference);
    return () => query.removeEventListener?.('change', updatePreference);
  }, []);

  useEffect(() => {
    if (useStaticChart || !canRenderProjection || !canvasRef.current) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const width = (canvas.width = 700);
    const height = (canvas.height = 280);
    const currentY = scoreToY(baseScore);
    const projectedY = scoreToY(projectedScore);
    const accent = getThemeColor('--accent');
    const muted = getThemeColor('--muted');
    const text = getThemeColor('--text');
    const stars = Array.from({ length: isWarping ? 120 : 48 }, () => ({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: Math.random() * width,
      previousZ: Math.random() * width,
    }));
    let frameId;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach((star) => {
        star.z -= isWarping ? 24 : 1.5;
        if (star.z <= 0) {
          star.z = width;
          star.previousZ = width;
          star.x = (Math.random() - 0.5) * width;
          star.y = (Math.random() - 0.5) * height;
        }
        const scale = 200 / star.z;
        const previousScale = 200 / star.previousZ;
        const x = star.x * scale + width / 2;
        const y = star.y * scale + height / 2;
        ctx.beginPath();
        ctx.moveTo(star.x * previousScale + width / 2, star.y * previousScale + height / 2);
        ctx.lineTo(x, y);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.45;
        ctx.stroke();
        ctx.globalAlpha = 1;
        star.previousZ = star.z;
      });

      ctx.beginPath();
      ctx.moveTo(52, currentY);
      ctx.lineTo(648, currentY);
      ctx.strokeStyle = muted;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(52, currentY);
      ctx.bezierCurveTo(240, currentY, 440, projectedY, 648, projectedY);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = text;
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`TODAY ${baseScore}`, 52, Math.max(18, currentY - 12));
      ctx.textAlign = 'right';
      ctx.fillText(`${horizonLabel.toUpperCase()} ${projectedScore}`, 648, Math.max(18, projectedY - 12));
      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, [baseScore, projectedScore, horizonLabel, isWarping, useStaticChart, canRenderProjection]);

  return (
    <section className="h-[360px] overflow-hidden rounded-card border border-border bg-surface p-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Zap className="h-4 w-4 shrink-0 text-primary" />
          <h3 className="truncate text-sm font-semibold text-text">Time Tunnel</h3>
        </div>
        <span className="shrink-0 rounded-control border border-border bg-surface-hover px-2.5 py-1 text-xs text-muted">
          {horizonLabel}
        </span>
      </header>

      <div className="mt-3 flex h-[276px] items-center justify-center">
        {canRenderProjection ? (
          useStaticChart ? (
            <svg
              viewBox="0 0 700 260"
              role="img"
              aria-label={`Current Life Score ${baseScore}; ${horizonLabel} projection ${projectedScore}`}
              className="h-full w-full"
              preserveAspectRatio="none"
            >
              <line x1="52" y1="40" x2="648" y2="40" stroke="var(--border)" />
              <line x1="52" y1="130" x2="648" y2="130" stroke="var(--border)" />
              <line x1="52" y1="220" x2="648" y2="220" stroke="var(--border)" />
              <path
                d={`M 52 ${scoreToY(baseScore)} L 648 ${scoreToY(baseScore)}`}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="3"
              />
              <path
                d={`M 52 ${scoreToY(baseScore)} C 240 ${scoreToY(baseScore)}, 440 ${scoreToY(projectedScore)}, 648 ${scoreToY(projectedScore)}`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
              />
              <circle cx="648" cy={scoreToY(projectedScore)} r="6" fill="var(--accent)" />
              <text x="52" y="250" fill="var(--muted)" fontSize="12">Today · {baseScore}</text>
              <text x="648" y="250" fill="var(--accent)" fontSize="12" textAnchor="end">
                {horizonLabel} · {projectedScore}
              </text>
            </svg>
          ) : (
            <canvas
              ref={canvasRef}
              width={700}
              height={280}
              aria-label={`Animated Life Score trajectory: ${baseScore} today to ${projectedScore} in ${horizonLabel}`}
              role="img"
              className="h-full w-full"
            />
          )
        ) : (
          <p className="max-w-xs text-center text-sm text-muted">
            Run a simulation to see your projected trajectory.
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 bg-muted" />
          Today&apos;s score
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 bg-primary" />
          Projection
        </span>
      </div>
    </section>
  );
}
