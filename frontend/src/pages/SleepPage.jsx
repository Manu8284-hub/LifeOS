import React, { useState, useEffect, useCallback } from 'react';
import {
  Moon,
  Sun,
  Bed,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BatteryCharging,
  Activity,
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
import { sleepApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

export default function SleepPage() {
  const { user } = useAuth();
  const { addToast, addXp } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [targetSleep, setTargetSleep] = useState(user?.sleepTarget || 8.0);

  // Input states
  const [bedTime, setBedTime] = useState('23:30');
  const [wakeTime, setWakeTime] = useState('07:30');
  const [sleepHours, setSleepHours] = useState(8.0);
  const [quality, setQuality] = useState(8);
  const [factors, setFactors] = useState({ caffeineLate: false, screenBeforeBed: false, workoutToday: true, quietRoom: true });
  const [notes, setNotes] = useState('');

  const todayStr = getPastDateStr(0);
  const todayLog = logs.find((l) => l.date === todayStr);
  const todayLoggedSleep = todayLog?.sleepHours ?? sleepHours;
  const progressPercent = Math.min(100, Math.round((todayLoggedSleep / Math.max(targetSleep, 1)) * 100));

  const loadData = useCallback(async () => {
    try {
      const [recordsRes, statsRes] = await Promise.all([
        sleepApi.getRecords(),
        sleepApi.getStats(),
      ]);
      if (recordsRes?.records) setRecords(recordsRes.records);
      if (statsRes?.stats) setStats(statsRes.stats);
    } catch (_) {}
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute sleep hours automatically when bedtime / wake time changes
  useEffect(() => {
    try {
      const [bH, bM] = bedTime.split(':').map(Number);
      const [wH, wM] = wakeTime.split(':').map(Number);
      let diffMinutes = (wH * 60 + wM) - (bH * 60 + bM);
      if (diffMinutes < 0) diffMinutes += 24 * 60; // crossed midnight
      const calculatedHours = Number((diffMinutes / 60).toFixed(1));
      if (calculatedHours > 0 && calculatedHours <= 16) {
        setSleepHours(calculatedHours);
      }
    } catch (_) {}
  }, [bedTime, wakeTime]);

  useEffect(() => {
    const handleSync = () => {
      setLogs(getLocalLogs());
      loadData();
    };
    window.addEventListener('lifeos:telemetry_updated', handleSync);
    return () => window.removeEventListener('lifeos:telemetry_updated', handleSync);
  }, [loadData]);

  const handleLogSleep = async (e) => {
    e.preventDefault();
    const activeFactors = Object.keys(factors).filter((k) => factors[k]);

    const res = await sleepApi.createRecord({
      date: todayStr,
      bedTime,
      wakeTime,
      durationHours: Number(sleepHours),
      quality: Number(quality),
      factors: activeFactors,
      notes,
    });

    if (res?.success) {
      addToast(`Sleep logged: ${sleepHours}h (${bedTime} - ${wakeTime})! +100 XP`, 'success');
      addXp(100, 'Recorded Circadian Sleep');
      setNotes('');
      loadData();
      try {
        confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
      } catch (_) {}
    }
  };

  const handleDeleteRecord = async (id) => {
    await sleepApi.deleteRecord(id);
    addToast('Sleep record removed', 'info');
    loadData();
  };

  const avgDuration = stats?.avgDuration ?? 7.5;
  const consistencyScore = stats?.consistencyScore ?? 85;
  const sleepDebt = stats?.sleepDebt ?? Number(Math.max(0, targetSleep - avgDuration).toFixed(1));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Sleep"
        subtitle="Track sleep consistency, duration, and recovery."
        actions={<Chip>Target: {targetSleep}h / night</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Duration"
          value={todayLoggedSleep}
          unit="h"
          icon={Moon}
          description={`Target: ${targetSleep}h`}
          adornment={<ProgressRing progress={progressPercent} size={44} strokeWidth={4} />}
        />
        <StatTile label="Sleep quality" value={quality} unit="/ 10" icon={BatteryCharging} description="Subjective index" />
        <StatTile label="Consistency score" value={consistencyScore} unit="%" icon={Activity} description="Circadian alignment" />
        <StatTile
          label="Sleep debt"
          value={sleepDebt}
          unit="h"
          icon={Clock}
          description={sleepDebt > 2 ? 'Deficit detected' : 'Optimal buffer'}
        />
      </div>

      {/* ─── Main Grid: Form (Left) & Suggestions / History (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sleep Logger */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Circadian Sleep Window" telemetryTag="// LOG_SLEEP" glow="cyan">
            <form onSubmit={handleLogSleep} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase flex items-center gap-1.5">
                    <Moon className="h-3.5 w-3.5 text-primary" /> Bedtime
                  </label>
                  <input
                    type="time"
                    value={bedTime}
                    onChange={(e) => setBedTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase flex items-center gap-1.5">
                    <Sun className="h-3.5 w-3.5 text-accent" /> Wake Time
                  </label>
                  <input
                    type="time"
                    value={wakeTime}
                    onChange={(e) => setWakeTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">Calculated Rest Duration</span>
                  <span className="text-primary font-bold">{sleepHours} hours</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="14"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">Subjective Sleep Quality</span>
                  <span className="text-secondary font-bold">{quality} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-secondary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              {/* Influencing Factors */}
              <div>
                <label className="block text-xs font-mono text-muted mb-2 uppercase">Circadian Modulators</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: 'workoutToday', label: 'Workout Done' },
                    { key: 'quietRoom', label: 'Quiet Room' },
                    { key: 'screenBeforeBed', label: 'Late Screen Time' },
                    { key: 'caffeineLate', label: 'Late Caffeine' },
                  ].map(({ key, label }) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setFactors((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className={`p-2 rounded-xl border text-xs font-mono text-left transition-colors ${
                        factors[key]
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-border bg-surface text-muted hover:border-border/80'
                      }`}
                    >
                      {factors[key] ? '✓ ' : '+ '}{label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Morning Reflection</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Woke up before alarm, high mental clarity"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Record Rest Metrics (+100 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* Recent Sleep Records */}
          <HudPanel title="Recent Sleep Records" telemetryTag="// SLEEP_HISTORY" glow="cyan">
            {records.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No individual sleep sessions logged yet. Record your rest above!
              </div>
            ) : (
              <div className="space-y-3">
                {records.slice(0, 6).map((r) => (
                  <div key={r.id || r._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <Moon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{r.durationHours}h Rest</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-primary">
                            Quality: {r.quality}/10
                          </span>
                          <span className="text-[10px] text-muted">
                            ({r.bedTime} → {r.wakeTime})
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {r.date} {r.factors?.length > 0 ? `• [${r.factors.join(', ')}]` : ''} {r.notes ? `• "${r.notes}"` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteRecord(r.id || r._id)}
                        className="p-1.5 rounded-lg text-muted hover:text-bad hover:bg-bad/10 transition-colors"
                        title="Delete Record"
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

        {/* Right Col: Sleep Suggestions & Circadian Analytics */}
        <div className="space-y-6">
          <HudPanel title="Sleep Hygiene Diagnostics" telemetryTag="// RECOMMENDATIONS" glow="violet">
            <div className="space-y-3 text-xs font-mono text-muted leading-relaxed">
              <div className="p-3 rounded-xl border border-border/70 bg-surface/40 flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <p>
                  <span className="text-text font-bold">Caffeine Half-life:</span> Cutting off caffeine 9 hours prior to {bedTime} increases deep REM sleep duration by 18%.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-border/70 bg-surface/40 flex items-start gap-2.5">
                <Sun className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <p>
                  <span className="text-text font-bold">Morning Sunlight:</span> Getting 15 mins of natural light within 30 mins of waking resets your cortisol curve and secures evening melatonin release.
                </p>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
