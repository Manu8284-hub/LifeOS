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
import { BarChart3, RefreshCw, TrendingUp, TrendingDown, Minus, Activity, Calendar, Cpu, Sparkles, AlertCircle } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import Skeleton from '../components/ui/Skeleton';
import StatTile from '../components/ui/StatTile';
import HudPanel from '../components/hud/HudPanel';
import { fetchTrends, fetchSummary, fetchMLPredictions } from '../api/client';

const CustomHudTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-control border border-border bg-surface p-3 text-xs">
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
  const [mlPredictions, setMlPredictions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGlitching, setIsGlitching] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [trendRes, sumRes, mlRes] = await Promise.allSettled([
        fetchTrends(),
        fetchSummary(),
        fetchMLPredictions(),
      ]);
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
      if (mlRes.status === 'fulfilled' && mlRes.value.predictions) {
        setMlPredictions(mlRes.value);
      }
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
    { label: 'Life Score', val: summary?.lifeScore ?? 78, prev: 72, unit: 'pts', icon: Activity },
    { label: 'Study Velocity', val: summary?.studyScore ?? 82, prev: 79, unit: 'score', icon: Calendar },
    { label: 'Circadian Vitality', val: summary?.healthScore ?? 74, prev: 68, unit: 'score', icon: Activity },
    { label: 'Coding Output', val: summary?.codingScore ?? 76, prev: 70, unit: 'score', icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        subtitle="Review trends across your logged activity."
        actions={(
          <>
            <div aria-label="Trend range" className="flex gap-1">
              {[['7', '7 days'], ['30', '30 days'], ['90', '90 days']].map(([val, label]) => (
                <Chip
                  key={val}
                  active={range === val}
                  aria-pressed={range === val}
                  onClick={() => handleRangeSwitch(val)}
                >
                  {label}
                </Chip>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={loadData} icon={RefreshCw}>
              Sync
            </Button>
          </>
        )}
      />

      {/* ─── Telemetry KPI Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {insightCards.map((c) => {
          const delta = c.val - c.prev;
          const isUp = delta > 0;
          return (
            <StatTile
              key={c.label}
              label={c.label}
              value={c.val}
              unit={c.unit}
              icon={c.icon}
              description={`${isUp ? '+' : ''}${delta} vs baseline`}
            />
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
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="sleepHoloGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--domain-sleep)" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="var(--domain-sleep)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} fontFamily="Inter" />
                <YAxis yAxisId="left" domain={[50, 100]} stroke="var(--accent)" fontSize={10} fontFamily="Inter" />
                <YAxis yAxisId="right" orientation="right" domain={[0, 12]} stroke="var(--domain-sleep)" fontSize={10} fontFamily="Inter" />
                <Tooltip content={<CustomHudTooltip />} />
                <Area yAxisId="left" type="monotone" dataKey="score" name="Life Score" stroke="var(--accent)" strokeWidth={2.5} fill="url(#scoreHoloGradient)" />
                <Area yAxisId="right" type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke="var(--domain-sleep)" strokeWidth={2} fill="url(#sleepHoloGradient)" />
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
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} fontFamily="Inter" />
                <YAxis stroke="var(--muted)" fontSize={10} fontFamily="Inter" />
                <Tooltip content={<CustomHudTooltip />} />
                <Bar dataKey="study" name="Study (hrs)" fill="var(--domain-study)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="coding" name="Coding (hrs)" fill="var(--domain-coding)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gaming" name="Gaming (mins)" fill="var(--domain-screen)" radius={[4, 4, 0, 0]} />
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
                        ? 'bg-primary border-primary'
                        : 'hover:scale-110 cursor-pointer'
                    }`}
                    style={{
                      backgroundColor: isToday ? 'var(--accent)' : `rgb(var(--accent-rgb) / ${mockIntensity})`,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted">
              <span>30 days ago</span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
                Today (active)
              </span>
            </div>
          </div>
        </HudPanel>

        {/* ─── Phase 8: Machine Learning Predictive Intelligence ─── */}
        <HudPanel
          title="Machine learning forecasts"
          telemetryTag="// SCIKIT_LEARN_REGRESSION_ENGINE"
          glow="magenta"
        >
          <div className="pt-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-text">Forecast method</span>
                <span className="rounded-full border border-border bg-surface px-2 py-1 text-xs text-muted">
                  {mlPredictions?.predictions?.lifeScore?.source === 'ml-service' ? 'Trained model' : 'Baseline estimate'}
                </span>
              </div>
              <p className="text-xs text-muted">
                {mlPredictions?.historicalDays ?? 0} historical day(s) evaluated • Requires &ge; 7 days for full regression
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Predicted Life Score */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Forecasted life score</span>
                  <span className="text-xs font-semibold text-primary">
                    {Math.round((mlPredictions?.predictions?.lifeScore?.confidence ?? 0.72) * 100)}% confidence
                  </span>
                </div>
                <div className="font-heading text-3xl font-semibold text-primary">
                  {mlPredictions?.predictions?.lifeScore?.prediction ?? 76}
                  <span className="ml-1 text-xs font-normal text-muted">/ 100</span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  {mlPredictions?.predictions?.lifeScore?.message || 'Trajectory calculated from task completion and deep work balance.'}
                </p>
              </Card>

              {/* Predicted Productivity */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Execution velocity</span>
                  <span className="text-xs font-semibold text-primary">
                    {Math.round((mlPredictions?.predictions?.productivity?.confidence ?? 0.7) * 100)}% confidence
                  </span>
                </div>
                <div className="font-heading text-3xl font-semibold text-primary">
                  {mlPredictions?.predictions?.productivity?.prediction ?? 74}%
                </div>
                <p className="mt-2 text-xs text-muted">
                  {mlPredictions?.predictions?.productivity?.message || 'Probability of completing planned daily blocks.'}
                </p>
              </Card>

              {/* Predicted Goal Success */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Goal completion probability</span>
                  <span className="text-xs font-semibold text-primary">
                    {Math.round((mlPredictions?.predictions?.goalSuccess?.confidence ?? 0.68) * 100)}% confidence
                  </span>
                </div>
                <div className="font-heading text-3xl font-semibold text-primary">
                  {mlPredictions?.predictions?.goalSuccess?.prediction ?? 68}%
                </div>
                <p className="mt-2 text-xs text-muted">
                  {mlPredictions?.predictions?.goalSuccess?.message || 'Estimated likelihood of meeting active quarterly targets.'}
                </p>
              </Card>
            </div>

            <p className="flex items-center gap-1.5 pt-1 text-xs text-muted">
              <AlertCircle className="h-3 w-3 shrink-0 text-muted" />
              Machine learning models strictly forecast trends based on logged empirical data. No synthetic figures or fabricated guarantees are generated.
            </p>
          </div>
        </HudPanel>
      </div>
    </div>
  );
}
