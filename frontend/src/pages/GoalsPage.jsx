import React, { useState } from 'react';
import { X } from 'lucide-react';
import Card from '../components/ui/Card';
import PageHeader from '../components/ui/PageHeader';

const INITIAL_GOALS = [
  {
    id: 'goal-1',
    title: 'Ship the product spec',
    progress: 68,
    dueDate: 'due Friday',
    status: 'On track',
    milestones: [
      'Outline approved',
      'Draft sections 1 to 4',
      'Review with the team',
    ],
  },
  {
    id: 'goal-2',
    title: 'Run a 10k',
    progress: 40,
    dueDate: 'due 31 January',
    status: 'At risk',
    milestones: [
      'Run 5k without stopping',
      'Three runs a week for a month',
      'Do a 8k long run',
    ],
  },
  {
    id: 'goal-3',
    title: 'Save a three month buffer',
    progress: 55,
    dueDate: 'due 30 June',
    status: 'On track',
    milestones: [
      'Set up automatic transfers',
      'Cut two subscriptions',
      'Reach the first half',
    ],
  },
];

const INITIAL_HABITS = [
  {
    id: 'habit-1',
    name: 'Meditate 10 minutes',
    days: ['done', 'done', 'done', 'missed', 'done', 'done', 'done'],
    streak: '3 day streak',
  },
  {
    id: 'habit-2',
    name: 'Run',
    days: ['done', 'missed', 'done', 'missed', 'missed', 'done', 'upcoming'],
    streak: '1 day streak',
  },
  {
    id: 'habit-3',
    name: 'Read 20 minutes',
    days: ['missed', 'done', 'missed', 'missed', 'done', 'missed', 'missed'],
    streak: 'No streak',
  },
  {
    id: 'habit-4',
    name: 'No phone after 22:00',
    days: ['done', 'done', 'done', 'done', 'done', 'done', 'done'],
    streak: '9 day streak',
  },
  {
    id: 'habit-5',
    name: 'Drink water',
    days: ['done', 'done', 'missed', 'done', 'done', 'done', 'done'],
    streak: '4 day streak',
  },
];

