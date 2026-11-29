import React, { useState, useEffect, useMemo } from 'react';
import {
  CalendarDays,
  Sparkles,
  Save,
  CheckCircle2,
  Flame,
  Search,
  Filter,
  Download,
  AlertCircle,
  Clock,
  Radio,
  Zap,
  RotateCcw,
  History,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import HudPanel from '../components/hud/HudPanel';
import LifeOrb from '../components/hud/LifeOrb';
import ScrambleText from '../components/hud/ScrambleText';
import { useAuth } from '../context/AuthContext';
import { useLifeOS } from '../context/LifeOSContext';
import { useSound } from '../context/SoundContext';
import { fetchLogs, createLog, getPastDateStr, getLocalLogs } from '../api/client';
import { calculateLifeScoreBreakdown } from '../utils/scoring';
import { dailyLogsToCsv, downloadCsv } from '../utils/csv';

const moods = [
  { val: 1, emoji: '😫', label: 'Drained', color: '#FF4D6D' },
  { val: 2, emoji: '😞', label: 'Depleted', color: '#FF758F' },
  { val: 4, emoji: '😐', label: 'Nominal', color: '#7F93B2' },
  { val: 6, emoji: '🙂', label: 'Good', color: '#3DFFA2' },
  { val: 8, emoji: '⚡', label: 'Energized', color: '#00E5FF' },
  { val: 10, emoji: '🚀', label: 'Peak Flow', color: '#FF3DCB' },
];

export default function DailyLogPage() {
  const { user } = useAuth();
  const { addToast, addXp, incrementStreak, streak, notifyTelemetrySaved } = useLifeOS();
  const { play } = useSound();

  const [date, setDate] = useState(() => getPastDateStr(0));
  const [logsList, setLogsList] = useState(() => getLocalLogs());
  const [searchFilter, setSearchFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadAnim, setUploadAnim] = useState(false);
  const [isExistingEntry, setIsExistingEntry] = useState(false);

  // Form Fields matching backend DailyLog model exactly
  const [form, setForm] = useState({
    studyHours: 2.5,
    codingHours: 2.0,
    tasksPlanned: 6,
    tasksCompleted: 5,
    sleepHours: 7.5,
    workoutMinutes: 40,
    waterIntake: 2.4,
    gamingMinutes: 60,
    socialMediaMinutes: 45,
    youtubeMinutes: 30,
    totalSpending: 240,
    mood: 8,
    notes: '',
  });

  const getCleanBaseline = () => ({
    studyHours: user?.dailyStudyTarget ?? 2.5,
    codingHours: user?.codingTarget ?? 2.0,
    tasksPlanned: 6,
    tasksCompleted: 5,
    sleepHours: user?.sleepTarget ?? 7.5,
    workoutMinutes: user?.workoutTarget ?? 40,
    waterIntake: 2.4,
    gamingMinutes: 60,
    socialMediaMinutes: 45,
    youtubeMinutes: 30,
    totalSpending: 240,
    mood: 8,
    notes: '',
  });

  const loadLogs = async (targetDate = date) => {
    try {
      const res = await fetchLogs();
      const logs = (res && res.logs && Array.isArray(res.logs)) ? res.logs : getLocalLogs();
      setLogsList(logs);

      const existing = logs.find((l) => l.date === targetDate);
      if (existing) {
        setIsExistingEntry(true);
        setForm({
          studyHours: existing.studyHours ?? 2.5,
          codingHours: existing.codingHours ?? 2.0,
          tasksPlanned: existing.tasksPlanned ?? 6,
          tasksCompleted: existing.tasksCompleted ?? 5,
          sleepHours: existing.sleepHours ?? 7.5,
          workoutMinutes: existing.workoutMinutes ?? 40,
          waterIntake: existing.waterIntake ?? 2.4,
          gamingMinutes: existing.gamingMinutes ?? 60,
          socialMediaMinutes: existing.socialMediaMinutes ?? 45,
          youtubeMinutes: existing.youtubeMinutes ?? 30,
          totalSpending: existing.totalSpending ?? 240,
          mood: existing.mood ?? 8,
          notes: existing.notes || '',
        });
      } else {
        setIsExistingEntry(false);
        setForm(getCleanBaseline());
      }
    } catch (_) {
      const local = getLocalLogs();
      setLogsList(local);
      const existing = local.find((l) => l.date === targetDate);
      if (existing) {
        setIsExistingEntry(true);
        setForm({ ...existing });
      } else {
        setIsExistingEntry(false);
        setForm(getCleanBaseline());
      }
    }
  };

  useEffect(() => {
    loadLogs(date);

    const handleRealtimeSync = () => {
      loadLogs(date);
    };

    window.addEventListener('lifeos:telemetry_updated', handleRealtimeSync);
    return () => {
      window.removeEventListener('lifeos:telemetry_updated', handleRealtimeSync);
    };
  }, [date]);

  // Live estimated life score calculation
  const liveScore = calculateLifeScoreBreakdown(form, user || {});

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setUploadAnim(true);

    try {
      const payload = {
        date,
        studyHours: Number(form.studyHours),
        codingHours: Number(form.codingHours),
        tasksPlanned: Number(form.tasksPlanned),
        tasksCompleted: Number(form.tasksCompleted),
        sleepHours: Number(form.sleepHours),
        workoutMinutes: Number(form.workoutMinutes),
        waterIntake: Number(form.waterIntake),
        gamingMinutes: Number(form.gamingMinutes),
        socialMediaMinutes: Number(form.socialMediaMinutes),
        youtubeMinutes: Number(form.youtubeMinutes),
        totalSpending: Number(form.totalSpending),
        mood: Number(form.mood),
        notes: form.notes || '',
      };

      const res = await createLog(payload);
      const isUpdate = isExistingEntry;

      play?.('chime');
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}

      addToast(
        isUpdate
          ? `Telemetry for ${date} updated and synchronized live! +150 XP`
          : `Telemetry for ${date} uploaded to core. +150 XP!`,
        'success'
      );
      addXp(150, `Daily Log recorded for ${date}`);
      incrementStreak();

      // Confetti burst on milestone streaks
      if ([7, 14, 21, 30, 50, 100].includes(streak + 1)) {
        try {
          confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 } });
        } catch (_) {}
      }

      setIsExistingEntry(true);
      if (res?.log) {
        notifyTelemetrySaved(res.log);
      }
      loadLogs(date);
    } catch (err) {
      addToast('Telemetry synchronized to local cache.', 'success');
      addXp(150, 'Daily Log recorded');
      setIsExistingEntry(true);
      loadLogs(date);
    } finally {
      setTimeout(() => {
        setSaving(false);
        setUploadAnim(false);
      }, 600);
    }
  };

  const handleExportCsv = () => {
    if (!logsList.length) {
      addToast('No logs recorded yet to export.', 'info');
      return;
    }
    const csvContent = dailyLogsToCsv(logsList);
    downloadCsv(csvContent, `lifeos-telemetry-logs-${date}.csv`);
    addToast('Telemetry CSV downloaded successfully.', 'success');
  };

  const filteredLogs = useMemo(() => {
    if (!searchFilter.trim()) return logsList;
    const term = searchFilter.toLowerCase();
    return logsList.filter(
      (l) =>
        (l.date && l.date.toLowerCase().includes(term)) ||
        (l.notes && l.notes.toLowerCase().includes(term))
    );
  }, [logsList, searchFilter]);

  return (
    <div className="space-y-6">
      {/* ─── Header & Date Picker ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // TELEMETRY_CHECKIN_CONSOLE
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-good/20 text-good border border-good/40">
              <span className="h-1.5 w-1.5 rounded-full bg-good animate-ping" />
              REAL-TIME SYNC
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-1">
            <ScrambleText text="Daily Life Check-In" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Calibrate your day&apos;s behavior vectors. The holographic orb models your trajectory live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Indicator */}
          <div className={`px-2.5 py-1 rounded-xl text-xs font-mono border flex items-center gap-1.5 ${
            isExistingEntry
              ? 'bg-good/15 text-good border-good/30'
              : 'bg-warm/15 text-warm border-warm/30'
          }`}>
            <span className={`h-2 w-2 rounded-full ${isExistingEntry ? 'bg-good' : 'bg-warm animate-pulse'}`} />
            {isExistingEntry ? 'EDITING LOG' : 'NEW LOG'}
          </div>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-border bg-surface text-text text-xs font-mono outline-none focus:border-primary"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            icon={Download}
            className="font-mono text-xs"
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── Main Console Grid: Inputs (Left) & Live Mini-Orb (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: The Tactile Input Console */}
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
          {/* 1. Cognitive Vectors */}
          <HudPanel title="Cognitive & Focus Vectors" telemetryTag="// INTELLECT_VECTORS" glow="cyan">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Study & Academics</span>
                  <span className="text-primary font-bold">{form.studyHours}h</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="0.5"
                  value={form.studyHours}
                  onChange={(e) => setForm({ ...form, studyHours: Number(e.target.value) })}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Coding & Deep Work</span>
                  <span className="text-secondary font-bold">{form.codingHours}h</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="0.5"
                  value={form.codingHours}
                  onChange={(e) => setForm({ ...form, codingHours: Number(e.target.value) })}
                  className="w-full accent-secondary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Tasks Completed</span>
                  <span className="text-good font-bold">{form.tasksCompleted} / {form.tasksPlanned}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={form.tasksCompleted}
                  onChange={(e) => setForm({ ...form, tasksCompleted: Number(e.target.value) })}
                  className="w-full accent-good h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Tasks Planned</span>
                  <span className="text-text font-bold">{form.tasksPlanned}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={form.tasksPlanned}
                  onChange={(e) => setForm({ ...form, tasksPlanned: Number(e.target.value) })}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </HudPanel>

          {/* 2. Physical & Circadian Vectors */}
          <HudPanel title="Circadian & Vitality Vectors" telemetryTag="// BIO_VECTORS" glow="violet">
            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Sleep Duration</span>
                  <span className="text-primary font-bold">{form.sleepHours}h</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="12"
                  step="0.5"
                  value={form.sleepHours}
                  onChange={(e) => setForm({ ...form, sleepHours: Number(e.target.value) })}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Physical Exercise</span>
                  <span className="text-warm font-bold">{form.workoutMinutes}m</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="180"
                  step="5"
                  value={form.workoutMinutes}
                  onChange={(e) => setForm({ ...form, workoutMinutes: Number(e.target.value) })}
                  className="w-full accent-warm h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Hydration</span>
                  <span className="text-secondary font-bold">{form.waterIntake}L</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6"
                  step="0.2"
                  value={form.waterIntake}
                  onChange={(e) => setForm({ ...form, waterIntake: Number(e.target.value) })}
                  className="w-full accent-secondary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </HudPanel>

          {/* 3. Screen Time & Digital Fatigue */}
          <HudPanel title="Digital Fatigue & Discretionary Leisure" telemetryTag="// SCREEN_TIME_DRAIN" glow="magenta">
            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Gaming</span>
                  <span className="text-accent font-bold">{form.gamingMinutes}m</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="240"
                  step="15"
                  value={form.gamingMinutes}
                  onChange={(e) => setForm({ ...form, gamingMinutes: Number(e.target.value) })}
                  className="w-full accent-accent h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Social Feeds</span>
                  <span className="text-accent font-bold">{form.socialMediaMinutes}m</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="240"
                  step="15"
                  value={form.socialMediaMinutes}
                  onChange={(e) => setForm({ ...form, socialMediaMinutes: Number(e.target.value) })}
                  className="w-full accent-accent h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted">Daily Spend</span>
                  <span className="text-good font-bold">₹{form.totalSpending}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3000"
                  step="50"
                  value={form.totalSpending}
                  onChange={(e) => setForm({ ...form, totalSpending: Number(e.target.value) })}
                  className="w-full accent-good h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </HudPanel>

          {/* 4. Mood Dial & Subjective Reflections */}
          <HudPanel title="Subjective Mental State & Mood Dial" telemetryTag="// MENTAL_EQUILIBRIUM" glow="cyan">
            <div className="space-y-4">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {moods.map((m) => (
                  <button
                    key={m.val}
                    type="button"
                    onClick={() => {
                      play?.('tick');
                      setForm({ ...form, mood: m.val });
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      form.mood === m.val
                        ? 'border-primary bg-primary/20 scale-105 shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                        : 'border-border bg-surface text-muted hover:border-border-strong'
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[10px] font-mono font-bold uppercase">{m.label}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-mono text-muted mb-1.5 uppercase">
                  Daily Subjective Notes / Reflections
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Record bottlenecks, breakthrough insights, or emotional state..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs text-text placeholder:text-muted outline-none focus:border-primary resize-none"
                />
              </div>
            </div>
          </HudPanel>

          {/* Save Action Bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setForm(getCleanBaseline())}
              icon={RotateCcw}
              className="font-mono text-xs text-muted hover:text-text"
            >
              Reset Values
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={saving}
              icon={Save}
              className="w-full sm:w-auto font-mono text-xs shadow-glow-cyan"
            >
              {saving
                ? 'SYNCING TELEMETRY...'
                : isExistingEntry
                ? 'UPDATE TELEMETRY (+150 XP)'
                : 'UPLOAD TELEMETRY (+150 XP)'}
            </Button>
          </div>
        </form>

        {/* Right Col: Live Projected Life Orb & Score Breakdown */}
        <div className="space-y-6">
          <HudPanel
            title="Projected Life Orb"
            telemetryTag="// LIVE_MODEL_OUTPUT"
            glow="cyan"
            className="flex flex-col items-center justify-center sticky top-24"
          >
            {/* Visual Laser Upload Scanner */}
            {uploadAnim && (
              <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden rounded-2xl">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse shadow-[0_0_15px_#00E5FF]" />
              </div>
            )}

            <LifeOrb
              score={liveScore.totalScore ?? liveScore.lifeScore ?? 75}
              subScores={{
                productivity: liveScore.productivityScore ?? 80,
                sleep: liveScore.healthScore ?? 75,
                wellness: liveScore.healthScore ?? 75,
                mental: liveScore.studyScore ?? 80,
              }}
            />

            <div className="w-full mt-4 p-4 rounded-xl glass-panel border border-border/80 text-xs font-mono space-y-2">
              <div className="flex justify-between items-center text-muted">
                <span>Productivity Index</span>
                <span className="text-primary font-bold">{liveScore.productivityScore ?? 80}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Health & Sleep</span>
                <span className="text-good font-bold">{liveScore.healthScore ?? 75}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Study & Academics</span>
                <span className="text-secondary font-bold">{liveScore.studyScore ?? 80}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Discipline Rating</span>
                <span className="text-accent font-bold">{liveScore.digitalScore ?? 70}</span>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>

      {/* ─── Bottom Section: Recent Telemetry Logs & History ─── */}
      <HudPanel
        title="Recorded Telemetry Stream"
        telemetryTag="// HISTORICAL_LOG_INDEX"
        glow="cyan"
        className="mt-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            <span className="text-xs font-mono text-muted">
              {filteredLogs.length} entries registered in telemetry buffer
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
            <input
              type="text"
              placeholder="Search date or notes..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary"
            />
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-border/60 text-xs font-mono text-muted">
            No telemetry records found for query &ldquo;{searchFilter}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-border/60 text-muted uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Life Score</th>
                  <th className="pb-3 font-semibold">Study</th>
                  <th className="pb-3 font-semibold">Coding</th>
                  <th className="pb-3 font-semibold">Sleep</th>
                  <th className="pb-3 font-semibold">Workout</th>
                  <th className="pb-3 font-semibold">Mood</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredLogs.slice(0, 10).map((log) => {
                  const isCurrent = log.date === date;
                  const score = log.lifeScore || 75;
                  const scoreColor =
                    score >= 80 ? 'text-primary' : score >= 70 ? 'text-good' : 'text-warm';

                  return (
                    <tr
                      key={log.id || log._id || log.date}
                      className={`transition-colors ${
                        isCurrent ? 'bg-primary/10' : 'hover:bg-surface-elevated/40'
                      }`}
                    >
                      <td className="py-3 font-bold text-text flex items-center gap-2">
                        {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                        {log.date}
                      </td>
                      <td className={`py-3 font-bold ${scoreColor}`}>
                        {score} / 100
                      </td>
                      <td className="py-3 text-muted">{log.studyHours ?? 0}h</td>
                      <td className="py-3 text-muted">{log.codingHours ?? 0}h</td>
                      <td className="py-3 text-muted">{log.sleepHours ?? 0}h</td>
                      <td className="py-3 text-muted">{log.workoutMinutes ?? 0}m</td>
                      <td className="py-3">
                        <span className="text-base">
                          {moods.find((m) => m.val === log.mood)?.emoji || '⚡'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant={isCurrent ? 'primary' : 'outline'}
                          size="xs"
                          onClick={() => setDate(log.date)}
                          className="font-mono text-[10px]"
                        >
                          {isCurrent ? 'Editing' : 'Load & Edit'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </HudPanel>
    </div>
  );
}
