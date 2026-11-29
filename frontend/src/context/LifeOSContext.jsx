import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { getAccountCacheKey, initRealtimeSync, closeRealtimeSync, getLocalLogs, calculateLocalStreak, broadcastTelemetryUpdate } from '../api/client';
import { useAuth } from './AuthContext';

const LifeOSContext = createContext(null);

export function LifeOSProvider({ children }) {
  const { user } = useAuth();
  const [xp, setXp] = useState(() => {
    const saved = localStorage.getItem(getAccountCacheKey('lifeos_xp'));
    return saved !== null ? Number(saved) : Number(user?.xp ?? 0);
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem(getAccountCacheKey('lifeos_streak'));
    if (saved !== null) return Number(saved);
    return Number(user?.streak ?? calculateLocalStreak(getLocalLogs()));
  });

  const [toasts, setToasts] = useState([]);
  const [levelUpModal, setLevelUpModal] = useState(null); // { oldLevel, newLevel }
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [secretBadgeUnlocked, setSecretBadgeUnlocked] = useState(() => {
    return localStorage.getItem(getAccountCacheKey('lifeos_secret_egg')) === 'true';
  });
  const [lastTelemetrySync, setLastTelemetrySync] = useState(Date.now());

  // Level computation: 500 XP per level
  const level = Math.floor(xp / 500) + 1;
  const currentLevelXp = xp % 500;
  const xpToNextLevel = 500 - currentLevelXp;
  const levelProgress = Math.round((currentLevelXp / 500) * 100);

  useEffect(() => {
    localStorage.setItem(getAccountCacheKey('lifeos_xp'), String(xp));
  }, [xp]);

  useEffect(() => {
    localStorage.setItem(getAccountCacheKey('lifeos_streak'), String(streak));
  }, [streak]);

  // Connect SSE on mount & listen to telemetry updates
  useEffect(() => {
    initRealtimeSync();

    const handleTelemetrySync = () => {
      setLastTelemetrySync(Date.now());
      const currentLogs = getLocalLogs();
      const updatedStreak = calculateLocalStreak(currentLogs);
      if (updatedStreak > 0) {
        setStreak(updatedStreak);
      }
    };

    window.addEventListener('lifeos:telemetry_updated', handleTelemetrySync);
    return () => {
      window.removeEventListener('lifeos:telemetry_updated', handleTelemetrySync);
      closeRealtimeSync();
    };
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, 4200);
  }, [removeToast]);

  const addXp = useCallback((amount, reason = 'Action completed') => {
    setXp((prev) => {
      const newXp = prev + amount;
      const oldLevel = Math.floor(prev / 500) + 1;
      const newLevel = Math.floor(newXp / 500) + 1;

      if (newLevel > oldLevel) {
        setLevelUpModal({ oldLevel, newLevel });
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch (_) {}
      }

      addToast(`+${amount} XP: ${reason}`, 'info');
      return newXp;
    });
  }, [addToast]);

  const unlockSecretEasterEgg = useCallback(() => {
    if (secretBadgeUnlocked) {
      addToast('Secret easter egg already unlocked! You are an Architect of Reality.', 'info');
      return;
    }
    setSecretBadgeUnlocked(true);
    localStorage.setItem(getAccountCacheKey('lifeos_secret_egg'), 'true');
    addXp(500, 'Easter Egg: Architect of Reality Unlocked');
    try {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.4 },
        colors: ['#7C6CFF', '#2DE2C4', '#FFB86B', '#FF6B8A'],
      });
    } catch (_) {}
    addToast('🎉 EASTER EGG UNLOCKED: "Architect of Reality" badge earned!', 'success');
  }, [secretBadgeUnlocked, addToast, addXp]);

  const incrementStreak = useCallback(() => {
    setStreak((prev) => {
      const next = prev + 1;
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (_) {}
      addToast(`🔥 Streak expanded to ${next} days!`, 'success');
      return next;
    });
  }, [addToast]);

  const notifyTelemetrySaved = useCallback((log) => {
    broadcastTelemetryUpdate('log_saved', log);
  }, []);

  return (
    <LifeOSContext.Provider
      value={{
        xp,
        level,
        currentLevelXp,
        xpToNextLevel,
        levelProgress,
        streak,
        setStreak,
        addXp,
        incrementStreak,
        toasts,
        addToast,
        removeToast,
        levelUpModal,
        setLevelUpModal,
        isQuickLogOpen,
        setIsQuickLogOpen,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        secretBadgeUnlocked,
        unlockSecretEasterEgg,
        lastTelemetrySync,
        notifyTelemetrySaved,
      }}
    >
      {children}
    </LifeOSContext.Provider>
  );
}

export function useLifeOS() {
  const context = useContext(LifeOSContext);
  if (!context) {
    throw new Error('useLifeOS must be used within LifeOSProvider');
  }
  return context;
}