const DAYS_HEADER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function GoalsPage() {
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appliedTip, setAppliedTip] = useState(false);

  // New goal modal state
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newProgress, setNewProgress] = useState(50);
  const [newStatus, setNewStatus] = useState('On track');
  const [m1, setM1] = useState('');
  const [m2, setM2] = useState('');
  const [m3, setM3] = useState('');

  const toggleHabitDay = (habitIndex, dayIndex) => {
    setHabits((prev) => {
      const next = [...prev];
      const habit = { ...next[habitIndex] };
      const currentDays = [...habit.days];
      const current = currentDays[dayIndex];

      let nextState = 'done';
      if (current === 'done') nextState = 'missed';
      else if (current === 'missed') nextState = 'upcoming';
      else nextState = 'done';

      currentDays[dayIndex] = nextState;
      habit.days = currentDays;
      next[habitIndex] = habit;
      return next;
    });
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newGoal = {
      id: `goal-${Date.now()}`,
      title: newTitle.trim(),
      progress: Number(newProgress) || 20,
      dueDate: newDueDate.trim() ? `due ${newDueDate.trim()}` : 'due this month',
      status: newStatus,
      milestones: [
        m1.trim() || 'Initial scope and requirements',
        m2.trim() || 'Milestone draft execution',
        m3.trim() || 'Team review and delivery',
      ],
    };

    setGoals((prev) => [...prev, newGoal]);
    setNewTitle('');
    setNewDueDate('');
    setNewProgress(50);
    setM1('');
    setM2('');
    setM3('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 antialiased">
        <PageHeader
          eyebrow="Plan"
          title="Goals & habits"
          subtitle="Keep your goals visible and build steady routines."
          actions={(
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-primary-hover focus-visible:outline-none"
            >
              New goal
            </button>
          )}
        />

        {/* ─── 2. Goal cards Grid (Exact layout from screenshot 1) ─── */}
        <section aria-labelledby="goals-grid-heading">
          <h2 id="goals-grid-heading" className="sr-only">Goals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {goals.map((goal) => {
              const isOnTrack = goal.status === 'On track';
              return (
                <Card
                  as="article"
                  key={goal.id}
                  className="flex flex-col justify-between p-6"
                >
                  <div>
                    {/* Title + Status Pill */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <h3 className="font-grotesk text-xl font-bold text-text leading-snug">
                        {goal.title}
                      </h3>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium shrink-0 ${
                          isOnTrack
                            ? 'bg-primary/10 text-primary'
                            : 'bg-surface-hover text-muted'
                        }`}
                      >
                        {goal.status}
                      </span>
                    </div>

                    {/* Percentage + Due Date */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="font-grotesk text-[36px] font-bold text-text leading-none">
                        {goal.progress}%
                      </span>
                      <span className="text-sm font-normal text-muted ml-1">
                        {goal.dueDate}
                      </span>
                    </div>

                    {/* Goal progress */}
                    <div className="h-2 w-full bg-surface-hover rounded-full overflow-hidden mb-6">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, goal.progress))}%` }}
                      />
                    </div>

                    {/* Milestone List (Clean, vertical, unadorned text lines) */}
                    <div className="space-y-1.5 text-sm text-text leading-relaxed">
                      {goal.milestones.map((m, idx) => (
                        <p key={idx} className="truncate">
                          {m}
                        </p>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ─── 3. Habit tracker card (Exact layout from screenshot 2) ─── */}
        <Card
          as="section"
          aria-labelledby="habits-table-heading"
          className="p-6"
        >
          {/* Header Row: Title & Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2
              id="habits-table-heading"
              className="font-grotesk text-xl md:text-[22px] font-bold text-text"
            >
              Habits this week
            </h2>

            {/* Legend: Done, Missed, Upcoming */}
            <div className="flex items-center gap-4 text-xs font-normal text-muted" aria-label="Habit status legend">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-[4px] bg-primary inline-block" aria-hidden="true" />
                <span>Done</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-[4px] bg-surface-hover inline-block" aria-hidden="true" />
                <span>Missed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-[4px] border border-dashed border-border bg-transparent inline-block" aria-hidden="true" />
                <span>Upcoming</span>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[660px]">
              {/* Day Labels Row: Mon Tue Wed Thu Fri Sat Sun */}
              <div className="grid grid-cols-[220px_repeat(7,44px)_110px] items-center gap-2.5 pb-3 px-1 text-xs font-medium text-muted">
                <span />
                {DAYS_HEADER.map((day) => (
                  <span key={day} className="text-center">
                    {day}
                  </span>
                ))}
                <span />
              </div>

              {/* Habit Rows */}
              <div className="divide-y divide-border">
                {habits.map((habit, habitIdx) => (
                  <div
                    key={habit.id}
                    className="grid grid-cols-[220px_repeat(7,44px)_110px] items-center gap-2.5 py-4 min-h-[56px]"
                  >
                    {/* Habit Name */}
                    <span className="text-sm font-medium text-text truncate pr-2">
                      {habit.name}
                    </span>

                    {/* 7 Days: Rounded Squares (36px tall, 40px wide) */}
                    {habit.days.map((status, dayIdx) => {
                      const dayName = DAYS_HEADER[dayIdx];
                      const statusLabel =
                        status === 'done' ? 'Done' : status === 'missed' ? 'Missed' : 'Upcoming';
                      const ariaText = `${dayName}: ${statusLabel}`;

                      let squareClasses = 'bg-primary';
                      if (status === 'missed') {
                        squareClasses = 'bg-surface-hover';
                      } else if (status === 'upcoming') {
                        squareClasses = 'border border-dashed border-border bg-transparent';
                      }

                      return (
                        <div key={dayIdx} className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => toggleHabitDay(habitIdx, dayIdx)}
                            aria-label={ariaText}
                            title={`${habit.name} on ${ariaText} (click to toggle)`}
                            className={`h-[34px] w-[38px] rounded-[7px] cursor-pointer transition-transform active:scale-95 ${squareClasses}`}
                          />
                        </div>
                      );
                    })}

                    {/* Streak Label on Right */}
                    <span
                      className={`text-xs text-right pr-1 whitespace-nowrap ${
                        habit.streak === 'No streak'
                          ? 'text-muted font-normal'
                          : 'text-primary font-semibold'
                      }`}
                    >
                      {habit.streak}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* ─── 4. Weekly review banner (Exact layout from screenshot 2) ─── */}
        <Card
          as="section"
          aria-labelledby="weekly-review-heading"
          className="flex flex-col justify-between gap-5 p-6 md:flex-row md:items-center"
        >
          <div className="space-y-1.5 max-w-2xl">
            <h2 id="weekly-review-heading" className="font-heading text-base font-semibold text-text">
              Weekly review
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Reading is your weakest habit this week. Moving it to right after dinner, when you are
              already sitting down, gives it the best chance.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAppliedTip(true)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-control border border-border px-5 text-sm font-medium text-text transition-colors hover:bg-surface-hover focus-visible:outline-none"
          >
            {appliedTip ? 'Change applied' : 'Apply this change'}
          </button>
        </Card>

      {/* ─── Modal: New Goal Creation ─── */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-card border border-border bg-surface p-6">
            <div className="flex items-center justify-between pb-3 mb-5 border-b border-border">
              <h3 id="modal-title" className="font-grotesk text-xl font-bold text-text">
                New goal
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-text transition-colors"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
                  Goal title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master TypeScript and System Design"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full min-h-11 rounded-control border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
                    Due date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 15 March"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full min-h-11 rounded-control border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full min-h-11 rounded-control border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="On track">On track</option>
                    <option value="At risk">At risk</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                    Current progress
                  </label>
                  <span className="text-xs font-bold text-primary font-grotesk">
                    {newProgress}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={newProgress}
                  onChange={(e) => setNewProgress(e.target.value)}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
                  Three key milestones
                </label>
                <input
                  type="text"
                  placeholder="Milestone 1"
                  value={m1}
                  onChange={(e) => setM1(e.target.value)}
                  className="w-full min-h-11 rounded-control border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
                <input
                  type="text"
                  placeholder="Milestone 2"
                  value={m2}
                  onChange={(e) => setM2(e.target.value)}
                  className="w-full min-h-11 rounded-control border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
                <input
                  type="text"
                  placeholder="Milestone 3"
                  value={m3}
                  onChange={(e) => setM3(e.target.value)}
                  className="w-full min-h-11 rounded-control border border-border bg-surface px-3 py-2 text-sm text-text outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-[10px] text-sm font-medium text-muted hover:text-text min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-control bg-primary px-5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-primary-hover focus-visible:outline-none"
                >
                  Create goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
