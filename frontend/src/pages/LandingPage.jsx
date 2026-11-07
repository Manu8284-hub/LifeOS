import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  BrainCircuit,
  Target,
  BarChart3,
  Flame,
  CheckCircle2,
  Clock,
  Shield,
  Layers,
} from 'lucide-react';
import AuroraBackground from '../components/common/AuroraBackground';
import ProgressRing from '../components/ui/ProgressRing';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [demoScore, setDemoScore] = useState(84);
  const [activeTab, setActiveTab] = useState('coding');

  const handleDemoLaunch = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  const scorePresets = {
    coding: { score: 88, sub: 'Study 3.2h • Deep Work +24%', delta: '+12% this week', color: '#7C6CFF' },
    health: { score: 79, sub: 'Sleep 8.1h • Hydration 2.8L', delta: '+8% energy', color: '#2DE2C4' },
    focus: { score: 92, sub: 'Entertainment < 45m', delta: 'Peak flow state', color: '#38BDF8' },
  };

  return (
    <AuroraBackground>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-20 border-b border-border/50 bg-surface-elevated/40 backdrop-blur-xl px-6 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary via-purple-500 to-secondary flex items-center justify-center font-bold text-white shadow-glow">
            <span className="font-heading text-lg">L</span>
          </div>
          <span className="text-xl font-bold font-heading text-text tracking-tight">
            LifeOS <span className="text-xs px-2 py-0.5 rounded-md bg-primary/20 text-primary font-mono">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-medium text-muted hover:text-text transition-colors"
          >
            Sign in
          </Link>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDemoLaunch}
          >
            Launch Instant Demo
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 lg:px-12 pt-16 pb-24 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel bg-primary/10 border-primary/20 text-xs text-primary font-medium mb-6">
            <Sparkles className="h-3.5 w-3.5 text-secondary" />
            <span>The Calm Command Center for Your Life</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold font-heading text-text tracking-tight leading-[1.12]">
            Build a life you can <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-teal-300">predict</span>, then improve.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Turn your daily behavior data into meaningful insight, predictive coaching, and realistic &quot;Future You&quot; trajectory simulations.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/login?mode=register')}
              className="w-full sm:w-auto"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleDemoLaunch}
              className="w-full sm:w-auto"
            >
              <span>Explore Interactive Demo</span>
            </Button>
          </div>

          <div className="mt-8 flex items-center justify-center lg:justify-start gap-6 text-xs text-muted">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-secondary" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-primary" />
              <span>Offline-first demo ready</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Score Card */}
        <div className="w-full max-w-md lg:w-[460px]">
          <Card glow glowColor="primary" className="p-7 relative">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs uppercase font-mono tracking-widest text-muted">
                Live Life Score Engine
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/25">
                {scorePresets[activeTab].delta}
              </span>
            </div>

            <div className="flex flex-col items-center py-4">
              <ProgressRing
                value={scorePresets[activeTab].score}
                size={170}
                strokeWidth={12}
                color={scorePresets[activeTab].color}
                gradientId="heroRingGradient"
                gradientColors={[scorePresets[activeTab].color, '#9353D3']}
                sublabel="Life Score"
              />

              <div className="mt-5 text-center">
                <div className="text-sm font-semibold text-text">
                  {scorePresets[activeTab].sub}
                </div>
                <div className="text-xs text-muted mt-1">
                  Compound behavior modeling across 7 key lifestyle vectors
                </div>
              </div>
            </div>

            {/* Interactive preset selector */}
            <div className="mt-6 pt-5 border-t border-border grid grid-cols-3 gap-2">
              {Object.keys(scorePresets).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium capitalize transition-all ${
                    activeTab === tab
                      ? 'bg-primary/20 text-primary border border-primary/40 font-semibold'
                      : 'bg-surface text-muted hover:text-text border border-transparent'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="px-6 lg:px-12 py-20 max-w-7xl mx-auto border-t border-border/50">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-secondary font-semibold">
            Architected for Focus
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-text mt-2">
            Everything your day demands, in one calm place.
          </h2>
          <p className="text-muted text-sm sm:text-base mt-3">
            Replace chaotic spreadsheets, disparate habit apps, and guesswork with a single, synchronized intelligence system.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-text">Sub-Score Calibration</h3>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Real-time health, study, coding, focus, digital discipline, and financial velocity tracking mapped against custom target quotas.
            </p>
          </Card>

          <Card className="p-6">
            <div className="h-10 w-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center mb-4">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-text">&quot;Future You&quot; Projections</h3>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Diverging timeline simulation comparing status-quo continuation versus strategic habit shifts over 1-month to 5-year horizons.
            </p>
          </Card>

          <Card className="p-6">
            <div className="h-10 w-10 rounded-xl bg-warm/10 text-warm flex items-center justify-center mb-4">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-text">AI Behavioral Coaching</h3>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Synthesizes your weekly logs into actionable adjustments, daily schedule block optimization, and proactive habit recommendations.
            </p>
          </Card>
        </div>
      </section>

      {/* Signature &quot;Future You&quot; Timeline Preview */}
      <section className="px-6 lg:px-12 py-20 max-w-7xl mx-auto">
        <Card className="p-8 lg:p-12 border-primary/30 relative overflow-hidden bg-gradient-to-br from-surface to-surface-elevated/70">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-mono font-medium mb-4">
              <span>Signature Feature Preview</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold font-heading text-text">
              See the compound return of changing just 2 habits.
            </h3>
            <p className="text-sm text-muted mt-3 leading-relaxed">
              LifeOS models what happens if you swap 60 minutes of gaming for deep coding and add 45 minutes of consistent sleep.
            </p>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl glass-panel bg-surface/80 border-border">
              <span className="text-xs font-mono uppercase tracking-wider text-muted">
                Timeline A: If you continue as you are
              </span>
              <div className="mt-3 text-2xl font-bold font-mono text-danger">
                Score: 78 → 66
              </div>
              <p className="text-xs text-muted mt-2">
                Fatigue accumulates, placement readiness plateaus, and screen time slowly crowds out project velocity.
              </p>
            </div>

            <div className="p-5 rounded-2xl glass-panel bg-secondary/10 border-secondary/30">
              <span className="text-xs font-mono uppercase tracking-wider text-secondary font-semibold">
                Timeline B: If you optimize with LifeOS
              </span>
              <div className="mt-3 text-2xl font-bold font-mono text-secondary">
                Score: 78 → 89 (+11 pts)
              </div>
              <p className="text-xs text-secondary/90 mt-2">
                +38% coding mastery, sharp morning alertness, and top 5% placement interview readiness.
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <Button variant="secondary" onClick={handleDemoLaunch}>
              Test Future You Simulator in Demo
            </Button>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10 px-6 lg:px-12 text-center text-xs text-muted">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-heading font-semibold text-text">
            <span>LifeOS AI</span>
            <span className="text-muted font-normal">• Personal Operating System</span>
          </div>
          <div>
            Projections are behavioral estimates and not medical, financial, or guaranteed career advice.
          </div>
        </div>
      </footer>
    </AuroraBackground>
  );
}
