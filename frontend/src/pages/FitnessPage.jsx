import React, { useState, useEffect, useCallback } from 'react';
import {
  Dumbbell,
  Droplets,
  Flame,
  Footprints,
  Heart,
  CheckCircle2,
  Plus,
  Minus,
  Sparkles,
  Shield,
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
import { fitnessApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

const WORKOUT_TYPES = [
  'Gym',
  'Running',
  'Walking',
  'Yoga',
  'HIIT',
  'Cycling',
  'Swimming',
  'Sports',
  'Other',
];

const INTENSITIES = ['low', 'moderate', 'high'];

export default function FitnessPage() {
  const { user } = useAuth();
  const { addToast, addXp } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState(null);

  // Input states
  const [workoutType, setWorkoutType] = useState(WORKOUT_TYPES[0]);
  const [workoutMinutes, setWorkoutMinutes] = useState(45);
  const [waterLiters, setWaterLiters] = useState(2.5);
  const [steps, setSteps] = useState(8500);
  const [intensity, setIntensity] = useState('moderate');
  const [notes, setNotes] = useState('');

  const todayStr = getPastDateStr(0);
  const targetWorkout = user?.workoutTarget || 45;
  const targetWater = 3.0; // 3 Liters
  const targetSteps = 10000;

  const workoutProgress = Math.min(100, Math.round((workoutMinutes / Math.max(targetWorkout, 1)) * 100));
  const waterProgress = Math.min(100, Math.round((waterLiters / targetWater) * 100));
  const stepsProgress = Math.min(100, Math.round((steps / targetSteps) * 100));

  const loadData = useCallback(async () => {
    try {
      const [workoutsRes, statsRes] = await Promise.all([
        fitnessApi.getWorkouts(),
        fitnessApi.getStats(),
      ]);
      if (workoutsRes?.workouts) setWorkouts(workoutsRes.workouts);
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

  const handleSaveWorkout = async (e) => {
    e.preventDefault();

    const res = await fitnessApi.createWorkout({
      date: todayStr,
      type: workoutType,
      durationMinutes: Number(workoutMinutes),
      intensity,
      waterLiters: Number(waterLiters),
      steps: Number(steps),
      notes,
    });

    if (res?.success) {
      addToast(`Recorded ${workoutMinutes}m of ${workoutType}! +110 XP`, 'success');
      addXp(110, `Workout: ${workoutType}`);
      setNotes('');
      loadData();
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}
    }
  };

  const handleDeleteWorkout = async (id) => {
    await fitnessApi.deleteWorkout(id);
    addToast('Workout record removed', 'info');
    loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Fitness"
        subtitle="Track exercise, hydration, and daily movement."
        actions={<Chip>Workout target: {targetWorkout}m / day</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Workout duration"
          value={workoutMinutes}
          unit="min"
          icon={Dumbbell}
          description={`Target: ${targetWorkout}m`}
          adornment={<ProgressRing progress={workoutProgress} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Hydration"
          value={waterLiters}
          unit="L"
          icon={Droplets}
          description={`Target: ${targetWater}L`}
          adornment={<ProgressRing progress={waterProgress} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Daily steps"
          value={steps.toLocaleString()}
          icon={Footprints}
          description={`Target: ${targetSteps.toLocaleString()}`}
          adornment={<ProgressRing progress={stepsProgress} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Active streak"
          value={stats?.currentStreak ?? 1}
          unit="days"
          icon={Flame}
          description="Physical consistency"
        />
      </div>

      {/* ─── Main Grid: Form (Left) & Breakdown / Workouts (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Fitness Form */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Physical Session & Hydration" telemetryTag="// LOG_ACTIVITY" glow="cyan">
            <form onSubmit={handleSaveWorkout} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Training Discipline</label>
                  <select
                    value={workoutType}
                    onChange={(e) => setWorkoutType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  >
                    {WORKOUT_TYPES.map((t) => (
                      <option key={t} value={t} className="bg-surface-elevated text-text">{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Intensity Level</label>
                  <select
                    value={intensity}
                    onChange={(e) => setIntensity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  >
                    {INTENSITIES.map((i) => (
                      <option key={i} value={i} className="bg-surface-elevated text-text">{i.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted">Workout Duration</span>
                  <span className="text-primary font-bold">{workoutMinutes} minutes</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="150"
                  step="5"
                  value={workoutMinutes}
                  onChange={(e) => setWorkoutMinutes(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Water Intake (Liters)</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWaterLiters((w) => Math.max(0.5, Number((w - 0.25).toFixed(2))))}
                      className="p-2.5 rounded-xl border border-border bg-surface text-muted hover:border-primary hover:text-text transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={waterLiters}
                      onChange={(e) => setWaterLiters(Number(e.target.value))}
                      className="w-full text-center px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setWaterLiters((w) => Number((w + 0.25).toFixed(2)))}
                      className="p-2.5 rounded-xl border border-border bg-surface text-muted hover:border-primary hover:text-text transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Daily Step Count</label>
                  <input
                    type="number"
                    step="500"
                    min="0"
                    max="50000"
                    value={steps}
                    onChange={(e) => setSteps(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Training Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Upper body compound lifts, heart rate average 142 bpm"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Record Health Telemetry (+110 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* Workouts History */}
          <HudPanel title="Recent Workout Telemetry" telemetryTag="// WORKOUT_HISTORY" glow="cyan">
            {workouts.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No workouts recorded yet. Log your first session above!
              </div>
            ) : (
              <div className="space-y-3">
                {workouts.slice(0, 6).map((w) => (
                  <div key={w.id || w._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-good/10 text-good">
                        <Dumbbell className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{w.type}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-good/40 text-good">
                            {w.durationMinutes}m ({w.intensity} intensity)
                          </span>
                          {w.steps > 0 && (
                            <span className="text-[10px] text-muted">
                              {w.steps.toLocaleString()} steps
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {w.date} {w.waterLiters ? `• ${w.waterLiters}L water` : ''} {w.notes ? `• "${w.notes}"` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteWorkout(w.id || w._id)}
                        className="p-1.5 rounded-lg text-muted hover:text-bad hover:bg-bad/10 transition-colors"
                        title="Delete Workout"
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

        {/* Right Col: Workout Breakdown */}
        <div className="space-y-6">
          {stats?.typeBreakdown && stats.typeBreakdown.length > 0 && (
            <HudPanel title="Discipline Distribution" telemetryTag="// TYPE_SPLIT" glow="violet">
              <div className="space-y-2.5">
                {stats.typeBreakdown.map((item) => (
                  <div key={item.type} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-text">{item.type}</span>
                      <span className="text-secondary font-bold">{item.count} sessions</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${Math.min(100, Math.round((item.count / Math.max(stats.totalWorkouts || 1, 1)) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </HudPanel>
          )}

          <HudPanel title="Biological Optimization" telemetryTag="// RECOVERY_PROTOCOL" glow="cyan">
            <div className="space-y-2 text-xs font-mono text-muted leading-relaxed">
              <p>
                Adequate hydration (<span className="text-text font-bold">2.5L+</span>) and 45 minutes of moderate-to-high aerobic conditioning stimulates brain-derived neurotrophic factor (BDNF), boosting cognitive retention in your subsequent study sessions.
              </p>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
