import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  CalendarCheck2,
  Target,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  Sparkles,
  Trophy,
  Settings,
  Sun,
  Moon,
  LogOut,
  X,
  PlusCircle,
  Terminal,
  Zap,
  Volume2,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { usePerformance } from '../../context/PerformanceContext';
import { useSound } from '../../context/SoundContext';
import { useAuth } from '../../context/AuthContext';

export default function CommandPalette() {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, setIsQuickLogOpen } = useLifeOS();
  const { theme, toggleTheme } = useTheme();
  const { performanceMode, togglePerformanceMode } = usePerformance();
  const { soundEnabled, toggleSound } = useSound();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  // Global Ctrl/Cmd + K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setIsCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const items = [
    { id: 'dash', label: 'Overview Dashboard', category: 'Navigation', icon: LayoutDashboard, action: () => navigate('/dashboard') },
    { id: 'study', label: 'Study & Academics Tracker', category: 'Domain Tracker', icon: CalendarDays, action: () => navigate('/study') },
    { id: 'coding', label: 'Coding & Software Engineering', category: 'Domain Tracker', icon: Terminal, action: () => navigate('/coding') },
    { id: 'sleep', label: 'Sleep & Circadian Rhythm', category: 'Domain Tracker', icon: Zap, action: () => navigate('/sleep') },
    { id: 'expenses', label: 'Expense & Capital Flow', category: 'Domain Tracker', icon: PlusCircle, action: () => navigate('/expenses') },
    { id: 'screen-time', label: 'Screen Time & Digital Discipline', category: 'Domain Tracker', icon: BarChart3, action: () => navigate('/screen-time') },
    { id: 'fitness', label: 'Fitness, Movement & Hydration', category: 'Domain Tracker', icon: Zap, action: () => navigate('/fitness') },
    { id: 'log', label: 'Log Today’s Telemetry (Check-In)', category: 'Quick Action', icon: PlusCircle, action: () => setIsQuickLogOpen(true) },
    { id: 'daily-log', label: 'Open Daily Log Console', category: 'Navigation', icon: CalendarCheck2, action: () => navigate('/daily-log') },
    { id: 'plan', label: 'Time-Blocked Radar Schedule', category: 'Quick Action', icon: CalendarDays, action: () => navigate('/daily-plan') },
    { id: 'future', label: 'Simulate Future You (Time Tunnel)', category: 'Signature Feature', icon: Sparkles, action: () => navigate('/future-you') },
    { id: 'coach', label: 'Ask AI Hologram Coach', category: 'Navigation', icon: BrainCircuit, action: () => navigate('/ai-coach') },
    { id: 'goals', label: 'Goal Constellation Star-Map', category: 'Navigation', icon: Target, action: () => navigate('/goals') },
    { id: 'analytics', label: 'Mission Telemetry Analytics', category: 'Navigation', icon: BarChart3, action: () => navigate('/analytics') },
    { id: 'achieve', label: 'RPG Character Sheet & Badges', category: 'Navigation', icon: Trophy, action: () => navigate('/achievements') },
    { id: 'terminal', label: 'Open Embedded Terminal (or press `)', category: 'Developer Tool', icon: Terminal, action: () => window.dispatchEvent(new KeyboardEvent('keydown', { key: '`' })) },
    { id: 'perf', label: `Toggle Performance Mode (${performanceMode ? 'Currently Active' : 'Off'})`, category: 'Preference', icon: Zap, action: () => togglePerformanceMode() },
    { id: 'sound', label: `Toggle Sound FX (${soundEnabled ? 'Enabled' : 'Muted'})`, category: 'Preference', icon: Volume2, action: () => toggleSound() },
    { id: 'theme', label: `Toggle Theme (${theme === 'dark' ? 'Light Hologram' : 'Dark Cockpit'})`, category: 'Preference', icon: theme === 'dark' ? Sun : Moon, action: () => toggleTheme() },
    { id: 'settings', label: 'Account & Target Calibration', category: 'Navigation', icon: Settings, action: () => navigate('/settings') },
    { id: 'logout', label: 'Sign Out', category: 'Account', icon: LogOut, action: () => { logout(); navigate('/login'); } },
  ];

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (action) => {
    setIsCommandPaletteOpen(false);
    setQuery('');
    action();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 select-none">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md"
        onClick={() => setIsCommandPaletteOpen(false)}
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-card border border-border bg-surface animate-in zoom-in-95 duration-150">
        {/* Corner HUD Brackets */}
        <span className="absolute -top-[1px] -left-[1px] h-3 w-3 border-t-2 border-l-2 border-primary" />
        <span className="absolute -top-[1px] -right-[1px] h-3 w-3 border-t-2 border-r-2 border-primary" />
        <span className="absolute -bottom-[1px] -left-[1px] h-3 w-3 border-b-2 border-l-2 border-primary" />
        <span className="absolute -bottom-[1px] -right-[1px] h-3 w-3 border-b-2 border-r-2 border-primary" />

        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/80">
          <Search className="h-4 w-4 text-primary shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command, page, or action... (Esc to dismiss)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-xs font-mono text-text placeholder:text-muted outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-muted hover:text-text">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1 font-mono text-xs">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-muted">
              No matching command vectors found.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.action)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-primary/10 hover:border-primary/40 border border-transparent transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-surface border border-border group-hover:border-primary/50 text-muted group-hover:text-primary transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-tech text-sm font-semibold text-text group-hover:text-primary transition-colors">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted uppercase font-bold">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-border/60 bg-surface/40 flex justify-between items-center text-[10px] font-mono text-muted">
          <span>Navigate with mouse or keyboard</span>
          <span>[Ctrl+K to toggle]</span>
        </div>
      </div>
    </div>
  );
}
