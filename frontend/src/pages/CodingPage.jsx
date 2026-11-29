import React, { useState, useEffect, useCallback } from 'react';
import {
  Code2,
  Terminal,
  GitBranch,
  Flame,
  CheckCircle2,
  Laptop,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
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
import { codingApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

const LANGUAGES = ['TypeScript / JavaScript', 'Python', 'C++', 'Go', 'Rust', 'Java', 'SQL'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Mixed'];

export default function CodingPage() {
  const { user } = useAuth();
  const { addToast, addXp, incrementStreak } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [targetHours, setTargetHours] = useState(user?.codingTarget || 2.5);

  // Form states
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [durationHours, setDurationHours] = useState(2.0);
  const [dsaCount, setDsaCount] = useState(3);
  const [difficulty, setDifficulty] = useState('Medium');
  const [projectName, setProjectName] = useState('');
  const [commitSummary, setCommitSummary] = useState('');

  const todayStr = getPastDateStr(0);
  const todayLog = logs.find((l) => l.date === todayStr);
  const todayLoggedCoding = todayLog?.codingHours || (stats?.totalHours ? Number((stats.totalHours).toFixed(1)) : 0);
  const progressPercent = Math.min(100, Math.round((todayLoggedCoding / Math.max(targetHours, 1)) * 100));

  const loadData = useCallback(async () => {
    try {
      const [sessionsRes, statsRes] = await Promise.all([
        codingApi.getSessions(),
        codingApi.getStats(),
      ]);
      if (sessionsRes?.sessions) setSessions(sessionsRes.sessions);
      if (statsRes?.stats) setStats(statsRes.stats);
    } catch (_) {}
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handleSync = () => {
      setLogs(getLocalLogs());
      loadData();
    };
    window.addEventListener('lifeos:telemetry_updated', handleSync);
    return () => window.removeEventListener('lifeos:telemetry_updated', handleSync);
  }, [loadData]);

  const handleLogSession = async (e) => {
    e.preventDefault();
    const durationMinutes = Math.round(Number(durationHours) * 60);

    const res = await codingApi.createSession({
      date: todayStr,
      language,
      durationMinutes,
      dsaProblems: Number(dsaCount),
      difficulty,
      projectName: projectName || 'Core Development',
      commitSummary,
      completed: true,
    });

    if (res?.success) {
      addToast(`Recorded ${durationHours}h coding session with ${dsaCount} DSA solved! +120 XP`, 'success');
      addXp(120, `Coding: ${language}`);
      incrementStreak();
      setCommitSummary('');
      setProjectName('');
      loadData();
      try {
        confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}
    }
  };

  const handleDeleteSession = async (id) => {
    await codingApi.deleteSession(id);
    addToast('Coding session removed', 'info');
    loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Coding"
        subtitle="Track coding time, problems solved, and language practice."
        actions={<Chip>Target: {targetHours}h / day</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Today logged"
          value={todayLoggedCoding}
          unit="h"
          icon={Code2}
          description={`Target: ${targetHours}h`}
          adornment={<ProgressRing progress={progressPercent} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="DSA problems solved"
          value={stats?.totalDSAProblems ?? 5}
          icon={Terminal}
          description="LeetCode / Codeforces"
        />
        <StatTile
          label="Coding streak"
          value={stats?.currentStreak ?? 1}
          unit="days"
          icon={Flame}
          description="Continuous commits"
        />
        <StatTile
          label="Target attainment"
          value={progressPercent}
          unit="%"
          icon={CheckCircle2}
          description={progressPercent >= 100 ? 'Target achieved' : `${(Math.max(0, targetHours - todayLoggedCoding)).toFixed(1)}h remaining`}
        />
      </div>

      {/* ─── Main Grid: Form (Left) & Analytics / Languages (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Coding Session Logger */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Coding & Problem Solving" telemetryTag="// LOG_ENGINEERING" glow="violet">
            <form onSubmit={handleLogSession} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Language / Stack</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-secondary"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l} className="bg-surface-elevated text-text">{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">DSA Problems Solved</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={dsaCount}
                    onChange={(e) => setDsaCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Problem Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-secondary"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d} className="bg-surface-elevated text-text">{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">Duration</span>
                  <span className="text-secondary font-bold">{durationHours} hours ({Math.round(durationHours * 60)} mins)</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full accent-secondary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Project Name / Repository</label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. LifeOS AI, Distributed Cache"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Commit / Accomplishment</label>
                  <input
                    type="text"
                    value={commitSummary}
                    onChange={(e) => setCommitSummary(e.target.value)}
                    placeholder="e.g. Implemented SSE telemetry pipeline"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-secondary"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Log Engineering Block (+120 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* Recent Coding Sessions */}
          <HudPanel title="Recent Engineering Sessions" telemetryTag="// SESSION_HISTORY" glow="violet">
            {sessions.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No coding sessions recorded yet. Log your work above!
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.slice(0, 6).map((s) => (
                  <div key={s.id || s._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-secondary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                        <Code2 className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{s.language}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-secondary">
                            {s.durationMinutes}m ({Number((s.durationMinutes / 60).toFixed(1))}h)
                          </span>
                          {s.dsaProblems > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-accent/40 text-accent">
                              {s.dsaProblems} DSA ({s.difficulty || 'Medium'})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {s.projectName ? `${s.projectName} • ` : ''}{s.date} {s.commitSummary ? `• "${s.commitSummary}"` : ''}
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

        {/* Right Col: Language Breakdown & Future Integrations */}
        <div className="space-y-6">
          {/* Language Breakdown */}
          {stats?.languageBreakdown && stats.languageBreakdown.length > 0 && (
            <HudPanel title="Stack Distribution" telemetryTag="// CODE_SPLIT" glow="violet">
              <div className="space-y-2.5">
                {stats.languageBreakdown.slice(0, 5).map((item) => (
                  <div key={item.language} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-text truncate max-w-[160px]">{item.language}</span>
                      <span className="text-secondary font-bold">{item.hours}h ({item.count} sessions)</span>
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

          <HudPanel title="GitHub API Integration" telemetryTag="// VCS_HOOK" glow="cyan">
            <div className="p-4 rounded-xl border border-dashed border-border/80 bg-surface/30 space-y-3">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" />
                <span className="text-xs font-mono font-bold text-text">Automated Sync Ready</span>
              </div>
              <p className="text-[11px] font-mono text-muted leading-relaxed">
                Connect your GitHub personal access token to automatically pull daily commits, PR reviews, and LeetCode solved counts into your Life Score.
              </p>
              <div className="pt-1">
                <button
                  onClick={() => addToast('GitHub OAuth integration hook ready in Settings', 'info')}
                  className="w-full py-2 rounded-lg border border-primary/40 bg-primary/10 text-primary text-xs font-mono font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Configure GitHub Bridge
                </button>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
