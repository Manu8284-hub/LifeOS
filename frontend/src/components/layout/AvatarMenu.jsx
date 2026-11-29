import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Moon,
  Settings,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  Terminal,
  Binary,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePerformance } from '../../context/PerformanceContext';
import { useSound } from '../../context/SoundContext';
import { useTheme } from '../../context/ThemeContext';
import DemoModeBadge from '../common/DemoModeBadge';

const menuLinks = [
  { label: 'Daily telemetry', path: '/daily-log', icon: CalendarDays },
  { label: 'Achievements', path: '/achievements', icon: Trophy },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export default function AvatarMenu({ isMatrixActive, setIsMatrixActive }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const { user, demoMode, enterDemoMode, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { performanceMode, togglePerformanceMode } = usePerformance();
  const { soundEnabled, toggleSound } = useSound();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSignOut = () => {
    setIsOpen(false);
    logout();
    navigate('/login');
  };

  const openTerminal = () => {
    setIsOpen(false);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '`' }));
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-2.5 text-text hover:bg-surface-hover focus-visible:outline-none"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
          {user?.name?.trim()?.[0]?.toUpperCase() || 'U'}
        </span>
        <ChevronDown className="h-4 w-4 text-muted" />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Account and preferences"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-card border border-border bg-surface p-2 text-sm text-text"
        >
          <div className="flex items-center gap-3 border-b border-border px-3 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
              {user?.name?.trim()?.[0]?.toUpperCase() || 'U'}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.name || 'Your account'}</p>
              <p className="truncate text-xs text-muted">{user?.email || ''}</p>
            </div>
          </div>

          <div className="border-b border-border py-2">
            {menuLinks.map(({ label, path, icon: Icon }) => (
              <Link
                key={path}
                role="menuitem"
                to={path}
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-control px-3 text-muted hover:bg-surface-hover hover:text-text"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>

          <div className="border-b border-border py-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => toggleTheme()}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              Switch to {theme === 'dark' ? 'light' : 'dark'} theme
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={toggleSound}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              {soundEnabled ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            </button>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={performanceMode}
              onClick={togglePerformanceMode}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              <Zap className="h-4 w-4" />
              {performanceMode ? 'FX reduced' : 'FX full'}
              {performanceMode && <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />}
            </button>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={isMatrixActive}
              onClick={() => setIsMatrixActive((active) => !active)}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              <Binary className="h-4 w-4" />
              Matrix FX
              {isMatrixActive && <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={openTerminal}
              className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              <Terminal className="h-4 w-4" />
              CLI
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
            <span className="text-xs text-muted">Demo mode</span>
            {demoMode ? (
              <DemoModeBadge />
            ) : (
              <button
                type="button"
                onClick={() => {
                  enterDemoMode();
                  setIsOpen(false);
                }}
                className="rounded-control px-2.5 py-1 text-xs text-primary hover:bg-primary/10"
              >
                Enter demo
              </button>
            )}
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-muted hover:bg-surface-hover hover:text-text"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
