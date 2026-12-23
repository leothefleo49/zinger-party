import { useEffect, useRef, useState } from 'react';
import { playSound } from '../lib/sound';
import { tickIntervalMs } from '../lib/words';

interface ClockOptions {
  /** Epoch ms when the countdown ends, or null when not running. */
  endsAt: number | null;
  totalMs: number;
  onExpire: () => void;
}

export interface ClockState {
  remainingMs: number;
  progress: number; // 0 -> 1 remaining
}

/**
 * Wall-clock countdown. Remaining time is always recomputed from an end date,
 * never accumulated from ticks, so background tabs and throttled timers can't
 * stretch a 60-second round. Tick sounds accelerate in four stages.
 */
export function useGameClock({ endsAt, totalMs, onExpire }: ClockOptions): ClockState {
  const [remainingMs, setRemainingMs] = useState(() => (endsAt ? Math.max(0, endsAt - Date.now()) : 0));
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (endsAt == null) {
      setRemainingMs(0);
      return;
    }
    let fired = false;
    let nextTick = Date.now() + tickIntervalMs(Math.max(0, endsAt - Date.now()), totalMs);
    const update = () => {
      const now = Date.now();
      const rem = Math.max(0, endsAt - now);
      setRemainingMs(rem);
      if (rem <= 0) {
        if (!fired) {
          fired = true;
          onExpireRef.current();
        }
        return;
      }
      if (now >= nextTick) {
        const hot = rem <= Math.min(5000, totalMs * 0.2);
        playSound(hot ? 'tickHot' : 'tick');
        nextTick = now + tickIntervalMs(rem, totalMs);
      }
    };
    update();
    const id = window.setInterval(update, 60);
    return () => window.clearInterval(id);
  }, [endsAt, totalMs]);

  const safeTotal = Math.max(1, totalMs);
  return {
    remainingMs: Math.min(remainingMs, safeTotal),
    progress: endsAt == null ? 0 : Math.max(0, Math.min(1, remainingMs / safeTotal)),
  };
}
