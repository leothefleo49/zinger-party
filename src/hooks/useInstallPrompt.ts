import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface InstallState {
  canInstall: boolean;
  isStandalone: boolean;
  installed: boolean;
  isIOS: boolean;
}

const isBrowser = typeof window !== 'undefined';
const listeners = new Set<() => void>();

function isStandaloneNow(): boolean {
  if (!isBrowser) return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIOSNow(): boolean {
  return isBrowser && /iphone|ipad|ipod/i.test(navigator.userAgent);
}

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;

function buildSnapshot(): InstallState {
  return {
    canInstall: Boolean(deferred),
    isStandalone: isStandaloneNow(),
    installed,
    isIOS: isIOSNow(),
  };
}

let snapshot: InstallState = buildSnapshot();

function refresh() {
  snapshot = buildSnapshot();
  listeners.forEach((l) => l());
}

if (isBrowser) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    refresh();
  });
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', refresh);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): InstallState {
  return snapshot;
}

const SERVER_SNAPSHOT: InstallState = { canInstall: false, isStandalone: false, installed: false, isIOS: false };

export function useInstallPrompt() {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferred) return 'unavailable';
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      deferred = null;
      refresh();
      return choice.outcome;
    } catch {
      return 'unavailable';
    }
  };

  return { ...state, promptInstall };
}
