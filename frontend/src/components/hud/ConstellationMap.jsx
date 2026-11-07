import React, { useRef, useEffect, useState } from 'react';
import { Sparkles, List, Compass, Star } from 'lucide-react';
import { usePerformance } from '../../context/PerformanceContext';

const CATEGORY_COLORS = {
  Career: '#00E5FF',
  Study: '#8B5CFF',
  Health: '#3DFFA2',
  Fitness: '#FFB347',
  Habits: '#FF3DCB',
  Finance: '#FFD700',
};

/**
 * ConstellationMap — Goals represented as an interactive star map.
 * Stars scale and shine with goal progress.
 * Constellation lines connect goals within the same vector/category.
 * Supports dragging stars, hover tooltips, and a list-view toggle.
 */
export default function ConstellationMap({
  goals = [],
  onSelectGoal,
  isListView,
  onToggleListView,
}) {
  const canvasRef = useRef(null);
  const { performanceMode } = usePerformance();
  const [stars, setStars] = useState([]);
  const [hoveredStar, setHoveredStar] = useState(null);
  const [draggedStar, setDraggedStar] = useState(null);

  // Initialize star coordinates based on category constellations
  useEffect(() => {
    if (!goals.length) return;

    const angleStep = (Math.PI * 2) / goals.length;
    const initialStars = goals.map((goal, idx) => {
      const radius = 100 + (idx % 3) * 45;
      const angle = idx * angleStep;
      return {
        id: goal.id || goal._id || `star-${idx}`,
        title: goal.title,
        category: goal.category || 'Career',
        color: CATEGORY_COLORS[goal.category] || '#00E5FF',
        progress: goal.target ? Math.min(100, Math.round((goal.currentProgress / goal.target) * 100)) : 50,
        status: goal.status,
        x: 260 + Math.cos(angle) * radius,
        y: 200 + Math.sin(angle) * radius,
        originalGoal: goal,
      };
    });

    setStars(initialStars);
  }, [goals]);

  useEffect(() => {
    if (isListView || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let pulseTime = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pulseTime += 0.03;

      // ─── 1. Background Nebula Star Dust ───
      if (!performanceMode) {
        ctx.fillStyle = 'rgba(0, 229, 255, 0.15)';
        for (let i = 0; i < 40; i++) {
          const nx = (i * 73) % canvas.width;
          const ny = (i * 97) % canvas.height;
          ctx.beginPath();
          ctx.arc(nx, ny, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ─── 2. Draw Constellation Connection Lines ───
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const s1 = stars[i];
          const s2 = stars[j];
          const isSameCat = s1.category === s2.category;
          const dx = s1.x - s2.x;
          const dy = s1.y - s2.y;
          const dist = Math.hypot(dx, dy);

          // Connect if same category or nearby
          if (isSameCat || dist < 140) {
            ctx.beginPath();
            ctx.moveTo(s1.x, s1.y);
            ctx.lineTo(s2.x, s2.y);
            ctx.strokeStyle = isSameCat ? s1.color : 'rgba(120, 200, 255, 0.12)';
            ctx.lineWidth = isSameCat ? 1.5 : 0.8;
            ctx.globalAlpha = isSameCat ? 0.45 : 0.2;
            if (!performanceMode && isSameCat) {
              ctx.shadowBlur = 8;
              ctx.shadowColor = s1.color;
            } else {
              ctx.shadowBlur = 0;
            }
            ctx.stroke();
          }
        }
      }

      // ─── 3. Draw Stars & Glowing Halo Nodes ───
      stars.forEach((star) => {
        const isCompleted = star.status === 'completed';
        const isHovered = hoveredStar?.id === star.id;
        const radius = Math.max(4, 5 + (star.progress / 100) * 5);
        const pulse = Math.sin(pulseTime + star.x) * 1.5;

        // Outer Glow Halo
        ctx.beginPath();
        ctx.arc(star.x, star.y, radius * (isHovered ? 2.5 : 1.8) + (isCompleted ? pulse : 0), 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = isHovered ? 0.35 : 0.15;
        ctx.fill();

        // Star Core Node
        ctx.beginPath();
        ctx.arc(star.x, star.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isCompleted ? '#FFFFFF' : star.color;
        ctx.globalAlpha = 1;
        if (!performanceMode) {
          ctx.shadowBlur = isCompleted ? 18 : 10;
          ctx.shadowColor = star.color;
        }
        ctx.fill();

        // Title Label under Star
        ctx.fillStyle = isHovered ? '#FFFFFF' : '#A0B2CD';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 0;
        ctx.fillText(star.title.slice(0, 16), star.x, star.y + radius + 14);
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [stars, hoveredStar, isListView, performanceMode]);

  // Pointer Interaction Handlers
  const handlePointerDown = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const clicked = stars.find((s) => Math.hypot(s.x - mx, s.y - my) < 20);
    if (clicked) {
      setDraggedStar(clicked);
    }
  };

  const handlePointerMove = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (draggedStar) {
      setStars((prev) =>
        prev.map((s) => (s.id === draggedStar.id ? { ...s, x: mx, y: my } : s))
      );
    } else {
      const hovered = stars.find((s) => Math.hypot(s.x - mx, s.y - my) < 18);
      setHoveredStar(hovered || null);
    }
  };

  const handlePointerUp = (e) => {
    if (draggedStar) {
      setDraggedStar(null);
    } else if (hoveredStar) {
      onSelectGoal?.(hoveredStar.originalGoal);
    }
  };

  return (
    <div className="relative w-full rounded-2xl glass-panel border border-border/70 overflow-hidden select-none">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between p-4 border-b border-border/60 bg-surface-elevated/40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary animate-spin" style={{ animationDuration: '30s' }} />
          <span className="font-hud text-xs font-bold uppercase tracking-wider text-text">
            Goal Constellation Star-Map
          </span>
          <span className="hidden sm:inline-block font-mono text-[9px] text-primary/70 px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
            DRAG_STARS // CLICK_INSPECT
          </span>
        </div>

        <button
          onClick={onToggleListView}
          className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-medium border border-border bg-surface text-muted hover:text-text hover:border-primary/40 transition-colors"
        >
          <List className="h-3.5 w-3.5" />
          <span>{isListView ? 'Star-Map View' : 'List View'}</span>
        </button>
      </div>

      {/* Interactive Canvas Star Map */}
      <div className="relative flex items-center justify-center p-4 min-h-[380px] bg-gradient-to-b from-transparent via-[#00E5FF]/[0.02] to-transparent">
        <canvas
          ref={canvasRef}
          width={520}
          height={380}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full max-w-[520px] h-[380px] cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Hover Inspector Tooltip */}
        {hoveredStar && (
          <div
            className="absolute z-20 pointer-events-none p-3 rounded-xl glass-panel border border-primary/50 shadow-[0_0_20px_rgba(0,229,255,0.3)] text-xs font-mono animate-in fade-in zoom-in-95 duration-150"
            style={{
              left: Math.min(hoveredStar.x + 10, 360),
              top: Math.max(hoveredStar.y - 60, 20),
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hoveredStar.color }} />
              <span className="font-bold text-text">{hoveredStar.title}</span>
            </div>
            <div className="text-muted text-[10px]">
              Category: <span style={{ color: hoveredStar.color }}>{hoveredStar.category}</span>
            </div>
            <div className="text-muted text-[10px]">
              Progress: <strong className="text-good">{hoveredStar.progress}%</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
