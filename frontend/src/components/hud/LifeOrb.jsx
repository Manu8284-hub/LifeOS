import React, { useRef, useEffect, useState } from 'react';
import { usePerformance } from '../../context/PerformanceContext';
import useCountUp from '../../hooks/useCountUp';

/**
 * LifeOrb — The Signature Holographic Cockpit 3D Orb.
 * Renders a 3D wireframe particle sphere whose size, rotation,
 * oscillation, and color shift according to the user's Life Score.
 * Sub-scores revolve as interactive satellites around the orb.
 * Includes mouse tilt parallax, log-save ripple flash, and a low-power SVG fallback.
 */
export default function LifeOrb({
  score = 78,
  subScores = {
    productivity: 82,
    sleep: 75,
    wellness: 74,
    mental: 80,
  },
  onSelectSubScore,
  saveRippleTrigger = 0,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { performanceMode } = usePerformance();
  const animatedScore = useCountUp(score, 1200);

  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [activeSatellite, setActiveSatellite] = useState(null);
  const isReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  // Determine orb visual attributes based on Life Score
  const getOrbState = (val) => {
    if (val < 50) {
      return {
        color: '#FF4D6D', // Glitch Red
        glow: 'rgba(255, 77, 109, 0.65)',
        statusText: 'CRITICAL_FATIGUE',
        speed: 0.022,
        jitter: 1.8,
        radius: 95,
      };
    }
    if (val < 75) {
      return {
        color: '#8B5CFF', // Deep Violet
        glow: 'rgba(139, 92, 255, 0.6)',
        statusText: 'SUB_OPTIMAL_FLOW',
        speed: 0.012,
        jitter: 0.4,
        radius: 105,
      };
    }
    return {
      color: '#00E5FF', // Pure Hologram Cyan
      glow: 'rgba(0, 229, 255, 0.75)',
      statusText: 'OPTIMAL_EQUILIBRIUM',
      speed: 0.008,
      jitter: 0,
      radius: 115,
    };
  };

  const orbState = getOrbState(score);

  // Satellites orbital data
  const satellites = [
    { id: 'productivity', label: 'PROD', val: subScores.productivity || 80, color: '#00E5FF', phase: 0 },
    { id: 'sleep', label: 'REST', val: subScores.sleep || 75, color: '#3DFFA2', phase: Math.PI / 2 },
    { id: 'wellness', label: 'BODY', val: subScores.wellness || 72, color: '#FFB347', phase: Math.PI },
    { id: 'mental', label: 'MIND', val: subScores.mental || 85, color: '#8B5CFF', phase: (3 * Math.PI) / 2 },
  ];

  // Mouse Parallax
  const handleMouseMove = (e) => {
    if (performanceMode || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: x * 20, y: y * 20 });
  };

  useEffect(() => {
    if (performanceMode || isReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId = null;

    const width = (canvas.width = 320);
    const height = (canvas.height = 320);
    const cx = width / 2;
    const cy = height / 2;

    // Generate 3D spherical vertices
    const points = [];
    const count = 180;
    for (let i = 0; i < count; i++) {
      const theta = Math.acos(1 - 2 * (i / count));
      const phi = Math.PI * (1 + Math.sqrt(5)) * i;
      points.push({
        x: Math.sin(theta) * Math.cos(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(theta),
      });
    }

    let angleX = 0;
    let angleY = 0;
    let orbitAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      angleX += orbState.speed + (mouseOffset.y * 0.0005);
      angleY += orbState.speed * 1.3 + (mouseOffset.x * 0.0005);
      orbitAngle += 0.015;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // Render glowing core wireframe
      ctx.beginPath();
      ctx.arc(cx + mouseOffset.x * 0.3, cy + mouseOffset.y * 0.3, orbState.radius * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = `${orbState.color}08`;
      ctx.shadowBlur = 30;
      ctx.shadowColor = orbState.glow;
      ctx.fill();

      // Project & draw 3D spherical particles
      points.forEach((p, idx) => {
        // Rotation around Y
        let x1 = p.x * cosY - p.z * sinY;
        let z1 = p.z * cosY + p.x * sinY;
        // Rotation around X
        let y1 = p.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + p.y * sinX;

        // Apply Jitter if low life score
        if (orbState.jitter > 0) {
          x1 += (Math.random() - 0.5) * 0.04 * orbState.jitter;
          y1 += (Math.random() - 0.5) * 0.04 * orbState.jitter;
        }

        // Perspective scale
        const scale = 300 / (300 + z2 * orbState.radius);
        const px = cx + x1 * orbState.radius * scale + mouseOffset.x * 0.4;
        const py = cy + y1 * orbState.radius * scale + mouseOffset.y * 0.4;
        const alpha = Math.max(0.12, (z2 + 1) / 2);

        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, 1.8 * scale), 0, Math.PI * 2);
        ctx.fillStyle = orbState.color;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = z2 > 0 ? 8 : 0;
        ctx.shadowColor = orbState.color;
        ctx.fill();

        // Connect nearby points with faint holographic wireframe lines
        if (idx % 7 === 0) {
          const next = points[(idx + 1) % count];
          const nx1 = next.x * cosY - next.z * sinY;
          const nz1 = next.z * cosY + next.x * sinY;
          const ny1 = next.y * cosX - nz1 * sinX;
          const nz2 = nz1 * cosX + next.y * sinX;
          const nScale = 300 / (300 + nz2 * orbState.radius);

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(
            cx + nx1 * orbState.radius * nScale + mouseOffset.x * 0.4,
            cy + ny1 * orbState.radius * nScale + mouseOffset.y * 0.4
          );
          ctx.strokeStyle = orbState.color;
          ctx.globalAlpha = alpha * 0.25;
          ctx.stroke();
        }
      });

      // ─── Render Orbiting Satellites on Ellipse ───
      satellites.forEach((sat) => {
        const theta = orbitAngle + sat.phase;
        const rx = 135;
        const ry = 48;
        const sx = cx + Math.cos(theta) * rx + mouseOffset.x * 0.5;
        const sy = cy + Math.sin(theta) * ry + mouseOffset.y * 0.5;
        const zOrbit = Math.sin(theta);
        const satAlpha = Math.max(0.3, (zOrbit + 1.2) / 2.2);

        // Satellite glow dot
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = sat.color;
        ctx.globalAlpha = satAlpha;
        ctx.shadowBlur = 12;
        ctx.shadowColor = sat.color;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [score, performanceMode, isReducedMotion, orbState, mouseOffset]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouseOffset({ x: 0, y: 0 })}
      className="relative flex flex-col items-center justify-center p-6 select-none"
    >
      {/* 3D Canvas / Low-Power SVG Fallback */}
      <div className="relative w-[320px] h-[320px] flex items-center justify-center">
        {!performanceMode && !isReducedMotion ? (
          <canvas
            ref={canvasRef}
            width={320}
            height={320}
            className="w-[320px] h-[320px] pointer-events-none"
          />
        ) : (
          /* High-Contrast Lightweight SVG Gauge Fallback */
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="rgba(120, 200, 255, 0.12)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={orbState.color}
                strokeWidth="6"
                strokeDasharray={`${(score / 100) * 264} 264`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-4 rounded-full border border-dashed border-primary/20 animate-spin" style={{ animationDuration: '40s' }} />
          </div>
        )}

        {/* Center Life Score Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-mono text-[10px] uppercase tracking-widest text-primary/70 font-bold mb-1">
            // LIFE_SCORE
          </span>
          <span
            className="font-hud text-5xl sm:text-6xl font-black tracking-tight"
            style={{
              color: orbState.color,
              textShadow: `0 0 25px ${orbState.glow}`,
            }}
          >
            {animatedScore}
          </span>
          <span
            className="font-mono text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full mt-1.5 border"
            style={{
              color: orbState.color,
              borderColor: `${orbState.color}40`,
              backgroundColor: `${orbState.color}15`,
            }}
          >
            {orbState.statusText}
          </span>
        </div>
      </div>

      {/* Orbiting Satellite Detail Pills */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-md">
        {satellites.map((sat) => (
          <button
            key={sat.id}
            onClick={() => onSelectSubScore?.(sat.id)}
            onMouseEnter={() => setActiveSatellite(sat.id)}
            onMouseLeave={() => setActiveSatellite(null)}
            className="p-2.5 rounded-xl border glass-panel transition-all duration-200 text-left hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              borderColor: activeSatellite === sat.id ? sat.color : 'rgba(120, 200, 255, 0.15)',
              boxShadow: activeSatellite === sat.id ? `0 0 15px -3px ${sat.color}40` : 'none',
            }}
          >
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-muted uppercase">
              <span>{sat.label}</span>
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: sat.color }} />
            </div>
            <div className="font-hud text-base font-bold text-text mt-0.5" style={{ color: sat.color }}>
              {sat.val}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
