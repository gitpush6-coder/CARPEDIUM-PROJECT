import { useEffect, useState } from 'react';

export function useCountUp(target, shouldStart, durationMs = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;
    const numericTarget = Number(target) || 0;
    if (numericTarget <= 0) {
      setValue(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(numericTarget);
      return;
    }

    let frameId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(numericTarget * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [target, shouldStart, durationMs]);

  return value;
}
