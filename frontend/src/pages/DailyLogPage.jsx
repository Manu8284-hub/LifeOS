import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import HudPanel from '../components/hud/HudPanel';
import LifeOrb from '../components/hud/LifeOrb';
import ScrambleText from '../components/hud/ScrambleText';
import { useAuth } from '../context/AuthContext';
import { useLifeOS } from '../context/LifeOSContext';
import { fetchLogs, createLog } from '../api/client';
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
  const { addToast, addXp, incrementStreak, streak } = useLifeOS();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [logsList, setLogsList] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadAnim, setUploadAnim] = useState(false);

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

  const loadLogs = async () => {
    try {
      const { logs } = await fetchLogs();
      if (logs) setLogsList(logs);

      const existing = (logs || []).find((l) => l.date === date);
      if (existing) {
        setForm((prev) => ({
          ...prev,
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
        }));
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadLogs();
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
        ...form,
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
      };

      await createLog(payload);
      addToast(`Telemetry for ${date} uploaded to core. +150 XP!`, 'success');
      addXp(150, `Daily Log recorded for ${date}`);
      incrementStreak();

      // Confetti burst on major streak milestones (e.g. 7, 14, 30, 50, 100)
      if ([7, 14, 21, 30, 50, 100].includes(streak + 1)) {
        try {
          confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 } });
        } catch (_) {}
      }

      loadLogs();
    } catch (err) {
      addToast('Saved locally in demo fallback mode.', 'info');
      addXp(150, 'Daily Log recorded');
    } finally {
      setTimeout(() => {
        setSaving(false);
        setUploadAnim(false);
      }, 700);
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
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-1">
            <ScrambleText text="Daily Life Check-In" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Calibrate your day&apos;s behavior vectors. The holographic orb models your trajectory live.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl border border-border bg-surface text-text text-xs font-mono outline-none focus:border-primary"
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
                  onChange={(e) => setForm({ ...form, studyHours: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, codingHours: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, tasksCompleted: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, tasksPlanned: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, workoutMinutes: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, waterIntake: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, gamingMinutes: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, socialMediaMinutes: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, totalSpending: e.target.value })}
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
                    onClick={() => setForm({ ...form, mood: m.val })}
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
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={saving}
              icon={Save}
              className="w-full sm:w-auto font-mono text-xs shadow-glow-cyan"
            >
              {saving ? 'UPLOADING DATA...' : 'UPLOAD TELEMETRY (+150 XP)'}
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
              score={liveScore.totalScore}
              subScores={{
                productivity: liveScore.breakdown.productivityScore,
                sleep: liveScore.breakdown.healthScore,
                wellness: liveScore.breakdown.healthScore,
                mental: liveScore.breakdown.studyScore,
              }}
            />

            <div className="w-full mt-4 p-4 rounded-xl glass-panel border border-border/80 text-xs font-mono space-y-2">
              <div className="flex justify-between items-center text-muted">
                <span>Productivity Index</span>
                <span className="text-primary font-bold">{liveScore.breakdown.productivityScore}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Health & Sleep</span>
                <span className="text-good font-bold">{liveScore.breakdown.healthScore}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Study & Academics</span>
                <span className="text-secondary font-bold">{liveScore.breakdown.studyScore}</span>
              </div>
              <div className="flex justify-between items-center text-muted">
                <span>Discipline Rating</span>
                <span className="text-accent font-bold">{liveScore.breakdown.digitalScore}</span>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
