import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AppSettings, DailyRecord, HistoryEntry, LocalStats, Pack } from '../types';
import { BUILTIN_PACKS } from '../data/packs';
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  buildCustomPack,
  computeStats,
  customPackFromDraft,
  loadLocalGame,
  safeGet,
  safeRemove,
  safeSet,
  sanitizeCustomPacks,
  type CustomPackDraft,
  type CustomPackInput,
} from '../lib/storage';
import { randomId } from '../lib/rng';
import { normalizeWord } from '../lib/words';
import { setSoundEnabled } from '../lib/sound';

interface ToastItem {
  id: string;
  message: string;
  tone: 'default' | 'success' | 'warn';
}

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  customPacks: Pack[];
  allPacks: Pack[];
  saveCustomPackDraft: (draft: CustomPackDraft) => Pack;
  importCustomPack: (input: CustomPackInput) => Pack;
  deleteCustomPack: (id: string) => void;
  history: HistoryEntry[];
  addHistory: (entry: Omit<HistoryEntry, 'id'>) => void;
  stats: LocalStats;
  daily: Record<string, DailyRecord>;
  recordDaily: (date: string, score: number) => { isNewBest: boolean; best: number };
  seenIds: string[];
  markSeen: (ids: string[]) => void;
  toast: (message: string, tone?: ToastItem['tone']) => void;
  resetAllData: () => void;
}

const AppCtx = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...safeGet<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [customPacks, setCustomPacks] = useState<Pack[]>(() =>
    sanitizeCustomPacks(safeGet<unknown>(STORAGE_KEYS.customPacks, [])),
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const raw = safeGet<HistoryEntry[]>(STORAGE_KEYS.history, []);
    return Array.isArray(raw) ? raw : [];
  });
  const [daily, setDaily] = useState<Record<string, DailyRecord>>(() =>
    safeGet<Record<string, DailyRecord>>(STORAGE_KEYS.daily, {}),
  );
  const [seenIds, setSeenIds] = useState<string[]>(() => {
    const raw = safeGet<string[]>(STORAGE_KEYS.seen, []);
    return Array.isArray(raw) ? raw : [];
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    safeSet(STORAGE_KEYS.settings, settings);
    setSoundEnabled(settings.sound);
  }, [settings]);
  useEffect(() => {
    safeSet(STORAGE_KEYS.customPacks, customPacks);
  }, [customPacks]);
  useEffect(() => {
    safeSet(STORAGE_KEYS.history, history);
  }, [history]);
  useEffect(() => {
    safeSet(STORAGE_KEYS.daily, daily);
  }, [daily]);
  useEffect(() => {
    safeSet(STORAGE_KEYS.seen, seenIds);
  }, [seenIds]);
  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toast = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = randomId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
    timers.current.push(timer);
  }, []);

  const saveCustomPackDraft = useCallback((draft: CustomPackDraft): Pack => {
    const input = customPackFromDraft(draft);
    const pack = buildCustomPack(input);
    setCustomPacks((prev) => {
      const exists = prev.some((p) => p.id === pack.id);
      const next = exists ? prev.map((p) => (p.id === pack.id ? pack : p)) : [...prev, pack];
      return next.slice(-24);
    });
    return pack;
  }, []);

  const importCustomPack = useCallback((input: CustomPackInput): Pack => {
    const pack = buildCustomPack(input);
    setCustomPacks((prev) => [...prev.filter((p) => p.id !== pack.id), pack].slice(-24));
    return pack;
  }, []);

  const deleteCustomPack = useCallback((id: string) => {
    setCustomPacks((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addHistory = useCallback((entry: Omit<HistoryEntry, 'id'>) => {
    const full: HistoryEntry = {
      ...entry,
      id: randomId('game'),
      details: entry.details?.slice(0, 160),
    };
    setHistory((prev) => [full, ...prev].slice(0, 60));
  }, []);

  const recordDaily = useCallback(
    (date: string, score: number) => {
      const prev = daily[date];
      const isNewBest = !prev || score > prev.best;
      const best = prev ? Math.max(prev.best, score) : score;
      setDaily((d) => ({ ...d, [date]: { best, plays: (prev?.plays ?? 0) + 1 } }));
      return { isNewBest, best };
    },
    [daily],
  );

  const markSeen = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setSeenIds((prev) => {
      const merged = new Set(prev);
      for (const id of ids) merged.add(id);
      return Array.from(merged).slice(-2600);
    });
  }, []);

  const resetAllData = useCallback(() => {
    [
      STORAGE_KEYS.settings,
      STORAGE_KEYS.customPacks,
      STORAGE_KEYS.history,
      STORAGE_KEYS.seen,
      STORAGE_KEYS.daily,
    ].forEach(safeRemove);
    for (const mode of ['sprint', 'classic', 'marathon', 'referee']) safeRemove(STORAGE_KEYS.game(mode));
    setCustomPacks([]);
    setHistory([]);
    setDaily({});
    setSeenIds([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const stats = useMemo(() => computeStats(history, daily), [history, daily]);
  const allPacks = useMemo(() => [...BUILTIN_PACKS, ...customPacks], [customPacks]);

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      updateSettings,
      customPacks,
      allPacks,
      saveCustomPackDraft,
      importCustomPack,
      deleteCustomPack,
      history,
      addHistory,
      stats,
      daily,
      recordDaily,
      seenIds,
      markSeen,
      toast,
      resetAllData,
    }),
    [
      settings,
      updateSettings,
      customPacks,
      allPacks,
      saveCustomPackDraft,
      importCustomPack,
      deleteCustomPack,
      history,
      addHistory,
      stats,
      daily,
      recordDaily,
      seenIds,
      markSeen,
      toast,
      resetAllData,
    ],
  );

  return (
    <AppCtx.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.message}
          </div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function makePlayerName(name: string | undefined, fallback: string): string {
  const trimmed = (name ?? '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return fallback;
  return trimmed.slice(0, 18);
}

export { loadLocalGame, normalizeWord };
