import { useCallback, useEffect, useRef, useState } from 'react';
import { playSound } from '../lib/sound';

/**
 * Runs a short 3–2–1–GO! pre-roll before starting a turn. Starting a turn
 * behind a countdown makes pass-and-play fair and stops accidental taps.
 */
export function useCountdown() {
  const [count, setCount] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const doneRef = useRef<(() => void) | null>(null);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const cancel = useCallback(() => {
    clearTimers();
    doneRef.current = null;
    setCount(null);
  }, [clearTimers]);

  const run = useCallback(
    (onDone: () => void, from = 3) => {
      clearTimers();
      doneRef.current = onDone;
      setCount(from);
      playSound('countdown');
      for (let i = 1; i < from; i++) {
        const t = window.setTimeout(() => {
          setCount(from - i);
          playSound('countdown');
        }, i * 620);
        timers.current.push(t);
      }
      const go = window.setTimeout(() => {
        setCount(0);
        playSound('start');
        doneRef.current?.();
      }, from * 620);
      timers.current.push(go);
      const end = window.setTimeout(() => {
        setCount(null);
        doneRef.current = null;
      }, from * 620 + 520);
      timers.current.push(end);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  return { count, run, cancel };
}

export function CountdownOverlay({ count }: { count: number | null }) {
  if (count == null) return null;
  return (
    <div className="countdown-overlay" aria-live="assertive" aria-label={count === 0 ? 'Go!' : `Starting in ${count}`}>
      <div className="countdown-spark" aria-hidden="true" />
      <div key={count} className={`countdown-number ${count === 0 ? 'go' : ''}`}>
        {count === 0 ? 'GO!' : count}
      </div>
      {count > 0 ? <div className="countdown-sub">Get your clues ready…</div> : <div className="countdown-sub">Start clue-giving!</div>}
    </div>
  );
}
