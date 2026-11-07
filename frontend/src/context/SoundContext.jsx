import React, { createContext, useContext, useState, useEffect } from 'react';
import { playSound } from '../utils/audio';

const SoundContext = createContext({
  soundEnabled: false,
  toggleSound: () => {},
  play: (type) => {},
});

export function SoundProvider({ children }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('lifeos_sound') === 'true';
  });

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('lifeos_sound', String(next));
      if (next) playSound('chime', true);
      return next;
    });
  };

  const play = (type) => {
    playSound(type, soundEnabled);
  };

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, play }}>
      {children}
    </SoundContext.Provider>
  );
}

export const useSound = () => useContext(SoundContext);
