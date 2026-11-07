import React, { useRef, useEffect } from 'react';
import { Flame, AlertOctagon } from 'lucide-react';
import { usePerformance } from '../../context/PerformanceContext';

/**
 * StreakFlame — Procedural animated flame scaling with streak length:
 * - 1–7 days: Solar Ember (warm amber)
 * - 8–30 days: Blazing Fire (deep orange/gold)
 * - 31–99 days: Roaring Plasma (violet/magenta)
 * - 100+ days: Hyper-Cyan Blue Fire
 * - 0 days / broken: Signal Lost glitch
 */
export default function StreakFlame({ streak = 1, size = 'md' }) {
  const canvasRef = useRef(null);
  const { performanceMode } = usePerformance();
  const isReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  // Determine flame palette based on streak milestones
  const getFlameConfig = (days) => {
    if (days >= 100) {
      return {
        color: '#00E5FF',
        glow: 'rgba(0, 229, 255, 0.7)',
        label: 'HYPER_CYAN',
        particles: 28,
        speed: 1.4,
      };
    }
    if (days >= 31) {
      return {
        color: '#FF3DCB',
        glow: 'rgba(255, 61, 203, 0.7)',
        label: 'PLASMA_BLAZE',
        particles: 22,
        speed: 1.2,
      };
    }
    if (days >= 8) {
      return {
        color: '#FF8800',
        glow: 'rgba(255, 136, 0, 0.7)',
        label: 'ROARING_FIRE',
        particles: 18,
        speed: 1.0,
      };
    }
    return {
      color: '#FFB347',
      glow: 'rgba(255, 179, 71, 0.5)',
      label: 'SOLAR_EMBER',
      particles: 12,
      speed: 0.8,
    };
  };

  const config = getFlameConfig(streak);

  useEffect(() => {
    if (performanceMode || isReducedMotion || streak === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId = null;

    const width = (canvas.width = 36);
    const height = (canvas.height = 44);

    const particles = Array.from({ length: config.particles }, () => ({
      x: width / 2 + (Math.random() - 0.5) * 10,
      y: height - Math.random() * 8,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -(Math.random() * 1.5 + 0.8) * config.speed,
      size: Math.random() * 4 + 2,
      alpha: Math.random() * 0.8 + 0.2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.size *= 0.96;
        p.alpha -= 0.02;

        if (p.alpha <= 0 || p.size <= 0.5 || p.y <= 4) {
          p.x = width / 2 + (Math.random() - 0.5) * 8;
          p.y = height - 4;
          p.vx = (Math.random() - 0.5) * 0.8;
          p.vy = -(Math.random() * 1.5 + 0.8) * config.speed;
          p.size = Math.random() * 4 + 2;
          p.alpha = Math.random() * 0.8 + 0.3;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = config.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.shadowBlur = 8;
        ctx.shadowColor = config.glow;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [streak, performanceMode, isReducedMotion, config]);

  if (streak === 0) {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger/10 border border-danger/30 text-danger text-xs font-mono select-none"
        title="Streak lost — log today to reignite!"
      >
        <AlertOctagon className="h-3.5 w-3.5 animate-pulse" />
        <span className="font-bold tracking-wider">SIGNAL_LOST</span>
      </div>
    );
  }

  return (
    <div
      className="relative flex items-center gap-1.5 px-3 py-1 rounded-full border select-none transition-all duration-300"
      style={{
        backgroundColor: `${config.color}15`,
        borderColor: `${config.color}40`,
        boxShadow: `0 0 15px -3px ${config.glow}`,
      }}
      title={`${streak}-Day Streak (${config.label})`}
    >
      {/* Procedural Canvas Flame or SVG Fallback */}
      {!performanceMode && !isReducedMotion ? (
        <canvas
          ref={canvasRef}
          className="w-5 h-6 -my-1 pointer-events-none"
          width={36}
          height={44}
        />
      ) : (
        <Flame
          className="h-4 w-4 shrink-0"
          style={{ color: config.color, filter: `drop-shadow(0 0 6px ${config.glow})` }}
        />
      )}

      <div className="flex items-baseline gap-1">
        <span className="font-mono text-xs font-extrabold text-text">
          {streak}
        </span>
        <span
          className="hidden sm:inline font-mono text-[10px] font-bold uppercase tracking-wider"
          style={{ color: config.color }}
        >
          {streak === 1 ? 'DAY' : 'DAYS'}
        </span>
      </div>
    </div>
  );
}
