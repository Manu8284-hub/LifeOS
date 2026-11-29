import React, { useState, useEffect, useCallback } from 'react';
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
  Activity as ActivityIcon,
  Zap,
  GraduationCap,
  Code2,
  Moon,
  Wallet,
  Smartphone,
  Heart,
  TrendingUp,
  TrendingDown,
  Info,
  Sliders,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import SectionLabel from '../components/ui/SectionLabel';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import LifeOrb from '../components/hud/LifeOrb';
import StreakFlame from '../components/hud/StreakFlame';
import SubScoreDrawer from '../components/dashboard/SubScoreDrawer';
import { useAuth } from '../context/AuthContext';
import { useLifeOS } from '../context/LifeOSContext';
import { useSound } from '../context/SoundContext';
import {
  fetchDashboardData,
  fetchGoals,
  generateDailyPlan,
  getLocalLogs,
  getPastDateStr,
} from '../api/client';

export default function DashboardPage() {
  const { user } = useAuth();
  const { streak, level, currentLevelXp, levelProgress, setIsQuickLogOpen, addToast, addXp } = useLifeOS();
  const { play } = useSound();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [goals, setGoals] = useState([]);
  const [todayPlan, setTodayPlan] = useState([]);
  const [selectedSubScore, setSelectedSubScore] = useState(null);
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, goalsRes, planRes] = await Promise.allSettled([
        fetchDashboardData(),
        fetchGoals(),
        generateDailyPlan(),
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value?.dashboard) {
        setDashboard(dashRes.value.dashboard);
      }
      if (goalsRes.status === 'fulfilled') {
        setGoals(goalsRes.value.goals || []);
      }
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
  }, []);

  useEffect(() => {
    loadDashboard();

    const handleTelemetrySync = () => {
      loadDashboard();
    };

    window.addEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    return () => {
      window.removeEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    };
  }, [loadDashboard]);

  const lifeScoreData = dashboard?.lifeScore;
  const currentLifeScore = lifeScoreData?.score ?? 0;
  const weeklyAvg = lifeScoreData?.weeklyAverage ?? 0;
  const deltaVsYesterday = lifeScoreData?.deltaVsYesterday ?? 0;
  const todaySummary = dashboard?.todaySummary || {};
  const recentActivities = dashboard?.recentActivities || [];
  const weeklyProductivity = dashboard?.weeklyProductivity || [];
  const dailyInsight = dashboard?.insight;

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

  const subScoresMap = lifeScoreData?.categoryScores || {
    study: 0,
    coding: 0,
    sleep: 0,
    fitness: 0,
    expenses: 0,
    screenTime: 0,
    habits: 0,
  };

  const weights = lifeScoreData?.weights || {
    study: 0.20,
    coding: 0.20,
    sleep: 0.15,
    fitness: 0.15,
    expenses: 0.10,
    screenTime: 0.10,
    habits: 0.10,
  };
  const dashboardDate = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle={`Life Score ${currentLifeScore}/100 · Weekly average ${weeklyAvg} · ${deltaVsYesterday >= 0 ? '+' : ''}${deltaVsYesterday} vs yesterday`}
        actions={(
          <>
            <Chip>{dashboardDate}</Chip>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFormulaModal(true)}
            icon={Info}
          >
            Score details
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboard}
            icon={RefreshCw}
          >
            Sync
          </Button>
          </>
        )}
      />

      {error && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-between text-xs text-danger font-mono">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={loadDashboard} className="underline font-bold">RETRY</button>
        </div>
      )}

      {/* ─── AI Daily Insight Banner ─── */}
      {dailyInsight && (
        <Card className="flex items-start gap-3">
          <BrainCircuit className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="space-y-1">
            <SectionLabel>Daily insight</SectionLabel>
            <p className="text-sm leading-relaxed text-text">{dailyInsight}</p>
          </div>
        </Card>
      )}

      {/* ─── Life Orb Hero Grid ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* 3D Life Orb HudPanel */}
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
                <span className="font-mono text-xs text-primary animate-pulse">COMPUTING WEIGHTED BIO-MATRIX...</span>
              </div>
            ) : (
              <LifeOrb
                score={currentLifeScore}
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
              <span className="text-xs font-medium text-muted">Daily streak</span>
              <StreakFlame streak={streak} />
            </div>

            <h3 className="font-heading text-lg font-semibold text-text">
              Level {level} Pilot
            </h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Maintain daily behavior check-ins across all 6 tracking domains to amplify XP yield and level progression.
            </p>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted">Charge to Lvl {level + 1}</span>
                <span className="text-primary font-bold">{currentLevelXp} / 500 XP</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                className="h-full rounded-full bg-primary transition-all duration-500"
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

      {/* ─── Domain Vector Control Cards (6 Modules) ─── */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <ActivityIcon className="h-4 w-4 text-primary" />
            <SectionLabel>Daily tracking</SectionLabel>
          </div>
          <span className="text-xs text-muted">Today&apos;s activity</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Study */}
          <Card
            as={Link}
            to="/study"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <GraduationCap className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                <ArrowUpRight className="h-3 w-3 opacity-0 text-primary transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Study</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                {todaySummary.studyHours ?? 0}h
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.studyHours || 0) / (user?.dailyStudyTarget || 3)) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Target: {user?.dailyStudyTarget || 3}h
              </span>
            </div>
          </Card>

          {/* Coding */}
          <Card
            as={Link}
            to="/coding"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <Code2 className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                <ArrowUpRight className="h-3 w-3 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Coding</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                {todaySummary.codingHours ?? 0}h
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.codingHours || 0) / (user?.codingTarget || 2.5)) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Target: {user?.codingTarget || 2.5}h
              </span>
            </div>
          </Card>

          {/* Sleep */}
          <Card
            as={Link}
            to="/sleep"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <Moon className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                <ArrowUpRight className="h-3 w-3 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Sleep</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                {todaySummary.sleepHours ?? 7.5}h
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.sleepHours || 7.5) / (user?.sleepTarget || 8)) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Target: {user?.sleepTarget || 8}h
              </span>
            </div>
          </Card>

          {/* Expenses */}
          <Card
            as={Link}
            to="/expenses"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <Wallet className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                <ArrowUpRight className="h-3 w-3 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Expenses</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                ₹{todaySummary.totalSpending ?? 0}
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.totalSpending || 0) / 1000) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Daily outflow
              </span>
            </div>
          </Card>

          {/* Screen Time */}
          <Card
            as={Link}
            to="/screen-time"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <Smartphone className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                <ArrowUpRight className="h-3 w-3 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Screen time</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                {todaySummary.entertainmentMinutes ?? 0}m
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.entertainmentMinutes || 0) / 120) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Leisure use
              </span>
            </div>
          </Card>

          {/* Fitness */}
          <Card
            as={Link}
            to="/fitness"
            onMouseEnter={() => play?.('tick')}
            className="group flex min-h-36 flex-col justify-between p-4 text-text transition-colors hover:bg-surface-hover"
          >
            <div>
              <div className="flex items-center justify-between text-muted mb-2">
                <Heart className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                <ArrowUpRight className="h-3 w-3 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span className="block text-xs text-muted">Fitness</span>
              <span className="mt-0.5 block font-heading text-lg font-semibold tabular-nums text-text">
                {todaySummary.workoutMinutes ?? 0}m
              </span>
            </div>
            <div className="mt-2.5">
              <div className="mb-1 h-1 w-full overflow-hidden rounded-full border border-border bg-surface-hover">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((todaySummary.workoutMinutes || 0) / (user?.workoutTarget || 45)) * 100)}%`,
                  }}
                />
              </div>
              <span className="block truncate text-xs text-muted">
                Target: {user?.workoutTarget || 45}m
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* ─── 2-Column Section: 7-Day Productivity Graph & Live Activity Stream ─── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Productivity Graph */}
        <HudPanel
          title="7-Day Productivity & Life Score Matrix"
          telemetryTag="// ROLLING_WEEK"
          glow="cyan"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-muted font-tech">Daily correlation between study, coding, and composite score</p>
            <Link to="/analytics" className="text-xs font-mono text-primary hover:underline flex items-center gap-1">
              Deep Analytics <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="h-56 w-full">
            {weeklyProductivity.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs font-mono text-muted">
                Log consecutive cycles to render trajectory curve
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyProductivity}>
                  <XAxis dataKey="date" stroke="var(--muted)" fontSize={10} tickLine={false} fontFamily="monospace" />
                  <YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={10} tickLine={false} fontFamily="monospace" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      color: 'var(--text)',
                      fontSize: '11px',
                      fontFamily: 'Inter',
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  <Line
                    name="Life Score"
                    type="monotone"
                    dataKey="score"
                    stroke="var(--accent)"
                    strokeWidth={3}
                    dot={{ fill: 'var(--accent)', r: 4 }}
                  />
                  <Line
                    name="Study (hrs)"
                    type="monotone"
                    dataKey="study"
                    stroke="var(--domain-study)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--domain-study)', r: 3 }}
                  />
                  <Line
                    name="Coding (hrs)"
                    type="monotone"
                    dataKey="coding"
                    stroke="var(--domain-coding)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--domain-coding)', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </HudPanel>

        {/* Live Activity Stream */}
        <HudPanel
          title="Recent Activity Stream"
          telemetryTag="// LIVE_EVENT_FEED"
          glow="violet"
          className="flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-muted font-tech">Real-time telemetric logs across domains</p>
              <span className="text-[10px] font-mono text-primary font-bold animate-pulse">● LIVE_FEED</span>
            </div>

            {recentActivities.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No recent activity logged yet. Check in to log your first event!
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentActivities.slice(0, 5).map((act) => (
                  <div
                    key={act.id || act._id}
                    className="p-3 rounded-xl border border-border/70 bg-surface/50 flex items-center justify-between text-xs font-mono hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-surface border border-border text-primary">
                        {act.type === 'study' ? <GraduationCap className="h-4 w-4" /> :
                         act.type === 'coding' ? <Code2 className="h-4 w-4 text-secondary" /> :
                         act.type === 'sleep' ? <Moon className="h-4 w-4 text-primary" /> :
                         act.type === 'expense' ? <Wallet className="h-4 w-4 text-good" /> :
                         act.type === 'screen_time' ? <Smartphone className="h-4 w-4 text-accent" /> :
                         <Heart className="h-4 w-4 text-warm" />}
                      </div>
                      <div>
                        <span className="font-bold text-text block">{act.title}</span>
                        <p className="text-[11px] text-muted truncate max-w-[220px]">
                          {act.details || act.date}
                        </p>
                      </div>
                    </div>
                    {act.xpAwarded > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary font-bold text-[10px]">
                        +{act.xpAwarded} XP
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-border flex justify-between items-center text-xs font-mono text-muted">
            <span>{recentActivities.length} EVENTS RECORDED TODAY</span>
            <Button variant="ghost" size="sm" onClick={() => setIsQuickLogOpen(true)} className="text-xs h-8 font-mono">
              + Log New Event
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

      {/* Transparent Algorithm Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg space-y-4 rounded-card border border-border bg-surface p-6">
            <div className="flex items-center justify-between border-b border-border/80 pb-3">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold uppercase text-text">// LIFE_SCORE_TRANSPARENCY</h3>
              </div>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-surface transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              The LifeOS AI score measures behavioral consistency against your personal goals—never simply awarding volume. Category contributions are weighted per your profile settings:
            </p>

            <div className="space-y-2 text-xs">
              {Object.entries(weights).map(([cat, weight]) => {
                const subScore = subScoresMap[cat] ?? 80;
                const weightPercent = Math.round(weight * 100);
                const pointsContributed = Math.round(subScore * weight);

                return (
                  <div key={cat} className="p-2.5 rounded-xl border border-border/60 bg-surface/60 flex items-center justify-between">
                    <div>
                      <span className="text-text font-bold uppercase">{cat}</span>
                      <span className="text-muted text-[10px] ml-2">({weightPercent}% weight)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-primary font-bold">{subScore}/100</span>
                      <span className="text-muted text-[10px] ml-1.5">→ +{pointsContributed} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-xs flex justify-between items-center text-primary font-bold">
              <span>COMPOSITE LIFE SCORE</span>
              <span className="text-base">{currentLifeScore} / 100</span>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="primary" size="sm" onClick={() => setShowFormulaModal(false)} className="text-xs">
                Close Transparency HUD
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
