import { useState, useEffect } from 'react';

export default function useCountUp(targetValue, duration = 1200) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(targetValue);
      return;
    }

    let start = 0;
    const finalVal = Number(targetValue) || 0;
    if (finalVal === 0) {
      setCount(0);
      return;
    }

    const startTime = performance.now();

    const updateCount = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (finalVal - start) * easeOut);
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        setCount(finalVal);
      }
    };

    requestAnimationFrame(updateCount);
  }, [targetValue, duration]);

  return count;
}
