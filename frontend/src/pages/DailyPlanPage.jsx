import React, { useState, useEffect } from 'react';
import {
  CalendarDays, RefreshCw, CheckCircle2, Circle, Plus, Zap, Clock, Radio, Compass
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import ScrambleText from '../components/hud/ScrambleText';
import { generateDailyPlan } from '../api/client';
import { useLifeOS } from '../context/LifeOSContext';

const CATEGORY_COLORS = {
  Health: '#3DFFA2',
  Coding: '#00E5FF',
  Study: '#8B5CFF',
  Career: '#00E5FF',
  Leisure: '#FF3DCB',
  Reflection: '#FFB347',
};

function parseSlots(slots) {
  return slots.map((s, i) => {
    if (typeof s === 'string') {
      const parts = s.split(' - ');
      const time = parts[0]?.trim() || '';
      const title = parts.slice(1).join(' - ').trim() || s;
      const cats = ['Health', 'Coding', 'Study', 'Career', 'Leisure', 'Reflection'];
      const cat = cats.find((c) => title.toLowerCase().includes(c.toLowerCase())) || 'Study';
      return { id: `slot-${i}`, time, title, category: cat, completed: false };
    }
    return { id: `slot-${i}`, ...s, completed: false };
  });
}

export default function DailyPlanPage() {
  const { addToast, addXp } = useLifeOS();
  const [plan, setPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  // Real-time "now" laser scan position (0 to 100% of daytime between 8am and 10pm)
  const [dayProgressPct, setDayProgressPct] = useState(50);

  useEffect(() => {
    const updateNowPosition = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const startMinutes = 8 * 60; // 08:00 AM
      const endMinutes = 22 * 60; // 10:00 PM
      const clamped = Math.max(0, Math.min(100, ((currentMinutes - startMinutes) / (endMinutes - startMinutes)) * 100));
      setDayProgressPct(clamped);
    };
    updateNowPosition();
    const interval = setInterval(updateNowPosition, 30000);
    return () => clearInterval(interval);
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { plan: slots } = await generateDailyPlan();
      if (slots) setPlan(parseSlots(slots));
    } catch (_) {}
    finally { setLoading(false); }
  };

  const regenerate = async () => {
    setRegenerating(true);
    try {
      const { plan: slots } = await generateDailyPlan();
      if (slots) {
        setPlan(parseSlots(slots));
        addToast('Holographic schedule re-optimized for maximum flow!', 'success');
      }
    } catch (_) {
      addToast('Using local schedule baseline.', 'info');
    } finally {
      setRegenerating(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleBlock = (id) => {
    setPlan((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          if (!b.completed) {
            addXp(50, `Completed Block: ${b.title}`);
            try {
              confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
            } catch (_) {}
          }
          return { ...b, completed: !b.completed };
        }
        return b;
      })
    );
  };

  const completed = plan.filter((b) => b.completed).length;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // RADAR_CHRONO_TIMELINE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="Time-Blocked Radar" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Dynamic execution timeline calibrated to your active goals and cognitive peak hours.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={regenerate}
          loading={regenerating}
          icon={RefreshCw}
          className="font-mono text-xs"
        >
          Re-Optimize Radar
        </Button>
      </div>

      {/* ─── Radar Execution Metric ─── */}
      <HudPanel glow="cyan" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-muted font-bold">
            Execution Velocity
          </div>
          <div className="mt-1 text-2xl font-hud font-bold text-text">
            {completed} <span className="text-muted text-sm font-tech">/ {plan.length} Blocks Complete</span>
          </div>
        </div>

        <div className="flex-1 max-w-sm">
          <div className="h-2 w-full rounded-full bg-surface border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary via-secondary to-good rounded-full transition-all duration-500 shadow-[0_0_10px_#00E5FF]"
              style={{ width: plan.length ? `${(completed / plan.length) * 100}%` : '0%' }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-mono text-muted">
            <span>TARGET: 100% EXECUTION</span>
            <span className="text-primary font-bold">{plan.length ? Math.round((completed / plan.length) * 100) : 0}%</span>
          </div>
        </div>
      </HudPanel>

      {/* ─── Vertical Radar Timeline with Laser "NOW" Scanner ─── */}
      <div className="relative">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="relative">
            {/* Real-time "NOW" Laser Scanner Line */}
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 z-20 pointer-events-none transition-all duration-1000 flex items-center"
              style={{ top: `${dayProgressPct}%` }}
            >
              <div className="w-full h-[2px] bg-gradient-to-r from-primary via-accent to-transparent shadow-[0_0_8px_#00E5FF]" />
              <span className="font-mono text-[9px] uppercase font-bold text-accent px-2 py-0.5 rounded bg-surface border border-accent/40 shadow-glow shrink-0 ml-2">
                // NOW_ACTIVE
              </span>
            </div>

            {/* Vertical timeline spine */}
            <div className="absolute left-[26px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-primary/50 via-border to-transparent hidden sm:block" />

            <div className="space-y-3.5">
              {plan.map((block, idx) => {
                const color = CATEGORY_COLORS[block.category] || '#00E5FF';
                return (
                  <HudPanel
                    key={block.id}
                    onClick={() => toggleBlock(block.id)}
                    interactive
                    glow="cyan"
                    className={`p-4 sm:p-5 flex items-center gap-4 cursor-pointer select-none transition-all ${
                      block.completed ? 'opacity-60 bg-good/5' : ''
                    }`}
                  >
                    {/* Node circle on timeline */}
                    <div
                      className={`hidden sm:flex h-11 w-11 rounded-xl items-center justify-center border-2 shrink-0 transition-all z-10 font-mono text-xs font-bold ${
                        block.completed
                          ? 'bg-good/20 border-good text-good shadow-[0_0_10px_#3DFFA2]'
                          : 'bg-surface-elevated border-border text-muted hover:border-primary'
                      }`}
                      style={{ borderColor: block.completed ? '#3DFFA2' : `${color}60` }}
                    >
                      {block.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-good" />
                      ) : (
                        <span style={{ color }}>{String(idx + 1).padStart(2, '0')}</span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {block.time && (
                          <span className="text-xs font-mono text-muted flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {block.time}
                          </span>
                        )}
                        <span
                          className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border"
                          style={{ color, backgroundColor: `${color}15`, borderColor: `${color}40` }}
                        >
                          {block.category}
                        </span>
                      </div>
                      <p className={`mt-1 text-sm font-tech font-semibold tracking-wide ${block.completed ? 'line-through text-muted' : 'text-text'}`}>
                        {block.title}
                      </p>
                    </div>

                    {block.completed && (
                      <div className="shrink-0 text-xs font-mono text-good font-bold px-2.5 py-1 rounded bg-good/10 border border-good/30">
                        +50 XP
                      </div>
                    )}
                  </HudPanel>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-[11px] font-mono text-muted">
        ⚡ Click any block to resolve and earn XP. Schedules are behavioral AI projections — adapt freely.
      </p>
    </div>
  );
}
