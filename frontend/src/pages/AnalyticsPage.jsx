import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BarChart3, RefreshCw, TrendingUp, TrendingDown, Minus, Activity, Calendar } from 'lucide-react';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import ScrambleText from '../components/hud/ScrambleText';
import { fetchTrends, fetchSummary } from '../api/client';

const CustomHudTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel bg-surface-elevated/95 border border-primary/40 rounded-xl p-3 shadow-[0_0_15px_rgba(0,229,255,0.3)] text-xs font-mono">
        <p className="text-primary font-bold mb-2 pb-1 border-b border-border/60">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-4 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-text capitalize">{p.name}:</span>
            </div>
            <span className="font-bold" style={{ color: p.color }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [range, setRange] = useState('7');
  const [trends, setTrends] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGlitching, setIsGlitching] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [trendRes, sumRes] = await Promise.allSettled([fetchTrends(), fetchSummary()]);
      if (trendRes.status === 'fulfilled') {
        const raw = trendRes.value.trends || [];
        setTrends(raw.map((t) => ({
          date: t.date,
          score: t.lifeScore,
          study: Number((t.studyHours || 0).toFixed(1)),
          coding: Number((t.codingHours || 0).toFixed(1)),
          sleep: Number((t.sleepHours || 0).toFixed(1)),
          workout: t.workoutMinutes || 0,
          gaming: t.gamingMinutes || 0,
          social: t.socialMediaMinutes || 0,
          spending: t.totalSpending || 0,
        })));
      }
      if (sumRes.status === 'fulfilled') setSummary(sumRes.value.summary);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => {
    loadData();

    const handleTelemetrySync = () => {
      loadData();
    };

    window.addEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    return () => {
      window.removeEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    };
  }, []);

  const handleRangeSwitch = (val) => {
    setIsGlitching(true);
    setRange(val);
    setTimeout(() => setIsGlitching(false), 240);
  };

  const displayedTrends = range === '7' ? trends.slice(-7) : range === '30' ? trends.slice(-30) : trends;

  const insightCards = [
    { label: 'Life Score', val: summary?.lifeScore ?? 78, prev: 72, unit: 'pts', color: '#00E5FF' },
    { label: 'Study Velocity', val: summary?.studyScore ?? 82, prev: 79, unit: 'score', color: '#8B5CFF' },
    { label: 'Circadian Vitality', val: summary?.healthScore ?? 74, prev: 68, unit: 'score', color: '#3DFFA2' },
    { label: 'Coding Output', val: summary?.codingScore ?? 76, prev: 70, unit: 'score', color: '#FF3DCB' },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Top Telemetry Bar ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // TELEMETRY_RADAR_LOGS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="Mission Telemetry" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            High-dimensional multi-vector telemetry across rolling time horizons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Glitch-enabled Range Switcher */}
          <div className="flex p-1 rounded-xl glass-panel border border-border text-xs font-mono">
            {[['7', '7D'], ['30', '30D'], ['90', '90D']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => handleRangeSwitch(val)}
                className={`px-3 py-1 rounded-lg uppercase tracking-wider font-bold transition-all ${
                  range === val
                    ? 'bg-primary text-black shadow-[0_0_10px_#00E5FF]'
                    : 'text-muted hover:text-text'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={loadData} icon={RefreshCw} className="font-mono text-xs">
            Sync
          </Button>
        </div>
      </div>

      {/* ─── Telemetry KPI Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {insightCards.map((c) => {
          const delta = c.val - c.prev;
          const isUp = delta > 0;
          return (
            <HudPanel key={c.label} glow="cyan" className="p-4 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted font-bold">
                {c.label}
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold font-hud" style={{ color: c.color }}>
                  {c.val}
                </span>
                <span className="text-[10px] font-mono text-muted uppercase">{c.unit}</span>
              </div>
              <div className={`mt-2 flex items-center gap-1 text-[11px] font-mono font-bold ${isUp ? 'text-good' : 'text-danger'}`}>
                {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                <span>{isUp ? '+' : ''}{delta} vs baseline</span>
              </div>
            </HudPanel>
          );
        })}
      </div>

      {/* ─── Main Neon Telemetry Charts with Glitch Effect ─── */}
      <div className={`space-y-6 transition-opacity duration-200 ${isGlitching ? 'opacity-30 blur-[1px]' : 'opacity-100'}`}>
        {/* Chart 1: Life Score & Sleep Trajectory */}
        <HudPanel
          title="Life Score Equilibrium & Sleep Vitality"
          telemetryTag="// DUAL_VECTOR_OVERLAY"
          glow="cyan"
        >
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayedTrends}>
                <defs>
                  <linearGradient id="scoreHoloGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="sleepHoloGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CFF" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120, 200, 255, 0.08)" />
                <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} fontFamily="monospace" />
                <YAxis yAxisId="left" domain={[50, 100]} stroke="#00E5FF" fontSize={10} fontFamily="monospace" />
                <YAxis yAxisId="right" orientation="right" domain={[0, 12]} stroke="#8B5CFF" fontSize={10} fontFamily="monospace" />
                <Tooltip content={<CustomHudTooltip />} />
                <Area yAxisId="left" type="monotone" dataKey="score" name="Life Score" stroke="#00E5FF" strokeWidth={2.5} fill="url(#scoreHoloGradient)" />
                <Area yAxisId="right" type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke="#8B5CFF" strokeWidth={2} fill="url(#sleepHoloGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </HudPanel>

        {/* Chart 2: Deep Work vs Distraction Bar Chart */}
        <HudPanel
          title="Deep Engineering & Study vs Screen Drain"
          telemetryTag="// ATTENTION_ALLOCATION"
          glow="violet"
        >
          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayedTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120, 200, 255, 0.08)" />
                <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="var(--muted)" fontSize={10} fontFamily="monospace" />
                <Tooltip content={<CustomHudTooltip />} />
                <Bar dataKey="study" name="Study (hrs)" fill="#00E5FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="coding" name="Coding (hrs)" fill="#8B5CFF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gaming" name="Gaming (mins)" fill="#FF3DCB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </HudPanel>

        {/* ─── 30-Day Activity Heatmap Grid ─── */}
        <HudPanel
          title="30-Day Activity Heatmap Grid"
          telemetryTag="// TELEMETRY_MATRIX_GRID"
          glow="cyan"
        >
          <div className="pt-2">
            <p className="text-xs text-muted mb-4 font-tech">Daily consistency matrix. Brighter cyan blocks represent peak life equilibrium.</p>
            <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-30 gap-1.5">
              {Array.from({ length: 30 }).map((_, i) => {
                const isToday = i === 29;
                const mockIntensity = isToday ? 0.95 : 0.3 + ((i * 17) % 7) * 0.1;

                return (
                  <div
                    key={i}
                    title={`Day ${i + 1} • Consistency: ${Math.round(mockIntensity * 100)}%`}
                    className={`h-6 rounded-md border border-white/5 transition-all ${
                      isToday
                        ? 'bg-primary border-primary animate-pulse shadow-[0_0_10px_#00E5FF]'
                        : 'hover:scale-110 cursor-pointer'
                    }`}
                    style={{
                      backgroundColor: isToday ? '#00E5FF' : `rgba(0, 229, 255, ${mockIntensity})`,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted">
              <span>30 DAYS AGO</span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
                TODAY (ACTIVE)
              </span>
            </div>
          </div>
        </HudPanel>
      </div>
    </div>
  );
}
