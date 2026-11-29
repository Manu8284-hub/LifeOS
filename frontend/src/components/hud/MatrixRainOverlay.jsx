import React, { useRef, useEffect } from 'react';
import { getThemeColor } from '../../utils/themeColors';

/**
 * MatrixRainOverlay — Triggered on Konami Code easter egg for 5 seconds.
 */
export default function MatrixRainOverlay({ isActive, onComplete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '0123456789ABCDEFΞΔΩΨλ#$*+/<=>?@';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = Array.from({ length: columns }, () => 1);

    let animationFrameId = null;

    const render = () => {
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = getThemeColor('--bg');
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalAlpha = 1;
      ctx.fillStyle = getThemeColor('--accent');
      ctx.font = `${fontSize}px Inter, sans-serif`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const timer = setTimeout(() => {
      onComplete?.();
    }, 5000);

    return () => {
      clearTimeout(timer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isActive, onComplete]);

  if (!isActive) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
