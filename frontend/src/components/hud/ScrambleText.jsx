import React, { useState, useEffect, useRef } from 'react';
import { usePerformance } from '../../context/PerformanceContext';

const GLYPHS = '01#$*+/<=>?@[]^_|~ΞΔΩΨλ';

/**
 * ScrambleText — Decodes text from random cyberpunk/HUD glyphs into the final string.
 * Uses aria-label for accessibility so screen readers immediately read the final text.
 * Automatically bypassed in Performance Mode or with prefers-reduced-motion.
 */
export default function ScrambleText({
  text = '',
  speed = 28,
  scrambleLoops = 3,
  className = '',
  as: Component = 'span',
  triggerOnMount = true,
  delay = 0,
}) {
  const { performanceMode } = usePerformance();
  const [displayedText, setDisplayedText] = useState(text);
  const isReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  useEffect(() => {
    // If reduced motion or performance mode, display immediately
    if (isReducedMotion || performanceMode || !triggerOnMount) {
      setDisplayedText(text);
      return;
    }

    let isMounted = true;
    let iteration = 0;
    let timer = null;

    const startTimeout = setTimeout(() => {
      const maxIterations = text.length;

      timer = setInterval(() => {
        if (!isMounted) return;

        setDisplayedText(
          text
            .split('')
            .map((char, index) => {
              if (char === ' ') return ' ';
              if (index < iteration) {
                return text[index];
              }
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            })
            .join('')
        );

        iteration += 1 / scrambleLoops;

        if (iteration >= maxIterations) {
          if (isMounted) setDisplayedText(text);
          clearInterval(timer);
        }
      }, speed);
    }, delay);

    return () => {
      isMounted = false;
      clearTimeout(startTimeout);
      if (timer) clearInterval(timer);
    };
  }, [text, speed, scrambleLoops, performanceMode, isReducedMotion, triggerOnMount, delay]);

  return (
    <Component className={className} aria-label={text}>
      {displayedText}
    </Component>
  );
}
