import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  BrainCircuit,
  CalendarCheck2,
  ChevronRight,
  Clock3,
  Flame,
  Gauge,
  Goal,
  HeartPulse,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  Zap,
} from 'lucide-react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import { askCoach, createGoal, createLog, fetchAchievements, fetchDailyInsight, fetchFutureSimulation, fetchGoals, fetchLifeScoreHistory, fetchLogs, fetchRecommendations, fetchSummary, fetchTrends } from './services/api';
import { dailyLogsToCsv, downloadCsv, getExportableLogs } from './utils/csv';

const scorePalette = ['#22c55e', '#38bdf8', '#f59e0b', '#f97316', '#a78bfa'];

function ScoreCard({ label, value, change, tone = 'cyan' }) {
  const toneClasses = {
    cyan: 'from-cyan-500/20 to-cyan-400/5 text-cyan-200',
    violet: 'from-violet-500/20 to-violet-400/5 text-violet-200',
    rose: 'from-rose-500/20 to-rose-400/5 text-rose-200',
    emerald: 'from-emerald-500/20 to-emerald-400/5 text-emerald-200',
    amber: 'from-amber-500/20 to-amber-400/5 text-amber-200',
  };

  return (
    <div className={`rounded-2xl border border-slate-700/70 bg-gradient-to-br ${toneClasses[tone]} p-4`}>
      <div className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</div>
      <div className="mt-4 flex items-end justify-between">
        <div className="text-3xl font-semibold text-white">{value}</div>
        <div className="flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200">
          <ArrowUpRight className="h-3.5 w-3.5" />
          {change}
        </div>
      </div>
    </div>
  );
}

function ProgressRing({ value, label, color = '#22c55e' }) {
  const circumference = 2 * Math.PI * 38;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-24 w-24">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold text-white">{value}%</div>
      </div>
      <div className="text-sm text-slate-300">{label}</div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="rounded-xl bg-slate-800 p-2 text-cyan-300">
        <Icon className="h-4 w-4" />
      </div>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
    </div>
  );
}

