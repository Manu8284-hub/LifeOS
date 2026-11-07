import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  Target,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  Sparkles,
  Trophy,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useEasterEgg from '../../hooks/useEasterEgg';
import ScrambleText from '../hud/ScrambleText';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Daily Log', path: '/daily-log', icon: CalendarCheck2 },
  { label: 'Goals', path: '/goals', icon: Target },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'AI Coach', path: '/ai-coach', icon: BrainCircuit },
  { label: 'Daily Plan', path: '/daily-plan', icon: CalendarDays },
  { label: 'Future You', path: '/future-you', icon: Sparkles, highlight: true },
  { label: 'Achievements', path: '/achievements', icon: Trophy },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export default function DesktopSidebar({ isCollapsed, setIsCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { onLogoClick } = useEasterEgg();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`hidden lg:flex flex-col sticky top-0 h-screen transition-all duration-300 z-30 shrink-0 border-r border-border bg-surface-elevated/40 backdrop-blur-xl ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-20 px-4 border-b border-border/60">
        <div
          onClick={onLogoClick}
          className="flex items-center gap-3 cursor-pointer group select-none"
          title="Click 7 times for a surprise"
        >
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary via-purple-500 to-secondary flex items-center justify-center font-bold text-white shadow-glow group-hover:scale-105 transition-transform shrink-0">
            <span className="font-heading text-lg">L</span>
          </div>

          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-base font-bold font-hud text-text tracking-wider flex items-center gap-1.5">
                LifeOS <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-primary/20 text-primary font-mono font-bold border border-primary/30">HUD</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-primary/70 font-mono">
                <ScrambleText text="COCKPIT.v2.4" speed={35} />
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface border border-transparent hover:border-border transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 select-none ${
                  isActive
                    ? 'bg-primary/15 text-primary border border-primary/30 shadow-[0_0_20px_-3px_rgba(124,108,255,0.25)]'
                    : 'text-muted hover:text-text hover:bg-surface border border-transparent'
                }`
              }
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                  item.highlight ? 'text-secondary' : ''
                }`}
              />

              {!isCollapsed && (
                <span className="truncate">{item.label}</span>
              )}

              {item.highlight && !isCollapsed && (
                <span className="ml-auto text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/25">
                  AI
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-border/60">
        <div className={`p-2.5 rounded-2xl glass-panel bg-surface/60 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <div className="flex items-center gap-2.5 truncate mr-2">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-secondary/40 to-primary/40 flex items-center justify-center font-bold text-xs text-text border border-white/10 shrink-0">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="truncate">
                <div className="text-xs font-semibold text-text truncate">{user?.name || 'Guest User'}</div>
                <div className="text-[10px] text-muted truncate">{user?.email || 'demo@lifeos.ai'}</div>
              </div>
            </div>
          )}

          <button
            onClick={handleSignOut}
            className="p-2 rounded-xl text-muted hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
