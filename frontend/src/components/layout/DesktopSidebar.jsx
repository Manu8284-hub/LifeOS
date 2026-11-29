import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BarChart3,
  BrainCircuit,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Code2,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Moon,
  Smartphone,
  Sparkles,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';

const navigationGroups = [
  {
    label: 'Overview',
    items: [{ label: 'Overview', path: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Track',
    items: [
      { label: 'Study', path: '/study', icon: GraduationCap },
      { label: 'Coding', path: '/coding', icon: Code2 },
      { label: 'Sleep', path: '/sleep', icon: Moon },
      { label: 'Expenses', path: '/expenses', icon: Wallet },
      { label: 'Screen time', path: '/screen-time', icon: Smartphone },
      { label: 'Fitness', path: '/fitness', icon: Heart },
    ],
  },
  {
    label: 'Plan',
    items: [
      { label: 'Goals & habits', path: '/goals', icon: Target },
      { label: 'Daily plan', path: '/daily-plan', icon: CalendarDays },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Analytics', path: '/analytics', icon: BarChart3 },
      { label: 'AI Coach', path: '/ai-coach', icon: BrainCircuit },
      { label: 'Future You', path: '/future-you', icon: Sparkles },
    ],
  },
];

export default function DesktopSidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
  onLogoClick,
}) {
  const { user } = useAuth();
  const { play } = useSound();
  const labelsClass = isMobileOpen ? 'inline' : isCollapsed ? 'hidden' : 'hidden lg:inline';

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}
      <aside
        className={`${
          isMobileOpen ? 'fixed inset-y-0 left-0 z-50 flex w-[248px]' : 'hidden'
        } h-screen flex-col border-r border-border bg-surface-elevated md:sticky md:top-0 md:z-30 md:flex md:w-16 md:shrink-0 lg:transition-[width] ${
          isCollapsed ? 'lg:w-16' : 'lg:w-[248px]'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-3">
          <Link
            to="/dashboard"
            onClick={() => {
              onLogoClick?.();
              setIsMobileOpen(false);
            }}
            className="flex min-w-0 items-center gap-3"
            aria-label="LifeOS overview"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary text-accent-contrast font-heading font-bold">
              L
            </span>
            <span className={`font-heading text-base font-semibold ${labelsClass}`}>LifeOS</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-control p-2 text-muted hover:bg-surface-hover hover:text-text md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-control p-2 text-muted hover:bg-surface-hover hover:text-text lg:flex"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label="Main navigation" className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          {navigationGroups.map((group) => (
            <section key={group.label} className="mb-3">
              <h2 className={`px-3 py-2 text-[11px] font-medium text-muted ${labelsClass}`}>
                {group.label}
              </h2>
              <div className="space-y-1">
                {group.items.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    title={isMobileOpen ? undefined : label}
                    onClick={() => {
                      play?.('tick');
                      setIsMobileOpen(false);
                    }}
                    className={({ isActive }) =>
                      `relative flex min-h-11 items-center gap-3 rounded-control border px-3 text-sm transition-colors ${
                        isActive
                          ? 'border-border bg-surface-hover text-text'
                          : 'border-transparent text-muted hover:bg-surface-hover hover:text-text'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-primary' : ''}`} />
                        <span className={`truncate ${labelsClass}`}>{label}</span>
                        {isActive && (
                          <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </section>
          ))}
        </nav>

        <div className="mt-auto shrink-0 border-t border-border p-3">
          <div className="flex min-h-11 items-center gap-3 rounded-control bg-surface-hover px-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {user?.name?.trim()?.[0]?.toUpperCase() || 'U'}
            </span>
            <div className={`min-w-0 ${labelsClass}`}>
              <p className="truncate text-sm font-medium text-text">{user?.name || 'Your account'}</p>
              <p className="truncate text-xs text-muted">{user?.email || 'LifeOS'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
