import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Code2,
  Moon,
  Wallet,
  Smartphone,
  Heart,
  Target,
  BrainCircuit,
  Menu,
  BarChart3,
  CalendarDays,
  Sparkles,
  Trophy,
  Settings,
  CalendarCheck2,
  LogOut,
  X,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLifeOS } from '../../context/LifeOSContext';

export default function MobileTabBar() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { logout } = useAuth();
  const { setIsQuickLogOpen } = useLifeOS();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    setIsMoreOpen(false);
    navigate('/login');
  };

  const allModules = [
    { label: 'Study', path: '/study', icon: GraduationCap },
    { label: 'Coding', path: '/coding', icon: Code2 },
    { label: 'Sleep', path: '/sleep', icon: Moon },
    { label: 'Expenses', path: '/expenses', icon: Wallet },
    { label: 'Screen Time', path: '/screen-time', icon: Smartphone },
    { label: 'Fitness', path: '/fitness', icon: Heart },
    { label: 'Goals & Habits', path: '/goals', icon: Target },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'AI Life Coach', path: '/ai-coach', icon: BrainCircuit, badge: 'AI' },
    { label: 'Future You', path: '/future-you', icon: Sparkles, badge: 'SIM' },
    { label: 'Daily Telemetry', path: '/daily-log', icon: CalendarCheck2 },
    { label: 'Daily Plan', path: '/daily-plan', icon: CalendarDays },
    { label: 'Achievements', path: '/achievements', icon: Trophy },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Bottom Tab Bar (Visible on < lg screens) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 h-16 z-40 border-t border-border bg-surface-elevated/95 backdrop-blur-xl px-2 flex items-center justify-around">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/study"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <GraduationCap className="h-5 w-5" />
          <span>Study</span>
        </NavLink>

        {/* Center Floating Quick-Log Button */}
        <button
          onClick={() => setIsQuickLogOpen(true)}
          className="-mt-5 h-12 w-12 rounded-full bg-gradient-to-tr from-primary to-secondary text-white shadow-glow flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Quick log"
        >
          <Plus className="h-6 w-6" />
        </button>

        <NavLink
          to="/coding"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <Code2 className="h-5 w-5" />
          <span>Code</span>
        </NavLink>

        <button
          onClick={() => setIsMoreOpen(true)}
          className="flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium text-muted hover:text-text transition-colors"
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* "More" Sheet Drawer */}
      {isMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsMoreOpen(false)}
          />

          <div className="relative glass-panel bg-surface-elevated/98 border-t border-border rounded-t-3xl p-5 space-y-4 max-h-[80vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <span className="font-hud font-bold text-text text-sm uppercase tracking-wider">
                LifeOS Command Modules
              </span>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1 rounded-lg text-muted hover:text-text"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {allModules.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 p-3 rounded-2xl border text-xs font-mono transition-all ${
                        isActive
                          ? 'border-primary/50 bg-primary/15 text-primary font-bold shadow-glow-primary'
                          : 'border-border/80 bg-surface/60 text-muted hover:text-text'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="pt-2 border-t border-border/60">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-accent/30 bg-accent/10 text-accent font-mono text-xs font-bold"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
