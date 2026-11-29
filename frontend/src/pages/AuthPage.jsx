import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import AuroraBackground from '../components/common/AuroraBackground';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: 'demo@lifeos.ai',
    password: 'demo123',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, loginWithGoogle, register, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          dailyStudyTarget: 2.5,
          codingTarget: 2.5,
          sleepTarget: 8,
          workoutTarget: 45,
          financialSavingTarget: 2000,
        });
      }
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your details or use demo mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueDemo = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle(credential);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuroraBackground>
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 rounded-3xl overflow-hidden glass-panel bg-surface-elevated/85 border-border-strong shadow-2xl">
          {/* Left: Futuristic Visual & Value Prop */}
          <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-primary/15 via-transparent to-secondary/10 border-r border-border relative overflow-hidden">
            <div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary via-purple-500 to-secondary flex items-center justify-center font-bold text-white shadow-glow">
                  <span className="font-heading text-lg">L</span>
                </div>
                <span className="text-xl font-bold font-heading text-text">
                  LifeOS <span className="text-xs px-2 py-0.5 rounded-md bg-primary/20 text-primary font-mono">AI</span>
                </span>
              </div>

              <div className="mt-16">
                <span className="text-xs font-mono uppercase tracking-widest text-secondary font-semibold">
                  Personal Operating System
                </span>
                <h2 className="text-3xl font-bold font-heading text-text mt-3 leading-tight">
                  Calm command over your daily habits, scores, and future self.
                </h2>
                <p className="text-sm text-muted mt-4 leading-relaxed">
                  Join professionals and students turning raw lifestyle inputs into quantifiable progress.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-8 border-t border-border/60">
              <div className="flex items-center gap-2.5 text-xs text-text">
                <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                <span>Life score engine with 7 sub-score vectors</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-text">
                <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                <span>AI behavioral coach & daily time-block planner</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-text">
                <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                <span>Multi-horizon &quot;Future You&quot; simulation engine</span>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="p-8 sm:p-12 flex flex-col justify-center">
            {/* Mode Switcher */}
            <div className="flex p-1 rounded-2xl bg-surface border border-border mb-8">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                  mode === 'login'
                    ? 'bg-primary text-white shadow-glow'
                    : 'text-muted hover:text-text'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                  mode === 'register'
                    ? 'bg-primary text-white shadow-glow'
                    : 'text-muted hover:text-text'
                }`}
              >
                Create Account
              </button>
            </div>

            <div>
              <h3 className="text-2xl font-bold font-heading text-text">
                {mode === 'login' ? 'Welcome back' : 'Start your LifeOS journey'}
              </h3>
              <p className="text-xs text-muted mt-1.5">
                {mode === 'login'
                  ? 'Access your daily logs, analytics, and projections.'
                  : 'Calibrate your daily targets in less than 2 minutes.'}
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-danger/10 border border-danger/30 text-xs text-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Mehta"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-text placeholder:text-muted outline-none focus:border-primary transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-text placeholder:text-muted outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm text-text placeholder:text-muted outline-none focus:border-primary transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-2"
              >
                {mode === 'login' ? 'Sign in to LifeOS' : 'Create Account'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-border" />
              <span>or continue with</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <GoogleSignInButton onCredential={handleGoogleCredential} disabled={loading} />

            <div className="mt-6 pt-6 border-t border-border flex flex-col gap-3">
              <Button
                variant="outline"
                onClick={handleContinueDemo}
                className="w-full text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-secondary" />
                <span>Continue instantly in Demo Mode</span>
              </Button>

              <div className="text-center">
                <Link to="/" className="text-xs text-muted hover:text-text transition-colors">
                  ← Back to landing page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
}
