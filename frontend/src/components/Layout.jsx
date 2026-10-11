import { Link, useLocation } from 'react-router-dom';
import { BarChart3, BrainCircuit, CalendarDays, Goal, House, Sparkles, Trophy, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', path: '/', icon: House },
  { label: 'Daily Log', path: '/daily-log', icon: CalendarDays },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Future You', path: '/future-you', icon: Sparkles },
  { label: 'Goals', path: '/goals', icon: Goal },
  { label: 'AI Coach', path: '/ai-coach', icon: BrainCircuit },
  { label: 'Achievements', path: '/achievements', icon: Trophy },
  { label: 'Profile', path: '/profile', icon: UserCircle2 },
];

export default function Layout({ children }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-[1600px] gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="card-surface sticky top-6 overflow-hidden p-5">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500 font-bold text-white">L</div>
              <div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400">LifeOS</div>
                <div className="text-xl font-semibold text-white">AI</div>
              </div>
            </div>
            <div className="mb-6 rounded-xl border border-cyan-500/15 bg-gradient-to-r from-cyan-500/10 to-violet-500/10 p-3">
              <div className="text-sm font-medium text-white">{user?.name || 'Your account'}</div>
              <div className="mt-1 truncate text-xs text-slate-400">{user?.email || 'Sign in to personalize LifeOS'}</div>
            </div>

            <nav className="space-y-2">
              {navItems.map(({ label, path, icon: Icon }) => {
                const active = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium transition ${
                      active
                        ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200'
                        : 'border-transparent bg-slate-800/40 text-slate-300 hover:border-slate-600 hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <button onClick={logout} className="mt-6 w-full rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200">
              Sign out
            </button>
          </div>
        </aside>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
