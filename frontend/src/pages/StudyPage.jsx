import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  GraduationCap,
  Clock,
  Flame,
  Plus,
  Play,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Sparkles,
  BarChart2,
  Trash2,
} from 'lucide-react';
import HudPanel from '../components/hud/HudPanel';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import ProgressRing from '../components/ui/ProgressRing';
import StatTile from '../components/ui/StatTile';
import { useLifeOS } from '../context/LifeOSContext';
import { useAuth } from '../context/AuthContext';
import { studyApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

const SUBJECTS = [
  'Data Structures & Algorithms',
  'System Design & Architecture',
  'Operating Systems',
  'Computer Networks',
  'Database Management Systems',
  'Machine Learning & AI',
  'Mathematics & Statistics',
  'General Prep',
];

export default function StudyPage() {
  const { user } = useAuth();
  const { addToast, addXp, incrementStreak } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [targetHours, setTargetHours] = useState(user?.dailyStudyTarget || 3);

  // Quick Log form state
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [topic, setTopic] = useState('');
  const [durationHours, setDurationHours] = useState(1.5);
  const [notes, setNotes] = useState('');
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(1500); // 25 min default pomodoro

  const todayStr = getPastDateStr(0);
  const todayLog = logs.find((l) => l.date === todayStr);
  const todayLoggedStudy = todayLog?.studyHours || (stats?.totalHours ? Number((stats.totalHours).toFixed(1)) : 0);
  const progressPercent = Math.min(100, Math.round((todayLoggedStudy / Math.max(targetHours, 1)) * 100));

  const loadData = useCallback(async () => {
    try {
      const [sessionsRes, statsRes] = await Promise.all([
        studyApi.getSessions(),
        studyApi.getStats(),
      ]);
      if (sessionsRes?.sessions) setSessions(sessionsRes.sessions);
      if (statsRes?.stats) setStats(statsRes.stats);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen to telemetry updates
  useEffect(() => {
    const handleSync = () => {
      setLogs(getLocalLogs());
      loadData();
    };
    window.addEventListener('lifeos:telemetry_updated', handleSync);
    return () => window.removeEventListener('lifeos:telemetry_updated', handleSync);
  }, [loadData]);

  // Timer interval
  useEffect(() => {
    let interval = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => setTimerSeconds((s) => s - 1), 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      addToast('Pomodoro focus block completed! +50 XP', 'success');
      addXp(50, 'Completed Study Block');
      try {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
      } catch (_) {}
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, addToast, addXp]);

  const handleLogSession = async (e) => {
    e.preventDefault();
    const durationMinutes = Math.round(Number(durationHours) * 60);

    const res = await studyApi.createSession({
      date: todayStr,
      subject,
      topic: topic || 'Core Foundations',
      durationMinutes,
      notes,
      completed: true,
    });

    if (res?.success) {
      addToast(`Recorded ${durationHours}h study session on ${subject}! +100 XP`, 'success');
      addXp(100, `Study: ${subject}`);
      incrementStreak();
      setTopic('');
      setNotes('');
      loadData();
      try {
        confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}
    }
  };

  const handleDeleteSession = async (id) => {
    await studyApi.deleteSession(id);
    addToast('Study session removed', 'info');
    loadData();
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Study"
        subtitle="Log study sessions, measure topic mastery, and maintain momentum."
        actions={<Chip>Target: {targetHours}h / day</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Today logged"
          value={todayLoggedStudy}
          unit="h"
          icon={BookOpen}
          description={`Target: ${targetHours}h`}
          adornment={<ProgressRing progress={progressPercent} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Current streak"
          value={stats?.currentStreak ?? 1}
          unit="days"
          icon={Flame}
          description="Consecutive focus"
        />
        <StatTile
          label="Total tracked"
          value={stats?.totalHours ?? 0}
          unit="h"
          icon={Clock}
          description={`${stats?.totalSessions ?? sessions.length} sessions logged`}
        />
        <StatTile
          label="Target attainment"
          value={progressPercent}
          unit="%"
          icon={CheckCircle2}
          description={progressPercent >= 100 ? 'Target achieved' : `${(Math.max(0, targetHours - todayLoggedStudy)).toFixed(1)}h remaining`}
        />
      </div>

      {/* ─── Main Grid: Log Session (Left) & Pomodoro / Breakdown (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Session Logger */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Focused Study Block" telemetryTag="// LOG_SESSION" glow="cyan">
            <form onSubmit={handleLogSession} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Subject Domain</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s} className="bg-surface-elevated text-text">{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Specific Topic / Chapter</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Dynamic Programming, Raft Consensus"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">Duration</span>
                  <span className="text-primary font-bold">{durationHours} hours ({Math.round(durationHours * 60)} mins)</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="8"
                  step="0.5"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Key Breakthrough / Takeaways</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Formulas derived, mental models built, or next review items..."
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface text-xs text-text placeholder:text-muted outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Record Study Session (+100 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* Recent Study Sessions Table */}
          <HudPanel title="Recent Study Sessions" telemetryTag="// SESSION_HISTORY" glow="cyan">
            {sessions.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No individual study sessions logged yet. Log your first session above!
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.slice(0, 6).map((s) => (
                  <div key={s.id || s._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{s.subject}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-primary">
                            {s.durationMinutes}m ({Number((s.durationMinutes / 60).toFixed(1))}h)
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {s.topic ? `${s.topic} • ` : ''}{s.date} {s.notes ? `• "${s.notes.slice(0, 40)}..."` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteSession(s.id || s._id)}
                        className="p-1.5 rounded-lg text-muted hover:text-bad hover:bg-bad/10 transition-colors"
                        title="Delete Session"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </HudPanel>
        </div>

        {/* Right Col: Pomodoro Timer & Subject Breakdown */}
        <div className="space-y-6">
          <HudPanel title="Tactical Focus Timer" telemetryTag="// POMODORO_HUD" glow="cyan">
            <div className="flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-border bg-surface">
                <span className="text-3xl font-mono font-extrabold text-primary tracking-wider">
                  {formatTimer(timerSeconds)}
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant={timerActive ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => setTimerActive(!timerActive)}
                  icon={Play}
                  className="font-mono text-xs"
                >
                  {timerActive ? 'Pause' : 'Start Focus'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setTimerActive(false); setTimerSeconds(1500); }}
                  className="font-mono text-xs text-muted"
                >
                  Reset
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 w-full pt-2">
                {[15, 25, 45].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => { setTimerActive(false); setTimerSeconds(mins * 60); }}
                    className="py-1.5 px-2 rounded-lg border border-border text-[11px] font-mono hover:border-primary transition-colors text-muted hover:text-text"
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </HudPanel>

          {/* Subject Breakdown */}
          {stats?.subjectBreakdown && stats.subjectBreakdown.length > 0 && (
            <HudPanel title="Subject Distribution" telemetryTag="// COGNITIVE_SPLIT" glow="violet">
              <div className="space-y-2.5">
                {stats.subjectBreakdown.slice(0, 5).map((item) => (
                  <div key={item.subject} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-text truncate max-w-[160px]">{item.subject}</span>
                      <span className="text-secondary font-bold">{item.hours}h ({item.minutes}m)</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${Math.min(100, Math.round((item.minutes / Math.max(stats.totalMinutes || 1, 1)) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </HudPanel>
          )}

          <HudPanel title="Study Consistency AI Insights" telemetryTag="// AI_COACH_TIP" glow="violet">
            <div className="space-y-2 text-xs font-mono text-muted leading-relaxed">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <p>
                  Target: <span className="text-text font-bold">{targetHours}h daily</span>. Retention peaks on days with a morning block between <span className="text-text font-bold">09:00 - 11:30 AM</span>.
                </p>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