function LoginPage() {
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = React.useState('login');
  const [form, setForm] = React.useState({
    name: '',
    email: 'demo@lifeos.ai',
    password: 'demo123',
  });
  const [error, setError] = React.useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to complete authentication.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-glow lg:grid-cols-2">
        <div className="grid-pattern hidden p-10 lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500 text-xl font-bold">L</div>
                <div className="text-xl font-semibold text-white">LifeOS AI</div>
              </div>
              <h1 className="mt-16 text-5xl font-semibold leading-tight text-white">Build a life you can predict, then improve.</h1>
              <p className="mt-5 max-w-md text-lg leading-8 text-slate-300">Turn your daily behavior into clear scores, better decisions, and a realistic view of Future You.</p>
            </div>
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-cyan-100">
              Demo access is ready with <strong>demo@lifeos.ai</strong> and <strong>demo123</strong>.
            </div>
          </div>
        </div>
        <div className="p-6 sm:p-10">
          <div className="mb-8 flex gap-2 rounded-xl bg-slate-950/70 p-1">
            {['login', 'register'].map((option) => (
              <button key={option} onClick={() => setMode(option)} className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium capitalize ${mode === option ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}>
                {option}
              </button>
            ))}
          </div>
          <h2 className="text-3xl font-semibold text-white">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mt-2 text-slate-400">{mode === 'login' ? 'Continue building your better routine.' : 'Start with a small, measurable commitment.'}</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === 'register' && (
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required placeholder="Your name" className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500" />
            )}
            <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" placeholder="Email" className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500" />
            <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required type="password" placeholder="Password" className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500" />
            {error && <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
            <button disabled={loading} className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 disabled:cursor-wait disabled:opacity-60">
              {loading ? 'Working...' : mode === 'login' ? 'Enter LifeOS' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ProtectedApp() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/daily-log" element={<DailyLogPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/future-you" element={<FutureYouPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/ai-coach" element={<AICoachPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Layout>
  );
}

function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = React.useState(null);
  const [recommendation, setRecommendation] = React.useState('');
  const [lifeScoreHistory, setLifeScoreHistory] = React.useState([]);
  const [lifeScoreLoading, setLifeScoreLoading] = React.useState(true);
  const [lifeScoreError, setLifeScoreError] = React.useState('');
  const [dailyInsight, setDailyInsight] = React.useState('');
  const [dailyInsightError, setDailyInsightError] = React.useState('');

  React.useEffect(() => {
    fetchSummary().then(({ data }) => setSummary(data.summary)).catch(() => setSummary(null));
    fetchRecommendations()
      .then(({ data }) => setRecommendation(data.recommendations?.[0]?.message || 'Log a few days to receive a personal recommendation.'))
      .catch(() => setRecommendation('Log a few days to receive a personal recommendation.'));
    fetchLifeScoreHistory()
      .then(({ data }) => setLifeScoreHistory(data.history || []))
      .catch(() => setLifeScoreError('Unable to load your Life Score trend right now.'))
      .finally(() => setLifeScoreLoading(false));
    fetchDailyInsight()
      .then(({ data }) => setDailyInsight(data.insight || ''))
      .catch(() => setDailyInsightError('Unable to load your daily insight right now.'));
  }, []);

  const fallbackSummary = {
    life: 78,
    study: 82,
    coding: 76,
    health: 74,
    productivity: 80,
    finance: 69,
    digital: 71,
  };

  return (
    <div className="space-y-6">
      <div className="card-surface grid-pattern overflow-hidden p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Good morning, {user?.name || 'there'}</p>
            <h1 className="mt-2 text-4xl font-semibold text-white">Let&apos;s build a better version of you today.</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/daily-log" className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950">Log today</Link>
            <Link to="/goals" className="rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-100">Add goal</Link>
            <Link to="/analytics" className="rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-100">View analytics</Link>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="card-surface p-5">
          <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Life Score</div>
          <div className="mt-5 flex items-end gap-3">
            <div className="text-5xl font-semibold text-white">{summary?.lifeScore ?? fallbackSummary.life}</div>
            <div className="pb-2 text-sm text-emerald-300">↑ 8% from last week</div>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${summary?.lifeScore ?? fallbackSummary.life}%` }} />
          </div>
        </div>
        <ScoreCard label="Study" value={`${summary?.studyScore ?? fallbackSummary.study}/100`} change="Personal" tone="cyan" />
        <ScoreCard label="Coding" value={`${summary?.codingScore ?? fallbackSummary.coding}/100`} change="Personal" tone="violet" />
        <ScoreCard label="Health" value={`${summary?.healthScore ?? fallbackSummary.health}/100`} change="Personal" tone="emerald" />
        <div className="card-surface p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
            <Flame className="h-4 w-4 text-orange-500" />
            Logging streak
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <div className="text-3xl font-semibold text-white">{summary?.currentStreak ?? 0} days</div>
              <div className="mt-1 text-xs text-slate-400">Current</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-semibold text-white">{summary?.longestStreak ?? 0}</div>
              <div className="text-xs text-slate-400">Best</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-surface p-5">
        <SectionTitle icon={Target} title="7-day Life Score trend" />
        {lifeScoreLoading && <p className="text-sm text-slate-400">Loading your recent scores...</p>}
        {!lifeScoreLoading && lifeScoreError && <p className="text-sm text-rose-200">{lifeScoreError}</p>}
        {!lifeScoreLoading && !lifeScoreError && lifeScoreHistory.length === 0 && (
          <p className="text-sm text-slate-400">Log your daily progress to see your Life Score trend.</p>
        )}
        {!lifeScoreLoading && !lifeScoreError && lifeScoreHistory.length > 0 && (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lifeScoreHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="score" name="Life Score" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card-surface p-5">
        <SectionTitle icon={Sparkles} title="Daily insight" />
        <p className="text-base leading-7 text-slate-200">
          {dailyInsightError || dailyInsight || 'Loading your personalized insight...'}
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="card-surface p-5">
          <SectionTitle icon={Gauge} title="Today&apos;s progress" />
          <div className="grid gap-4 md:grid-cols-3">
            <ProgressRing value={summary?.healthScore ?? 0} label="Health" color="#22c55e" />
            <ProgressRing value={summary?.studyScore ?? 0} label="Study" color="#38bdf8" />
            <ProgressRing value={summary?.productivityScore ?? 0} label="Focus" color="#a78bfa" />
          </div>
        </div>

        <div className="card-surface p-5">
          <SectionTitle icon={Flame} title="Habit streaks" />
          <div className="space-y-4">
            {[
              ['Study score', `${summary?.studyScore ?? 0}/100`, '📚'],
              ['Coding score', `${summary?.codingScore ?? 0}/100`, '💻'],
              ['Health score', `${summary?.healthScore ?? 0}/100`, '🏋️'],
              ['Goal score', `${summary?.productivityScore ?? 0}/100`, '🎯'],
            ].map(([label, value, icon]) => (
              <div key={label} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-3">
                <div className="flex items-center gap-3 text-slate-200">
                  <span className="text-xl">{icon}</span>
                  {label}
                </div>
                <span className="font-medium text-white">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="card-surface p-5">
          <SectionTitle icon={Sparkles} title="Today&apos;s AI recommendation" />
          <p className="text-base leading-7 text-slate-200">
            {recommendation || 'Loading your personal recommendation...'}
          </p>
        </div>

        <div className="card-surface p-5">
          <SectionTitle icon={Zap} title="Quick actions" />
          <div className="space-y-3">
            {['Log Today', 'Add Goal', 'View Analytics', 'Ask AI'].map((action) => (
              <button key={action} className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-3 text-left text-slate-200 transition hover:border-cyan-500/40 hover:bg-slate-800">
                <span>{action}</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DailyLogPage() {
  const fields = [
    ['studyHours', 'Study hours', 'number'], ['codingHours', 'Coding hours', 'number'],
    ['tasksPlanned', 'Tasks planned', 'number'], ['tasksCompleted', 'Tasks completed', 'number'],
    ['sleepHours', 'Sleep hours', 'number'], ['workoutMinutes', 'Workout minutes', 'number'],
    ['waterIntake', 'Water intake (litres)', 'number'], ['gamingMinutes', 'Gaming minutes', 'number'],
    ['socialMediaMinutes', 'Social media minutes', 'number'], ['youtubeMinutes', 'YouTube minutes', 'number'],
    ['totalSpending', 'Total spending', 'number'], ['mood', 'Mood (1-10)', 'number'],
  ];
  const [form, setForm] = React.useState(() => Object.fromEntries(fields.map(([key]) => [key, ''])));
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [exportFrom, setExportFrom] = React.useState('');
  const [exportTo, setExportTo] = React.useState('');
  const [exporting, setExporting] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    fetchLogs()
      .then(({ data }) => {
        if (!active) return;
        const savedLog = (data.logs || []).find((log) => log.date === date);
        setForm(savedLog
          ? Object.fromEntries(fields.map(([key]) => [key, savedLog[key] ?? '']))
          : Object.fromEntries(fields.map(([key]) => [key, ''])));
      })
      .catch(() => {
        if (active) setStatus('Unable to load the saved log for this date.');
      });

    return () => {
      active = false;
    };
  }, [date]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await createLog({ date, ...Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value) || 0])) });
      setStatus('Daily log saved to your account.');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Unable to save this log.');
    } finally {
      setSaving(false);
    }
  };

  const exportLogs = async () => {
    setExporting(true);
    setStatus('');
    try {
      const { data } = await fetchLogs();
      const logs = getExportableLogs(data.logs, user?.id, exportFrom, exportTo);
      if (logs.length === 0) {
        setStatus('No daily logs match the selected date range.');
        return;
      }
      const range = exportFrom || exportTo ? `-${exportFrom || 'start'}-to-${exportTo || 'end'}` : '';
      downloadCsv(dailyLogsToCsv(logs), `lifeos-daily-logs${range}.csv`);
      setStatus(`${logs.length} daily log${logs.length === 1 ? '' : 's'} exported.`);
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Unable to export daily logs.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <SectionTitle icon={CalendarCheck2} title="Daily log" />
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs text-slate-400">
              From
              <input type="date" value={exportFrom} onChange={(event) => setExportFrom(event.target.value)} className="ml-2 rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-slate-100" />
            </label>
            <label className="text-xs text-slate-400">
              To
              <input type="date" value={exportTo} onChange={(event) => setExportTo(event.target.value)} className="ml-2 rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-slate-100" />
            </label>
            <button type="button" onClick={exportLogs} disabled={exporting} className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-200 disabled:opacity-60">
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>
        <label className="mb-4 block max-w-xs"><span className="mb-2 block text-sm text-slate-300">Date</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100" /></label>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {fields.map(([key, label, type]) => (
            <label key={key} className="block">
              <span className="mb-2 block text-sm text-slate-300">{label}</span>
              <input
                type={type}
                min={key === 'mood' ? 1 : 0}
                max={key === 'mood' ? 10 : undefined}
                step="any"
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                required={key === 'studyHours' || key === 'sleepHours'}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-slate-100 outline-none transition focus:border-cyan-500"
              />
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <div className="flex items-center gap-4">{status && <span className="text-sm text-cyan-200">{status}</span>}<button disabled={saving} className="rounded-xl bg-cyan-500 px-5 py-3 font-medium text-slate-950 disabled:opacity-60">{saving ? 'Saving...' : 'Save log'}</button></div>
        </div>
      </div>
    </form>
  );
}

function AnalyticsPage() {
  const [trendData, setTrendData] = React.useState([]);

  React.useEffect(() => {
    fetchTrends()
      .then(({ data }) => setTrendData((data.trends || []).map((item) => ({
        date: item.date,
        score: item.lifeScore,
        study: item.studyHours,
        coding: item.codingHours,
        sleep: item.sleepHours,
        workout: item.workoutMinutes,
        gaming: item.gamingMinutes,
        social: item.socialMediaMinutes,
        spending: item.totalSpending,
      }))))
      .catch(() => setTrendData([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <div className="mb-5 flex items-center justify-between">
          <SectionTitle icon={Target} title="Analytics" />
          <div className="flex gap-2 text-sm">
            <button className="rounded-lg bg-cyan-500/10 px-3 py-1.5 text-cyan-200">7 days</button>
            <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200">30 days</button>
            <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200">90 days</button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 text-sm text-slate-300">Life Score over time</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 text-sm text-slate-300">Study hours over time</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="studyFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Area type="monotone" dataKey="study" stroke="#38bdf8" fill="url(#studyFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 text-sm text-slate-300">Sleep & workout</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="sleep" fill="#34d399" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="workout" fill="#fbbf24" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-3 text-sm text-slate-300">Digital usage</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="gaming" fill="#f472b6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="social" fill="#a78bfa" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalsPage() {
  const [goals, setGoals] = React.useState([]);
  const [form, setForm] = React.useState({ title: '', category: 'personal', target: 100, currentProgress: 0, priority: 'medium', deadline: '' });
  const [status, setStatus] = React.useState('');

  React.useEffect(() => {
    fetchGoals().then(({ data }) => setGoals(data.goals || [])).catch(() => setGoals([]));
  }, []);

  const addGoal = async (event) => {
    event.preventDefault();
    try {
      const { data } = await createGoal({ ...form, target: Number(form.target), currentProgress: Number(form.currentProgress) });
      setGoals((current) => [data.goal, ...current]);
      setForm({ title: '', category: 'personal', target: 100, currentProgress: 0, priority: 'medium', deadline: '' });
      setStatus('Goal saved.');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Unable to save goal.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <SectionTitle icon={Goal} title="Goals" />
        <form onSubmit={addGoal} className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-4 md:grid-cols-3">
          <input required placeholder="Goal title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100" />
          <input placeholder="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100" />
          <input type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100" />
          <button className="rounded-xl bg-cyan-500 px-4 py-2 font-medium text-slate-950 md:col-span-3">Add goal</button>
          {status && <span className="text-sm text-cyan-200 md:col-span-3">{status}</span>}
        </form>
        <div className="grid gap-4 md:grid-cols-2">
          {goals.length === 0 && <p className="text-slate-400">No goals yet. Add your first goal to start tracking progress.</p>}
          {goals.map((goal) => (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4" key={goal.title}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-medium text-white">{goal.title}</div>
                  <div className="text-sm text-slate-400">{goal.category || 'General'} • {goal.priority || 'Medium'}</div>
                </div>
                <div className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-200">{goal.deadline ? new Date(goal.deadline).toLocaleDateString() : 'No deadline'}</div>
              </div>
              <div className="mb-2 flex justify-between text-sm text-slate-300">
                <span>Progress</span>
                <span>{Math.round((goal.currentProgress / Math.max(goal.target, 1)) * 100)}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500" style={{ width: `${Math.min(100, (goal.currentProgress / Math.max(goal.target, 1)) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AICoachPage() {
  const prompts = ['Why was my productivity low this week?', 'How can I improve my coding?', 'Am I spending too much time gaming?', 'Make me a study plan for tomorrow.'];
  const [question, setQuestion] = React.useState('');
  const [answer, setAnswer] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const submitQuestion = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const { data } = await askCoach(question);
      setAnswer(data.answer);
    } catch (error) {
      setAnswer(error.response?.data?.message || 'Unable to reach your coach right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <SectionTitle icon={BrainCircuit} title="AI Coach" />
        <div className="mb-5 flex flex-wrap gap-2">
          {prompts.map((prompt) => (
            <button key={prompt} onClick={() => setQuestion(prompt)} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200">{prompt}</button>
          ))}
        </div>
        <textarea value={question} onChange={(event) => setQuestion(event.target.value)} className="min-h-[180px] w-full rounded-2xl border border-slate-700 bg-slate-950/60 p-4 text-slate-100 outline-none focus:border-cyan-500" placeholder="Ask about your week, habits, or future trajectory..." />
        <div className="mt-4 flex justify-end">
          <button onClick={submitQuestion} disabled={loading} className="rounded-xl bg-violet-500 px-5 py-3 font-medium text-white disabled:opacity-60">{loading ? 'Thinking...' : 'Generate coach response'}</button>
        </div>
        {answer && <div className="mt-5 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 leading-7 text-slate-200">{answer}</div>}
      </div>
    </div>
  );
}

function FutureYouPage() {
  const [future, setFuture] = React.useState(null);

  React.useEffect(() => {
    fetchFutureSimulation()
      .then(({ data }) => {
        const simulation = data.simulation;
        setFuture({
          currentBehavior: simulation.currentBehavior,
          in30Days: {
            study: simulation.in30Days.studyProgress,
            coding: simulation.in30Days.codingProgress,
            lifeScore: simulation.in30Days.lifeScore,
            note: simulation.in30Days.message,
          },
          alternative: {
            gaming: simulation.alternativeScenario.changes[0],
            study: simulation.alternativeScenario.changes[1],
            sleep: simulation.alternativeScenario.changes[2],
            lifeScore: simulation.alternativeScenario.lifeScore,
            coding: simulation.alternativeScenario.codingProgress,
            studyGain: simulation.alternativeScenario.studyProgress,
            note: simulation.alternativeScenario.message,
          },
        });
      })
      .catch(() => setFuture(null));
  }, []);

  const futureData = future || {
    currentBehavior: { study: 'No data', coding: 'No data', gaming: 'No data', sleep: 'No data' },
    in30Days: { study: '—', coding: '—', lifeScore: '—', note: 'Log a few days to generate your trajectory.' },
    alternative: { gaming: '—', study: '—', sleep: '—', lifeScore: '—', coding: '—', studyGain: '—', note: 'Simulation requires your logged data.' },
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <SectionTitle icon={Sparkles} title="Future You" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-4 text-sm uppercase tracking-[0.2em] text-slate-400">Current behavior</div>
            <div className="space-y-2 text-slate-200">
              <div>Study: {futureData.currentBehavior.study}</div>
              <div>Coding: {futureData.currentBehavior.coding}</div>
              <div>Gaming: {futureData.currentBehavior.gaming}</div>
              <div>Sleep: {futureData.currentBehavior.sleep}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-4 text-sm uppercase tracking-[0.2em] text-slate-400">In 30 days</div>
            <div className="space-y-2 text-slate-200">
              <div>Study progress: {futureData.in30Days.study}</div>
              <div>Coding progress: {futureData.in30Days.coding}</div>
              <div>Life Score: {futureData.in30Days.lifeScore}</div>
              <div className="mt-3 text-sm text-cyan-200">{futureData.in30Days.note}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-2">
            <div className="mb-4 text-sm uppercase tracking-[0.2em] text-slate-400">What if I change 3 habits?</div>
            <div className="space-y-2 text-slate-200">
              <div>Gaming: {futureData.alternative.gaming}</div>
              <div>Study: {futureData.alternative.study}</div>
              <div>Sleep: {futureData.alternative.sleep}</div>
              <div>Life Score: {futureData.alternative.lifeScore}</div>
              <div>Coding progress: {futureData.alternative.coding}</div>
              <div>Study progress: {futureData.alternative.studyGain}</div>
              <div className="mt-3 text-sm text-emerald-200">{futureData.alternative.note}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AchievementsPage() {
  const [achievements, setAchievements] = React.useState([]);

  React.useEffect(() => {
    fetchAchievements().then(({ data }) => setAchievements(data.achievements || [])).catch(() => setAchievements([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <SectionTitle icon={Trophy} title="Achievements" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {achievements.length === 0 && <p className="text-slate-400">No achievements unlocked yet. Keep logging your progress.</p>}
          {achievements.map((item) => (
            <div key={item.title} className={`rounded-2xl border p-4 ${item.unlocked ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/60'}`}>
              <div className="text-3xl">{item.icon}</div>
              <div className="mt-3 text-lg font-medium text-white">{item.title}</div>
              <div className="mt-1 text-sm text-slate-300">{item.unlocked ? 'Unlocked' : 'Locked'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="card-surface p-5">
        <SectionTitle icon={UserRound} title="Profile" />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Basic info</div>
            <div className="mt-4 space-y-3 text-slate-200">
              <div>Name: {user?.name || 'Not set'}</div>
              <div>Email: {user?.email || 'Not set'}</div>
              <div>Age: {user?.age || 'Not set'}</div>
              <div>Occupation: {user?.occupation || 'Not set'}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Targets</div>
            <div className="mt-4 space-y-3 text-slate-200">
              <div>Study target: {user?.dailyStudyTarget || 0}h</div>
              <div>Coding target: {user?.codingTarget || 0}h</div>
              <div>Sleep target: {user?.sleepTarget || 0}h</div>
              <div>Workout target: {user?.workoutTarget || 0} min</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<ProtectedApp />} />
    </Routes>
  );
}
