import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowUpRight,
  ChevronRight,
  Target,
  BrainCircuit,
  CalendarCheck2,
  Clock,
  RefreshCw,
  Plus,
  X,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import LifeOrb from '../components/hud/LifeOrb';
import StreakFlame from '../components/hud/StreakFlame';
import ScrambleText from '../components/hud/ScrambleText';
import SubScoreDrawer from '../components/dashboard/SubScoreDrawer';
import { useAuth } from '../context/AuthContext';
import { useLifeOS } from '../context/LifeOSContext';
import {
  fetchSummary,
  fetchLifeScoreHistory,
  fetchRecommendations,
  fetchGoals,
  generateDailyPlan,
} from '../api/client';

export default function DashboardPage() {
  const { user } = useAuth();
  const { streak, level, currentLevelXp, levelProgress, setIsQuickLogOpen, addToast, addXp } = useLifeOS();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [goals, setGoals] = useState([]);
  const [todayPlan, setTodayPlan] = useState([]);
  const [selectedSubScore, setSelectedSubScore] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, histRes, recRes, goalsRes, planRes] = await Promise.allSettled([
        fetchSummary(),
        fetchLifeScoreHistory(),
        fetchRecommendations(),
        fetchGoals(),
        generateDailyPlan(),
      ]);

      if (sumRes.status === 'fulfilled') setSummary(sumRes.value.summary);
      if (histRes.status === 'fulfilled') setHistory(histRes.value.history || []);
      if (recRes.status === 'fulfilled') setRecommendations(recRes.value.recommendations || []);
      if (goalsRes.status === 'fulfilled') setGoals(goalsRes.value.goals || []);
      if (planRes.status === 'fulfilled') {
        const rawPlan = planRes.value.plan || [];
        setTodayPlan(
          rawPlan.slice(0, 4).map((p, idx) => ({
            id: `plan-${idx}`,
            text: typeof p === 'string' ? p : p.title || 'Focus block',
            completed: idx === 0,
          }))
        );
      }
    } catch (err) {
      setError('Unable to synchronize live cockpit telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();

    const handleTelemetrySync = () => {
      loadDashboard();
    };

    window.addEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    return () => {
      window.removeEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    };
  }, []);

  const lifeScoreValue = summary?.lifeScore || 78;

  const dismissRecommendation = (id) => {
    setRecommendations((prev) => prev.filter((r) => r.id !== id));
    addToast('Recommendation archived.', 'info');
  };

  const togglePlanItem = (id) => {
    setTodayPlan((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.completed;
          if (next) addXp(50, 'Completed Daily Block');
          return { ...item, completed: next };
        }
        return item;
      })
    );
  };

  const subScoresMap = {
    productivity: summary?.productivityScore ?? 82,
    sleep: summary?.healthScore ?? 75,
    wellness: summary?.healthScore ?? 74,
    mental: summary?.studyScore ?? 80,
  };

  return (
    <div className="space-y-6">
      {/* ─── Top Cockpit Header & Telemetry Status ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // COCKPIT_HUD_TELEMETRY
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-1">
            <ScrambleText text={`Commander ${user?.name?.split(' ')[0] || 'Aarav'}`} speed={24} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Behavioral equilibrium is pacing <span className="text-primary font-bold">+8%</span> above baseline vector.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboard}
            icon={RefreshCw}
            className="font-mono text-xs"
          >
            Sync Telemetry
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsQuickLogOpen(true)}
            icon={Plus}
            className="font-mono text-xs shadow-glow-cyan"
          >
            Check-In Console
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-between text-xs text-danger font-mono">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={loadDashboard} className="underline font-bold">RETRY</button>
        </div>
      )}

      {/* ─── Life Orb Hero Grid ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Flagship 3D Life Orb HudPanel */}
        <HudPanel
          title="Life Equilibrium Orb"
          telemetryTag="// CORE_BIO_SPHERE"
          glow="cyan"
          className="lg:col-span-2 flex flex-col items-center justify-center relative overflow-hidden"
        >
          <div className="w-full flex flex-col items-center">
            {loading ? (
              <div className="py-24 flex flex-col items-center gap-3">
                <Skeleton variant="circular" width={180} height={180} />
                <span className="font-mono text-xs text-primary animate-pulse">MODELING 3D WIREFRAME...</span>
              </div>
            ) : (
              <LifeOrb
                score={lifeScoreValue}
                subScores={subScoresMap}
                onSelectSubScore={(id) => setSelectedSubScore(id)}
              />
            )}
          </div>
        </HudPanel>

        {/* Daily Momentum & Streak Flame HudPanel */}
        <HudPanel
          title="Daily Momentum"
          telemetryTag="// MOMENTUM_CORE"
          glow="violet"
          className="flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-muted font-bold">
                TELEMETRY_BURN
              </span>
              <StreakFlame streak={streak} />
            </div>

            <h3 className="text-lg font-bold font-hud text-text tracking-wide">
              Level {level} Pilot
            </h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Maintain daily behavior check-ins to amplify XP yield and level progression.
            </p>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-muted">Charge to Lvl {level + 1}</span>
                <span className="text-primary font-bold">{currentLevelXp} / 500 XP</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-500 rounded-full shadow-[0_0_8px_#00E5FF]"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsQuickLogOpen(true)}
              className="w-full text-xs font-mono"
            >
              <CalendarCheck2 className="h-3.5 w-3.5 text-secondary" />
              <span>Open Check-In Console</span>
            </Button>
          </div>
        </HudPanel>
      </div>

      {/* ─── Top Actionable AI Insights ─── */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-muted">
              // AI_COGNITIVE_RECOMMENDATIONS
            </h3>
          </div>
          <Link to="/ai-coach" className="text-xs font-mono text-primary hover:underline">
            Open AI Terminal →
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {recommendations.slice(0, 3).map((rec) => (
            <HudPanel
              key={rec.id}
              glow="cyan"
              className="p-5 flex flex-col justify-between relative group"
            >
              <button
                onClick={() => dismissRecommendation(rec.id)}
                className="absolute top-3 right-3 p-1 text-muted hover:text-text rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                title="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              <div>
                <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-bold">
                  {rec.category || 'Focus'}
                </span>
                <h4 className="text-sm font-bold font-hud text-text mt-2.5 leading-snug">
                  {rec.title}
                </h4>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  {rec.message}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono">
                {rec.linkedGoal && (
                  <span className="text-[10px] text-secondary truncate max-w-[150px]">
                    🎯 {rec.linkedGoal}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/daily-plan')}
                  className="ml-auto text-xs px-2 h-7 font-mono"
                >
                  Execute <ChevronRight className="h-3 w-3" />
                </Button>
              </div>
            </HudPanel>
          ))}
        </div>
      </div>

      {/* ─── 2-Column Section: 7-Day Trajectory + Today's Radar Plan ─── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* 7-Day Life Score Trajectory */}
        <HudPanel
          title="7-Day Vector Trajectory"
          telemetryTag="// ROLLING_WEEK"
          glow="cyan"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-muted font-tech">Behavioral equilibrium over last rolling 7 cycles</p>
            <Link to="/analytics" className="text-xs font-mono text-primary hover:underline flex items-center gap-1">
              Full Telemetry <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="h-52 w-full">
            {history.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs font-mono text-muted">
                Log consecutive cycles to render trajectory curve
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} tickLine={false} fontFamily="monospace" />
                  <YAxis domain={[50, 100]} stroke="var(--muted)" fontSize={10} tickLine={false} fontFamily="monospace" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(10, 20, 40, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(0, 229, 255, 0.3)',
                      color: '#E6F1FF',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#00E5FF"
                    strokeWidth={3}
                    dot={{ fill: '#00E5FF', r: 4 }}
                    activeDot={{ r: 6, fill: '#FF3DCB', stroke: '#00E5FF', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </HudPanel>

        {/* Today's Schedule Radar Preview */}
        <HudPanel
          title="Time-Blocked Radar"
          telemetryTag="// SCHEDULE_MATRIX"
          glow="violet"
          className="flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-muted font-tech">Check off time blocks to claim XP awards</p>
              <Link to="/daily-plan" className="text-xs font-mono text-primary hover:underline flex items-center gap-1">
                Radar View <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {todayPlan.map((block) => (
                <div
                  key={block.id}
                  onClick={() => togglePlanItem(block.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer select-none transition-all ${
                    block.completed
                      ? 'bg-good/10 border-good/30 text-muted line-through'
                      : 'bg-surface border-border text-text hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                        block.completed
                          ? 'bg-good border-good text-black font-bold'
                          : 'border-border'
                      }`}
                    >
                      {block.completed && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                    <span className="text-xs font-medium font-tech tracking-wide">{block.text}</span>
                  </div>
                  <span className="text-[10px] font-mono text-muted">
                    {block.completed ? 'RESOLVED' : 'PENDING'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex justify-between items-center text-xs font-mono text-muted">
            <span>{todayPlan.filter((p) => p.completed).length} / {todayPlan.length} BLOCKS COMPLETE</span>
            <Button variant="ghost" size="sm" onClick={() => navigate('/daily-plan')} className="text-xs h-8 font-mono">
              Open Schedule
            </Button>
          </div>
        </HudPanel>
      </div>

      {/* SubScore Drawer drill-down */}
      <SubScoreDrawer
        isOpen={Boolean(selectedSubScore)}
        onClose={() => setSelectedSubScore(null)}
        scoreKey={selectedSubScore}
        scoreValue={subScoresMap[selectedSubScore] || 75}
      />
    </div>
  );
}
