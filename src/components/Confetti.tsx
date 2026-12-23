import { useEffect } from 'react';
import confetti from 'canvas-confetti';

/** Fires a short, tasteful confetti burst once when mounted. */
export function Confetti({ intensity = 1 }: { intensity?: number }) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#C9F73A', '#FF6B3D', '#7C63FF', '#5BCBF5', '#FF5C9A', '#FFD43B'];
    const end = Date.now() + 1100;
    const frame = () => {
      confetti({
        particleCount: Math.round(5 * intensity),
        spread: 70,
        startVelocity: 36,
        origin: { x: Math.random(), y: 0.15 },
        colors,
        disableForReducedMotion: true,
        zIndex: 200,
      });
      if (Date.now() < end) window.requestAnimationFrame(frame);
    };
    frame();
  }, [intensity]);
  return null;
}
