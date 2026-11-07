import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  BrainCircuit,
  Zap,
  Target,
  Moon,
  Clock,
  Flame,
} from 'lucide-react';
import AuroraBackground from '../components/common/AuroraBackground';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/client';
import { useLifeOS } from '../context/LifeOSContext';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUserProfile } = useAuth();
  const { addToast, addXp } = useLifeOS();

  const [step, setStep] = useState(1);
  const totalSteps = 4;
  const [isFinishing, setIsFinishing] = useState(false);

  // Calibration state
  const [improvementAreas, setImprovementAreas] = useState(['Coding & Career', 'Sleep Consistency']);
  const [dailyHabits, setDailyHabits] = useState({
    studyTarget: 2.5,
    codingTarget: 3.0,
    sleepTarget: 8.0,
    workoutTarget: 45,
  });
  const [primaryGoal, setPrimaryGoal] = useState('Crack Software Placement');
  const [coachTone, setCoachTone] = useState('Direct & Disciplined');

  const availableAreas = [
    { id: 'Coding & Career', icon: '💻', desc: 'Deep work & technical skill' },
    { id: 'Sleep Consistency', icon: '🌙', desc: 'Circadian rhythm & deep rest' },
    { id: 'Physical Fitness', icon: '🏋️', desc: 'Workouts & daily hydration' },
    { id: 'Digital Detox', icon: '📵', desc: 'Cut gaming & social fatigue' },
    { id: 'Financial Saving', icon: '💰', desc: 'Smarter discretionary spend' },
    { id: 'Academic Focus', icon: '📚', desc: 'Exam & DSA revision' },
  ];

  const coachTones = [
    { id: 'Direct & Disciplined', label: 'Direct & Disciplined', desc: 'No-nonsense accountability, clear targets, and blunt feedback.' },
    { id: 'Supportive Mentor', label: 'Supportive Mentor', desc: 'Encouraging, positive reinforcement with balanced steady pacing.' },
    { id: 'Analytical Strategist', label: 'Analytical Strategist', desc: 'Data-first breakdowns, correlation patterns, and mathematical insights.' },
  ];

  const toggleArea = (id) => {
    setImprovementAreas((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    setIsFinishing(true);
    try {
      await updateProfile({
        dailyStudyTarget: dailyHabits.studyTarget,
        codingTarget: dailyHabits.codingTarget,
        sleepTarget: dailyHabits.sleepTarget,
        workoutTarget: dailyHabits.workoutTarget,
      });
      updateUserProfile({
        dailyStudyTarget: dailyHabits.studyTarget,
        codingTarget: dailyHabits.codingTarget,
        sleepTarget: dailyHabits.sleepTarget,
        workoutTarget: dailyHabits.workoutTarget,
      });
    } catch (_) {}

    // Simulated calibration loader
    setTimeout(() => {
      addToast('LifeOS calibrated to your personal blueprint! +200 XP earned.', 'success');
      addXp(200, 'LifeOS Calibration Completed');
      navigate('/dashboard');
    }, 2200);
  };

  return (
    <AuroraBackground>
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-2xl">
          {/* Progress Header */}
          <div className="flex items-center justify-between mb-6 px-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold font-heading shadow-glow">
                L
              </div>
              <span className="font-heading font-bold text-text text-sm">
                LifeOS Calibration
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted">
                Step {step} of {totalSteps}
              </span>
              <div className="w-24 h-1.5 rounded-full bg-surface border border-white/5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <Card className="p-7 sm:p-10 relative overflow-hidden">
            {isFinishing ? (
              <div className="py-16 text-center flex flex-col items-center">
                <div className="relative mb-6">
                  <div className="h-20 w-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto h-7 w-7 text-secondary animate-pulse" />
                </div>
                <h3 className="text-2xl font-bold font-heading text-text">
                  Building your personal LifeOS...
                </h3>
                <p className="text-xs text-muted mt-2 max-w-xs leading-relaxed">
                  Synthesizing behavioral vectors, scoring weights, and your custom coach personality.
                </p>
              </div>
            ) : (
              <>
                {/* Step 1: Improvement Areas */}
                {step === 1 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
                        Step 1
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold font-heading text-text mt-1">
                        What do you want to elevate first?
                      </h2>
                      <p className="text-xs sm:text-sm text-muted mt-1.5">
                        Choose the life domains that matter most right now.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      {availableAreas.map((area) => {
                        const selected = improvementAreas.includes(area.id);
                        return (
                          <div
                            key={area.id}
                            onClick={() => toggleArea(area.id)}
                            className={`p-4 rounded-2xl border cursor-pointer select-none transition-all ${
                              selected
                                ? 'bg-primary/15 border-primary/40 shadow-glow text-text scale-[1.01]'
                                : 'bg-surface border-border text-muted hover:border-border-strong hover:text-text'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-2xl">{area.icon}</span>
                              {selected && (
                                <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center text-white">
                                  <Check className="h-3 w-3" />
                                </div>
                              )}
                            </div>
                            <div className="mt-3 font-semibold text-sm text-text">
                              {area.id}
                            </div>
                            <div className="text-[11px] text-muted mt-0.5">
                              {area.desc}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 2: Target Quotas */}
                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-widest text-secondary font-semibold">
                        Step 2
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold font-heading text-text mt-1">
                        Calibrate your daily targets
                      </h2>
                      <p className="text-xs sm:text-sm text-muted mt-1.5">
                        These benchmarks feed into your daily Life Score calculations.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl glass-panel bg-surface/50 border-border">
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="font-medium text-text">Daily Study & Deep Work Target</span>
                          <span className="font-mono font-bold text-primary">{dailyHabits.studyTarget} hrs</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="8"
                          step="0.5"
                          value={dailyHabits.studyTarget}
                          onChange={(e) => setDailyHabits({ ...dailyHabits, studyTarget: Number(e.target.value) })}
                          className="w-full h-2 rounded-lg bg-surface border border-border appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="p-4 rounded-2xl glass-panel bg-surface/50 border-border">
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="font-medium text-text">Daily Coding Target</span>
                          <span className="font-mono font-bold text-secondary">{dailyHabits.codingTarget} hrs</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="8"
                          step="0.5"
                          value={dailyHabits.codingTarget}
                          onChange={(e) => setDailyHabits({ ...dailyHabits, codingTarget: Number(e.target.value) })}
                          className="w-full h-2 rounded-lg bg-surface border border-border appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="p-4 rounded-2xl glass-panel bg-surface/50 border-border">
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="font-medium text-text">Sleep Target</span>
                          <span className="font-mono font-bold text-warm">{dailyHabits.sleepTarget} hrs</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="10"
                          step="0.5"
                          value={dailyHabits.sleepTarget}
                          onChange={(e) => setDailyHabits({ ...dailyHabits, sleepTarget: Number(e.target.value) })}
                          className="w-full h-2 rounded-lg bg-surface border border-border appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="p-4 rounded-2xl glass-panel bg-surface/50 border-border">
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="font-medium text-text">Physical Workout Target</span>
                          <span className="font-mono font-bold text-emerald-400">{dailyHabits.workoutTarget} mins</span>
                        </div>
                        <input
                          type="range"
                          min="15"
                          max="90"
                          step="5"
                          value={dailyHabits.workoutTarget}
                          onChange={(e) => setDailyHabits({ ...dailyHabits, workoutTarget: Number(e.target.value) })}
                          className="w-full h-2 rounded-lg bg-surface border border-border appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Main Goal */}
                {step === 3 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-widest text-warm font-semibold">
                        Step 3
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold font-heading text-text mt-1">
                        Define your primary North Star
                      </h2>
                      <p className="text-xs sm:text-sm text-muted mt-1.5">
                        Your AI coach and trajectory simulator will align recommendations around this objective.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted mb-2">Primary Goal Title</label>
                      <input
                        type="text"
                        value={primaryGoal}
                        onChange={(e) => setPrimaryGoal(e.target.value)}
                        placeholder="e.g. Crack Software Placement"
                        className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-text text-base font-medium outline-none focus:border-primary"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-surface border border-border">
                      <span className="text-xs uppercase font-mono tracking-wider text-muted font-medium">Quick Suggestions</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {[
                          'Crack Software Placement',
                          'Learn Fullstack & Systems',
                          'Master Data Structures',
                          'Reach Top 10% Fitness',
                          'Launch Startup MVP',
                        ].map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => setPrimaryGoal(sug)}
                            className={`px-3 py-1.5 rounded-xl text-xs transition-colors ${
                              primaryGoal === sug
                                ? 'bg-primary/20 text-primary border border-primary/40 font-semibold'
                                : 'bg-surface-elevated text-muted hover:text-text border border-border'
                            }`}
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: AI Coach Tone */}
                {step === 4 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-widest text-secondary font-semibold">
                        Step 4
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold font-heading text-text mt-1">
                        Select your AI Coach persona
                      </h2>
                      <p className="text-xs sm:text-sm text-muted mt-1.5">
                        Tailor how your insights and recommendations are communicated.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {coachTones.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => setCoachTone(t.id)}
                          className={`p-4 rounded-2xl border cursor-pointer select-none transition-all ${
                            coachTone === t.id
                              ? 'bg-secondary/10 border-secondary/40 shadow-glow-teal text-text'
                              : 'bg-surface border-border text-muted hover:border-border-strong hover:text-text'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-text">{t.label}</span>
                            {coachTone === t.id && (
                              <div className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center text-slate-950 font-bold">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </div>
                          <p className="text-xs text-muted mt-1 leading-relaxed">{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                  {step > 1 ? (
                    <Button
                      variant="ghost"
                      onClick={() => setStep(step - 1)}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back</span>
                    </Button>
                  ) : <div />}

                  {step < totalSteps ? (
                    <Button
                      variant="primary"
                      onClick={() => setStep(step + 1)}
                    >
                      <span>Continue</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      onClick={handleFinish}
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Launch My LifeOS</span>
                    </Button>
                  )}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </AuroraBackground>
  );
}
