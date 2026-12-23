import { useEffect } from 'react';

/** Keep the screen awake while a game is in progress (when the browser supports it). */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const lock = await navigator.wakeLock.request('screen');
        sentinel = lock;
        if (cancelled) {
          void lock.release();
        } else {
          lock.addEventListener('release', () => {
            sentinel = null;
          });
        }
      } catch {
        // Denied or unsupported; gameplay still works.
      }
    };

    void request();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !sentinel) void request();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      if (sentinel && !sentinel.released) void sentinel.release();
    };
  }, [active]);
}
