import React from 'react';
import { Flame, Sun, Moon, Search, Plus, Zap, Volume2, VolumeX } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { usePerformance } from '../../context/PerformanceContext';
import { useSound } from '../../context/SoundContext';
import DemoModeBadge from '../common/DemoModeBadge';

export default function TopBar() {
  const { streak, level, currentLevelXp, levelProgress, setIsQuickLogOpen, setIsCommandPaletteOpen } = useLifeOS();
  const { theme, toggleTheme } = useTheme();
  const { performanceMode, togglePerformanceMode } = usePerformance();
  const { soundEnabled, toggleSound } = useSound();

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const [liveTime, setLiveTime] = React.useState(() => new Date().toLocaleTimeString('en-US', { hour12: false }));

  React.useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 w-full border-b border-border bg-surface-elevated/70 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Date, Live HUD Clock & Command Palette */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold font-tech uppercase tracking-wider text-text">{todayStr}</span>
            <span className="font-mono text-xs text-primary font-bold px-1.5 py-0.2 rounded bg-primary/10 border border-primary/20">
              {liveTime}
            </span>
          </div>
          <span className="text-[10px] font-mono text-muted tracking-wide flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-good animate-pulse" />
            SYS.ONLINE // COCKPIT_HUD
          </span>
        </div>

        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-surface text-muted hover:text-text hover:border-border-strong text-xs transition-colors"
          title="Open Command Palette (Ctrl+K)"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Command Palette</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[10px]">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Gamification XP, Streak, Theme, Demo badge, Quick Log */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Persistent Demo Badge */}
        <DemoModeBadge />

        {/* Streak Flame */}
        <div
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm/10 border border-warm/25 text-warm"
          title={`${streak}-day daily habit logging streak!`}
        >
          <Flame className="h-4 w-4 fill-warm text-warm animate-pulse" />
          <span className="font-mono text-xs font-bold">{streak}</span>
          <span className="hidden sm:inline text-[11px] font-medium opacity-80">days</span>
        </div>

        {/* XP & Level progress */}
        <div className="hidden md:flex items-center gap-2.5 px-3 py-1 rounded-2xl glass-panel bg-surface/40">
          <div className="flex items-center gap-1 text-xs font-bold text-primary font-mono">
            <span>LVL</span>
            <span className="px-1.5 py-0.2 rounded-md bg-primary/20 text-primary">{level}</span>
          </div>

          <div className="w-20 flex flex-col gap-1">
            <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
          <span className="text-[10px] font-mono text-muted">{currentLevelXp}/500</span>
        </div>

        {/* Performance Mode Switcher */}
        <button
          onClick={togglePerformanceMode}
          className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
            performanceMode
              ? 'bg-good/15 border-good/40 text-good'
              : 'bg-surface text-muted hover:text-text border-border'
          }`}
          title={performanceMode ? 'Performance Mode Active: FX Reduced for Max FPS' : 'Click to enable Low-Power Performance Mode'}
          aria-label="Toggle Performance Mode"
        >
          <Zap className={`h-3.5 w-3.5 ${performanceMode ? 'text-good fill-good' : 'opacity-60'}`} />
          <span className="hidden lg:inline text-[11px] font-bold">
            {performanceMode ? 'PERF.ON' : 'FX.FULL'}
          </span>
        </button>

        {/* Sound FX Switcher */}
        <button
          onClick={toggleSound}
          className={`p-2 rounded-xl border text-xs transition-all ${
            soundEnabled
              ? 'bg-primary/15 border-primary/40 text-primary shadow-[0_0_10px_rgba(0,229,255,0.3)]'
              : 'bg-surface text-muted hover:text-text border-border'
          }`}
          title={soundEnabled ? 'Holographic Sound FX: Active' : 'Sound FX: Muted (Click to enable)'}
          aria-label="Toggle Sound Effects"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-primary" />
          ) : (
            <VolumeX className="h-4 w-4 opacity-50" />
          )}
        </button>

        {/* Theme Toggle with Circular Reveal Animation */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-muted hover:text-text hover:bg-surface border border-transparent hover:border-border transition-colors"
          aria-label="Toggle dark/light theme"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-warm" />
          ) : (
            <Moon className="h-4 w-4 text-primary" />
          )}
        </button>

        {/* Quick Log Action */}
        <button
          onClick={() => setIsQuickLogOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-glow hover:scale-105 transition-all active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Log Today</span>
        </button>
      </div>
    </header>
  );
}
