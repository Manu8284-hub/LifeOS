import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  Target,
  BrainCircuit,
  Menu,
  BarChart3,
  CalendarDays,
  Sparkles,
  Trophy,
  Settings,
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

  const moreItems = [
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Daily Plan', path: '/daily-plan', icon: CalendarDays },
    { label: 'Future You', path: '/future-you', icon: Sparkles, badge: 'AI' },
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
          to="/daily-log"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <CalendarCheck2 className="h-5 w-5" />
          <span>Log</span>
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
          to="/goals"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <Target className="h-5 w-5" />
          <span>Goals</span>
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
        <div className="lg:hidden fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMoreOpen(false)}
          />

          <div className="fixed inset-x-0 bottom-0 glass-panel bg-surface-elevated/95 border-t border-border-strong rounded-t-3xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-250">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <span className="font-heading font-bold text-lg text-text">More Views & Tools</span>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {moreItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMoreOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-2xl glass-panel bg-surface/50 text-text hover:border-primary/40 text-sm font-medium"
                  >
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary/15 text-secondary">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-danger/30 text-danger bg-danger/5 hover:bg-danger/10 text-sm font-medium"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
