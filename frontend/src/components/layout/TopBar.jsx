import React from 'react';
import { useLocation } from 'react-router-dom';
import { Flame, Menu, Plus, Search } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import DemoModeBadge from '../common/DemoModeBadge';
import AvatarMenu from './AvatarMenu';

const pageTitles = {
  '/': 'Overview',
  '/dashboard': 'Overview',
  '/study': 'Study',
  '/coding': 'Coding',
  '/sleep': 'Sleep',
  '/expenses': 'Expenses',
  '/screen-time': 'Screen time',
  '/fitness': 'Fitness',
  '/goals': 'Goals & habits',
  '/daily-plan': 'Daily plan',
  '/daily-log': 'Daily telemetry',
  '/analytics': 'Analytics',
  '/ai-coach': 'AI Coach',
  '/future-you': 'Future You',
  '/achievements': 'Achievements',
  '/settings': 'Settings',
};

export default function TopBar({ onOpenSidebar, isMatrixActive, setIsMatrixActive }) {
  const location = useLocation();
  const { streak, level, currentLevelXp, levelProgress, setIsQuickLogOpen, setIsCommandPaletteOpen } =
    useLifeOS();
  const title = pageTitles[location.pathname] || 'LifeOS';

  return (
    <header className="sticky top-0 z-30 grid h-16 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-b border-border bg-background px-3 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(220px,400px)_minmax(0,1fr)]">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="rounded-control p-2 text-muted hover:bg-surface-hover hover:text-text md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <p className="truncate font-heading text-lg font-semibold text-text" aria-current="page">{title}</p>
        <DemoModeBadge />
      </div>

      <button
        type="button"
        onClick={() => setIsCommandPaletteOpen(true)}
        aria-label="Search LifeOS"
        title="Search (Ctrl+K)"
        className="flex h-10 items-center justify-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-muted hover:bg-surface-hover hover:text-text focus-visible:outline-none md:justify-start"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 text-xs text-muted md:inline">
          Ctrl K
        </kbd>
      </button>

      <div className="flex items-center justify-end gap-2">
        <div
          tabIndex={0}
          aria-label={`${streak}-day streak, level ${level}`}
          className="group relative flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-2.5 text-sm text-text"
        >
          <Flame className="h-4 w-4 text-primary" />
          <span className="tabular-nums">{streak}</span>
          <span className="text-muted" aria-hidden="true">·</span>
          <span className="text-muted">L{level}</span>
          <div className="pointer-events-none absolute right-0 top-full z-40 mt-2 hidden w-48 rounded-control border border-border bg-surface p-3 group-hover:block group-focus:block">
            <div className="flex justify-between text-xs text-muted">
              <span>Level {level}</span>
              <span className="tabular-nums">{currentLevelXp}/500 XP</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-hover">
              <div className="h-full rounded-full bg-primary" style={{ width: `${levelProgress}%` }} />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsQuickLogOpen(true)}
          className="flex h-10 items-center gap-2 rounded-control bg-primary px-3 text-sm font-semibold text-accent-contrast hover:bg-primary-hover focus-visible:outline-none sm:px-4"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Log today</span>
          <span className="sm:hidden">Log</span>
        </button>

        <AvatarMenu isMatrixActive={isMatrixActive} setIsMatrixActive={setIsMatrixActive} />
      </div>
    </header>
  );
}
