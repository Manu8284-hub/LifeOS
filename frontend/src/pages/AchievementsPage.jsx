import React, { useState, useEffect } from 'react';
import { Trophy, Star, Zap, Lock, Flame, CheckCircle2, Shield, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import ScrambleText from '../components/hud/ScrambleText';
import { fetchAchievements } from '../api/client';
import { useLifeOS } from '../context/LifeOSContext';
import { useAuth } from '../context/AuthContext';

const RARITY_STYLES = {
  Bronze: {
    border: 'border-amber-600/40',
    badge: 'bg-amber-900/30 text-amber-400 border-amber-600/40',
    glow: 'rgba(217, 119, 6, 0.4)',
  },
  Silver: {
    border: 'border-slate-400/40',
    badge: 'bg-slate-700/30 text-slate-300 border-slate-400/40',
    glow: 'rgba(148, 163, 184, 0.4)',
  },
  Gold: {
    border: 'border-yellow-500/50',
    badge: 'bg-yellow-900/30 text-yellow-300 border-yellow-500/50',
    glow: 'rgba(234, 179, 8, 0.5)',
  },
  Diamond: {
    border: 'border-cyan-400/60',
    badge: 'bg-cyan-900/30 text-cyan-300 border-cyan-400/60',
    glow: 'rgba(0, 229, 255, 0.6)',
  },
  Legendary: {
    border: 'border-accent/70',
    badge: 'bg-accent/20 text-accent border-accent/70',
    glow: 'rgba(255, 61, 203, 0.7)',
  },
};

const TITLES = [
  'Cybernetic Systems Architect',
  'Deep Flow Commander',
  'Circadian Equilibrium Master',
  'Autonomous Habit Navigator',
];

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [equippedTitle, setEquippedTitle] = useState(TITLES[0]);
  const { user } = useAuth();
  const { level, xp, currentLevelXp, levelProgress, streak, addToast } = useLifeOS();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { achievements: ach } = await fetchAchievements();
        if (ach) setAchievements(ach);
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleBadgeClick = (ach) => {
    if (!ach.unlocked) {
      addToast(`Objective Locked: "${ach.title}". Keep logging to calibrate unlock condition.`, 'info');
    } else {
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}
      addToast(`🏆 Achievement Verified: "${ach.title}" (+${ach.xp || 150} XP)`, 'success');
    }
  };

  const attributes = [
    { label: 'INT // Cognitive Focus', score: 88, max: 100, color: '#00E5FF' },
    { label: 'VIT // Circadian Health', score: 79, max: 100, color: '#3DFFA2' },
    { label: 'DEX // Execution Velocity', score: 84, max: 100, color: '#8B5CFF' },
    { label: 'DIS // Distraction Defense', score: 72, max: 100, color: '#FF3DCB' },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
            // RPG_PILOT_DOSSIER
          </span>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="RPG Character Sheet" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Level progression, attribute distribution, equipped titles, and holographic achievements.
          </p>
        </div>

        {/* Title Selector */}
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          <select
            value={equippedTitle}
            onChange={(e) => setEquippedTitle(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-primary/30 bg-surface text-primary text-xs font-mono outline-none"
          >
            {TITLES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ─── Pilot Dossier Hero ─── */}
      <HudPanel glow="cyan" className="p-6">
        <div className="flex flex-col lg:flex-row items-center gap-8 justify-between">
          {/* Avatar with Cybernetic Level Ring */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="h-24 w-24 rounded-2xl bg-gradient-to-tr from-primary via-secondary to-accent p-0.5 shadow-glow-cyan">
                <div className="h-full w-full rounded-2xl bg-surface-elevated flex items-center justify-center font-hud text-3xl font-black text-primary">
                  {user?.name?.[0] || 'A'}
                </div>
              </div>
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-primary text-black font-hud text-xs font-extrabold shadow-glow">
                LVL {level}
              </span>
            </div>

            <div>
              <span className="font-mono text-[10px] text-primary/80 uppercase font-bold tracking-widest">
                // ACTIVE_PILOT
              </span>
              <h3 className="text-xl font-hud font-bold text-text">
                {user?.name || 'Commander Alex Rivera'}
              </h3>
              <p className="font-tech text-xs text-secondary mt-0.5 font-bold">
                {equippedTitle}
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs font-mono text-muted">
                <span>XP: <strong className="text-text font-bold">{xp.toLocaleString()}</strong></span>
                <span>•</span>
                <span>Streak: <strong className="text-warm font-bold">{streak}d</strong></span>
                <span>•</span>
                <span>Badges: <strong className="text-good font-bold">{unlockedCount} / {achievements.length}</strong></span>
              </div>
            </div>
          </div>

          {/* Attributes Matrix */}
          <div className="w-full lg:max-w-md space-y-2.5 font-mono text-xs">
            {attributes.map((attr) => (
              <div key={attr.label}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-muted">{attr.label}</span>
                  <span className="font-bold" style={{ color: attr.color }}>{attr.score} / {attr.max}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-surface border border-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${attr.score}%`,
                      backgroundColor: attr.color,
                      boxShadow: `0 0 8px ${attr.color}`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </HudPanel>

      {/* ─── Holographic Badge Wall ─── */}
      <div>
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="font-hud text-xs font-bold uppercase tracking-wider text-text">
            Holographic Achievement Wall
          </span>
          <span className="font-mono text-xs text-primary">
            {unlockedCount} UNLOCKED OF {achievements.length}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => {
            const style = RARITY_STYLES[ach.rarity] || RARITY_STYLES.Bronze;
            return (
              <div
                key={ach.id}
                onClick={() => handleBadgeClick(ach)}
                className={`relative p-5 rounded-2xl glass-panel border transition-all duration-300 group cursor-pointer select-none ${
                  ach.unlocked
                    ? `${style.border} hover:scale-105 shadow-card hover:shadow-glow`
                    : 'border-border/40 opacity-50 grayscale hover:opacity-75'
                }`}
              >
                {/* Holographic Sheen Overlay */}
                <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 bg-gradient-to-tr from-transparent via-white/5 to-transparent transition-opacity" />

                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{ach.icon || '🏆'}</span>
                  <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${style.badge}`}>
                    {ach.rarity}
                  </span>
                </div>

                <h4 className="font-hud text-xs font-bold text-text truncate">
                  {ach.title}
                </h4>
                <p className="text-[11px] text-muted mt-1 leading-relaxed line-clamp-2">
                  {ach.description}
                </p>

                <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-secondary font-bold">+{ach.xp || 150} XP</span>
                  <span className={ach.unlocked ? 'text-good font-bold' : 'text-muted'}>
                    {ach.unlocked ? '✓ UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
