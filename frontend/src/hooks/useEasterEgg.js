import { useState, useEffect, useRef } from 'react';
import { useLifeOS } from '../context/LifeOSContext';

const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export default function useEasterEgg() {
  const { unlockSecretEasterEgg, addToast } = useLifeOS();
  const konamiIndex = useRef(0);
  const clickCount = useRef(0);
  const lastClickTime = useRef(0);

  const [isMatrixActive, setIsMatrixActive] = useState(false);
  const [isGlitchActive, setIsGlitchActive] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const requiredKey = KONAMI_CODE[konamiIndex.current];
      if (e.key.toLowerCase() === requiredKey.toLowerCase()) {
        konamiIndex.current += 1;
        if (konamiIndex.current === KONAMI_CODE.length) {
          setIsMatrixActive(true);
          unlockSecretEasterEgg();
          addToast('🔮 KONAMI OVERRIDE: Matrix Rain Engaged! Secret Badge Unlocked.', 'success');
          konamiIndex.current = 0;
        }
      } else {
        konamiIndex.current = 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unlockSecretEasterEgg, addToast]);

  const onLogoClick = () => {
    const now = Date.now();
    if (now - lastClickTime.current > 3000) {
      clickCount.current = 0;
    }
    lastClickTime.current = now;
    clickCount.current += 1;

    if (clickCount.current >= 7) {
      setIsGlitchActive(true);
      document.documentElement.classList.add('invert', 'hue-rotate-180');
      addToast('⚠️ COCKPIT GLITCH MODE ENGAGED (10s)', 'info');

      setTimeout(() => {
        document.documentElement.classList.remove('invert', 'hue-rotate-180');
        setIsGlitchActive(false);
      }, 10000);

      clickCount.current = 0;
    }
  };

  return {
    onLogoClick,
    isMatrixActive,
    setIsMatrixActive,
    isGlitchActive,
  };
}
