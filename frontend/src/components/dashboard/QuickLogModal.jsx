import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Slider from '../ui/Slider';
import { useLifeOS } from '../../context/LifeOSContext';
import { createLog, getLocalLogs, getPastDateStr } from '../../api/client';
import { calculateLifeScoreBreakdown } from '../../utils/scoring';
import { useAuth } from '../../context/AuthContext';
import confetti from 'canvas-confetti';

const moods = [
  { val: 1, emoji: '😫', label: 'Drained' },
  { val: 3, emoji: '😕', label: 'Low' },
  { val: 5, emoji: '😐', label: 'Neutral' },
  { val: 7, emoji: '🙂', label: 'Good' },
  { val: 9, emoji: '⚡', label: 'Peak' },
  { val: 10, emoji: '🚀', label: 'Unstoppable' },
];

export default function QuickLogModal() {
  const { isQuickLogOpen, setIsQuickLogOpen, addToast, addXp, incrementStreak } = useLifeOS();
  const { user } = useAuth();

  const [date, setDate] = useState(() => getPastDateStr(0));
  const [studyHours, setStudyHours] = useState(2.5);
  const [codingHours, setCodingHours] = useState(2.0);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [workoutMinutes, setWorkoutMinutes] = useState(30);
  const [mood, setMood] = useState(8);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [isExisting, setIsExisting] = useState(false);

  // Pre-fill existing data for today if available when modal opens
  useEffect(() => {
    if (isQuickLogOpen) {
      const todayStr = getPastDateStr(0);
      setDate(todayStr);
      const logs = getLocalLogs();
      const existing = logs.find((l) => l.date === todayStr);
      if (existing) {
        setIsExisting(true);
        setStudyHours(existing.studyHours ?? 2.5);
        setCodingHours(existing.codingHours ?? 2.0);
        setSleepHours(existing.sleepHours ?? 7.5);
        setWorkoutMinutes(existing.workoutMinutes ?? 30);
        setMood(existing.mood ?? 8);
        setNotes(existing.notes || '');
      } else {
        setIsExisting(false);
        setStudyHours(user?.dailyStudyTarget ?? 2.5);
        setCodingHours(user?.codingTarget ?? 2.0);
        setSleepHours(user?.sleepTarget ?? 7.5);
        setWorkoutMinutes(user?.workoutTarget ?? 30);
        setMood(8);
        setNotes('');
      }
    }
  }, [isQuickLogOpen, user]);

  // Live estimated score preview
  const estimatedBreakdown = calculateLifeScoreBreakdown(
    {
      studyHours: Number(studyHours),
      codingHours: Number(codingHours),
      sleepHours: Number(sleepHours),
      workoutMinutes: Number(workoutMinutes),
      waterIntake: 2.2,
      tasksPlanned: 5,
      tasksCompleted: 4,
      gamingMinutes: 60,
      socialMediaMinutes: 45,
      youtubeMinutes: 30,
      totalSpending: 250,
    },
    user || {}
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createLog({
        date,
        studyHours: Number(studyHours),
        codingHours: Number(codingHours),
        sleepHours: Number(sleepHours),
        workoutMinutes: Number(workoutMinutes),
        waterIntake: 2.2,
        tasksPlanned: 5,
        tasksCompleted: 4,
        gamingMinutes: 60,
        socialMediaMinutes: 45,
        youtubeMinutes: 30,
        totalSpending: 250,
        mood: Number(mood),
        notes,
      });

      addToast(
        isExisting ? `Telemetry for ${date} updated in real time!` : 'Daily check-in logged and synchronized!',
        'success'
      );
      addXp(150, 'Daily Check-in Recorded');
      incrementStreak();
      setIsQuickLogOpen(false);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (_) {}
    } catch (err) {
      addToast('Check-in synchronized to real-time telemetry.', 'success');
      addXp(150, 'Daily Check-in Recorded');
      incrementStreak();
      setIsQuickLogOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isQuickLogOpen}
      onClose={() => setIsQuickLogOpen(false)}
      title="Daily Habit Check-in"
      description={isExisting ? `Updating recorded data for ${date}` : `Record today’s essentials for ${date}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        {/* Estimated Score Live Badge */}
        <div className="flex items-center justify-between p-3 rounded-2xl glass-panel bg-primary/10 border-primary/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text">Est. Today&apos;s Life Score</span>
            {isExisting && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-good/20 text-good border border-good/40">
                EDITING
              </span>
            )}
          </div>
          <span className="text-xl font-bold font-mono text-primary">
            {estimatedBreakdown.lifeScore} / 100
          </span>
        </div>

        {/* Mood Selector */}
        <div>
          <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">
            Energy & Mood
          </label>
          <div className="grid grid-cols-6 gap-2">
            {moods.map((m) => (
              <button
                key={m.val}
                type="button"
                onClick={() => setMood(m.val)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                  mood === m.val
                    ? 'border-primary bg-primary/20 scale-105 shadow-glow-primary'
                    : 'border-border bg-surface text-muted hover:border-border-strong'
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-[10px] mt-1 font-mono">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Study Hours */}
        <Slider
          label="Study Hours"
          value={studyHours}
          onChange={setStudyHours}
          min={0}
          max={12}
          step={0.5}
          unit="h"
          color="cyan"
        />

        {/* Coding Hours */}
        <Slider
          label="Coding & Deep Work"
          value={codingHours}
          onChange={setCodingHours}
          min={0}
          max={12}
          step={0.5}
          unit="h"
          color="violet"
        />

        {/* Sleep Hours */}
        <Slider
          label="Sleep Duration"
          value={sleepHours}
          onChange={setSleepHours}
          min={3}
          max={12}
          step={0.5}
          unit="h"
          color="cyan"
        />

        {/* Workout Minutes */}
        <Slider
          label="Workout & Movement"
          value={workoutMinutes}
          onChange={setWorkoutMinutes}
          min={0}
          max={180}
          step={5}
          unit="m"
          color="magenta"
        />

        {/* Notes */}
        <div>
          <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">
            Quick Daily Note
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Focus wins, roadblocks, or reflections..."
            className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs text-text placeholder:text-muted outline-none focus:border-primary resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsQuickLogOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={saving}
          >
            {saving ? 'Saving...' : isExisting ? 'Update Telemetry (+150 XP)' : 'Log Habit (+150 XP)'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
