import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Slider from '../ui/Slider';
import { useLifeOS } from '../../context/LifeOSContext';
import { createLog } from '../../api/client';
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

  const [date] = useState(new Date().toISOString().slice(0, 10));
  const [studyHours, setStudyHours] = useState(2.5);
  const [codingHours, setCodingHours] = useState(2.0);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [workoutMinutes, setWorkoutMinutes] = useState(30);
  const [mood, setMood] = useState(8);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Live estimated score preview
  const estimatedBreakdown = calculateLifeScoreBreakdown(
    {
      studyHours,
      codingHours,
      sleepHours,
      workoutMinutes,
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
        studyHours,
        codingHours,
        sleepHours,
        workoutMinutes,
        waterIntake: 2.2,
        tasksPlanned: 5,
        tasksCompleted: 4,
        gamingMinutes: 60,
        socialMediaMinutes: 45,
        youtubeMinutes: 30,
        totalSpending: 250,
        mood,
        notes,
      });

      addToast('Daily check-in logged successfully!', 'success');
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
      addToast(err.response?.data?.message || 'Check-in saved locally in demo mode.', 'info');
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
      description={`Record today’s essentials for ${date}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        {/* Estimated Score Live Badge */}
        <div className="flex items-center justify-between p-3 rounded-2xl glass-panel bg-primary/10 border-primary/20">
          <span className="text-xs font-medium text-text">Est. Today&apos;s Life Score</span>
          <span className="text-xl font-bold font-mono text-primary">
            {estimatedBreakdown.lifeScore} / 100
          </span>
        </div>

        {/* Mood Selector */}
        <div>
          <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">
            Energy & Mood
          </label>
          <div className="grid grid-cols-6 gap-1.5">
            {moods.map((m) => (
              <button
                key={m.val}
                type="button"
                onClick={() => setMood(m.val)}
                className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                  mood === m.val
                    ? 'border-primary bg-primary/20 text-white scale-105'
                    : 'border-border bg-surface text-muted hover:border-border-strong'
                }`}
              >
                <span className="text-lg">{m.emoji}</span>
                <span className="text-[9px] mt-1 font-medium truncate w-full">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <Slider
          label="Study Hours"
          value={studyHours}
          min={0}
          max={8}
          step={0.5}
          unit="hrs"
          onChange={setStudyHours}
        />

        <Slider
          label="Coding Hours"
          value={codingHours}
          min={0}
          max={8}
          step={0.5}
          unit="hrs"
          onChange={setCodingHours}
        />

        <Slider
          label="Sleep Hours"
          value={sleepHours}
          min={3}
          max={12}
          step={0.5}
          unit="hrs"
          onChange={setSleepHours}
        />

        <Slider
          label="Workout"
          value={workoutMinutes}
          min={0}
          max={90}
          step={5}
          unit="min"
          onChange={setWorkoutMinutes}
        />

        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Daily Reflection Note (optional)
          </label>
          <input
            type="text"
            placeholder="What went well today? What was distracting?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-surface text-text outline-none focus:border-primary"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2.5">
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
            Save & Earn +150 XP
          </Button>
        </div>
      </form>
    </Modal>
  );
}
