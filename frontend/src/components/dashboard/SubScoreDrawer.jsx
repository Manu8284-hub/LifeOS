import React from 'react';
import Drawer from '../ui/Drawer';
import ProgressRing from '../ui/ProgressRing';
import { Target, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';

const subScoreMetadata = {
  study: {
    title: 'Study & Academic Mastery',
    color: 'var(--domain-study)',
    description: 'Measures structured learning, DSA practice, and core subject review against your daily target quota.',
    benchmark: '2.5 hrs/day target',
    tips: [
      'Protect 90 minutes before lunch for highest retention.',
      'Revise difficult algorithm patterns on spaced repetition intervals.',
    ],
  },
  coding: {
    title: 'Coding & Engineering Output',
    color: 'var(--domain-coding)',
    description: 'Tracks deep coding sessions, Git commits, and tangible project building velocity.',
    benchmark: '3.0 hrs/day target',
    tips: [
      'Eliminate context-switching during deep architecture blocks.',
      'Ship one verifiable component or test suite daily.',
    ],
  },
  health: {
    title: 'Physical Health & Vitality',
    color: 'var(--accent)',
    description: 'Synthesizes sleep quality, workout duration, and daily hydration volume.',
    benchmark: '8h sleep • 45m workout • 2.5L water',
    tips: [
      'Hydrate with 500ml water immediately upon waking.',
      'Keep your sleeping environment dark and below 21°C.',
    ],
  },
  productivity: {
    title: 'Task Execution & Focus',
    color: 'var(--accent)',
    description: 'Ratio of planned tasks completed and flow-state preservation.',
    benchmark: '80%+ planned task completion rate',
    tips: [
      'Cap daily planned tasks at 5 high-impact items.',
      'Review and check off daily plan blocks as they conclude.',
    ],
  },
  digital: {
    title: 'Digital Discipline & Attention',
    color: 'var(--domain-screen)',
    description: 'Inverse calculation penalizing non-essential gaming, doomscrolling, and entertainment.',
    benchmark: '< 90 min/day total leisure screen time',
    tips: [
      'Keep gaming consoles or video tabs closed until evening goals are locked.',
      'Use 20-minute physical walks as natural resets instead of scrolling.',
    ],
  },
  finance: {
    title: 'Financial Health & Savings',
    color: 'var(--domain-fitness)',
    description: 'Tracks discretionary spending adherence against your monthly savings goals.',
    benchmark: '₹2,500 monthly discretionary budget',
    tips: [
      'Batch food orders and avoid late-night impulse deliveries.',
      'Review all weekly expenses every Sunday evening.',
    ],
  },
  sleep: {
    title: 'Circadian Sleep & Rest Rhythm',
    color: 'var(--domain-sleep)',
    description: 'Measures total nocturnal sleep duration, consistency of bedtime, and restorative recovery.',
    benchmark: '7.5 – 8.5 hrs target baseline',
    tips: [
      'Cut blue-light exposure 45 minutes prior to sleep.',
      'Maintain bedtime within a 30-minute window across weekends.',
    ],
  },
  wellness: {
    title: 'Physical Vitality & Hydration',
    color: 'var(--domain-fitness)',
    description: 'Calculates active physical exertion, workout consistency, and daily water consumption.',
    benchmark: '45m exercise • 2.5L hydration',
    tips: [
      'Pair resistance training with 2.5L daily hydration.',
      'Take 5-minute mobility breaks every 90 minutes of seated desk work.',
    ],
  },
  mental: {
    title: 'Cognitive Flow & Intellectual Velocity',
    color: 'var(--domain-study)',
    description: 'Synthesizes deep work retention, algorithmic practice, and task complexity absorption.',
    benchmark: '3.5 hrs deep work target',
    tips: [
      'Batch complex analytical thinking into morning peak windows.',
      'Protect uninterrupted deep work blocks from social feed distraction.',
    ],
  },
};

export default function SubScoreDrawer({ isOpen, onClose, scoreKey, scoreValue = 0 }) {
  if (!scoreKey) return null;

  const meta = subScoreMetadata[scoreKey] || {
    title: `${scoreKey.toUpperCase()} Sub-Score`,
    color: 'var(--domain-study)',
    description: 'Performance vector overview.',
    benchmark: 'Standard target',
    tips: ['Keep logging consistently.'],
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={meta.title}>
      <div className="space-y-6">
        {/* Big Ring */}
        <div className="flex flex-col items-center justify-center p-6 rounded-3xl glass-panel bg-surface/50 border-border">
          <ProgressRing
            value={scoreValue}
            size={140}
            strokeWidth={10}
            color={meta.color}
            sublabel="Score"
          />
          <div className="mt-4 text-center">
            <span className="text-sm font-semibold text-text">
              Status: {scoreValue >= 80 ? 'Optimal Range' : scoreValue >= 60 ? 'Healthy Baseline' : 'Needs Optimization'}
            </span>
            <div className="text-xs text-muted mt-1">{meta.benchmark}</div>
          </div>
        </div>

        {/* Vector Description */}
        <div className="p-4 rounded-2xl glass-panel bg-surface/40 border-border">
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted mb-1.5">Overview</h4>
          <p className="text-xs text-text leading-relaxed">{meta.description}</p>
        </div>

        {/* Actionable Tips */}
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-secondary mb-3 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>AI Optimization Protocol</span>
          </h4>
          <div className="space-y-2">
            {meta.tips.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-surface border border-border text-xs text-text leading-relaxed"
              >
                <span className="h-5 w-5 rounded-full bg-primary/10 text-primary font-mono text-[10px] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
