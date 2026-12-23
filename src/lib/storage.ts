import type { AppSettings, DailyRecord, HistoryEntry, LocalStats, Pack, Word } from '../types';
import { localDateKey, normalizeWord } from './words';
import { randomId } from './rng';

const PREFIX = 'zinger.v1.';

export const STORAGE_KEYS = {
  settings: `${PREFIX}settings`,
  customPacks: `${PREFIX}customPacks`,
  history: `${PREFIX}history`,
  seen: `${PREFIX}seen`,
  daily: `${PREFIX}daily`,
  game: (mode: string) => `${PREFIX}game.${mode}`,
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  sound: true,
  haptics: true,
  showAdult: false,
};

export function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSet(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage failures (private mode, quota)
  }
}

export interface SavedGameEnvelope {
  savedAt: number;
  label: string;
  data: unknown;
}

export function saveLocalGame(mode: string, label: string, data: unknown): void {
  safeSet(STORAGE_KEYS.game(mode), { savedAt: Date.now(), label, data } satisfies SavedGameEnvelope);
}

export function loadLocalGame<T = unknown>(mode: string): { savedAt: number; label: string; data: T } | null {
  const env = safeGet<SavedGameEnvelope | null>(STORAGE_KEYS.game(mode), null);
  if (!env || typeof env.savedAt !== 'number' || env.data == null) return null;
  return env as { savedAt: number; label: string; data: T };
}

export function clearLocalGame(mode: string): void {
  safeRemove(STORAGE_KEYS.game(mode));
}

export const RESUMABLE_MODES = ['sprint', 'classic', 'marathon', 'referee'] as const;

export function listSavedGames(): { mode: string; label: string; savedAt: number }[] {
  const out: { mode: string; label: string; savedAt: number }[] = [];
  for (const mode of RESUMABLE_MODES) {
    const env = loadLocalGame(mode);
    if (env) out.push({ mode, label: env.label, savedAt: env.savedAt });
  }
  return out.sort((a, b) => b.savedAt - a.savedAt);
}

export function sanitizeCustomPacks(value: unknown): Pack[] {
  if (!Array.isArray(value)) return [];
  const packs: Pack[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const p = raw as Partial<Pack>;
    if (typeof p.id !== 'string' || typeof p.name !== 'string' || !Array.isArray(p.items)) continue;
    const seen = new Set<string>();
    const items: Word[] = [];
    for (const item of p.items) {
      if (!item || typeof item.text !== 'string') continue;
      const text = item.text.trim();
      const key = normalizeWord(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      items.push({ id: typeof item.id === 'string' ? item.id : `${p.id}:${items.length}`, text, level: 2, packId: p.id });
    }
    if (items.length === 0) continue;
    const tone = ['lime', 'coral', 'violet', 'sky', 'pink', 'yellow', 'mint'].includes(p.tone ?? '')
      ? (p.tone as Pack['tone'])
      : 'lime';
    packs.push({
      id: p.id,
      name: p.name.trim().slice(0, 28) || 'My Deck',
      emoji: (typeof p.emoji === 'string' && p.emoji.trim()) || '✨',
      description: (typeof p.description === 'string' && p.description.trim()) || 'Your own custom deck.',
      tone,
      custom: true,
      items,
    });
  }
  return packs;
}

export interface CustomPackDraft {
  id?: string;
  name: string;
  emoji: string;
  tone: Pack['tone'];
  description: string;
  text: string;
}

export function customPackFromDraft(draft: CustomPackDraft): CustomPackInput {

  const lines = draft.text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const cleanLines: string[] = [];
  for (const line of lines) {
    const text = line.replace(/\s+/g, ' ').slice(0, 48);
    const key = normalizeWord(text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    cleanLines.push(text);
    if (cleanLines.length >= 120) break;
  }
  const id = draft.id ?? `custom-${normalizeWord(draft.name || 'deck').replace(/\s+/g, '-').slice(0, 18) || 'deck'}-${randomId('p').slice(-4)}`;
  return {
    id,
    name: draft.name.trim().slice(0, 28) || 'My Deck',
    emoji: draft.emoji.trim().slice(0, 4) || '✨',
    description: draft.description.trim().slice(0, 80) || 'Your own custom deck.',
    tone: draft.tone,
    text: cleanLines.join('\n'),
  };
}

export interface CustomPackInput {
  id: string;
  name: string;
  emoji: string;
  description: string;
  tone: Pack['tone'];
  text: string;
}

export function customPackHasEnoughWords(text: string): boolean {
  return (
    text
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean).length >= 3
  );
}

export function buildCustomPack(input: CustomPackInput): Pack {
  const lines = input.text.split('\n').map((s) => s.trim()).filter(Boolean);
  return {
    id: input.id,
    name: input.name,
    emoji: input.emoji,
    description: input.description,
    tone: input.tone,
    custom: true,
    items: lines.map((text, i) => ({ id: `${input.id}:${i}-${normalizeWord(text).slice(0, 20)}`, text, level: 2 as const, packId: input.id })),
  };
}

export function computeStats(history: HistoryEntry[], daily: Record<string, DailyRecord>): LocalStats {
  let wordsCorrect = 0;
  let wordsSkipped = 0;
  let bestSprint = 0;
  let bestSprintAt: number | null = null;
  for (const entry of history) {
    wordsCorrect += entry.correctWords;
    wordsSkipped += entry.skippedWords;
    const score = entry.bestScore ?? 0;
    if (entry.mode === 'sprint' && score > bestSprint) {
      bestSprint = score;
      bestSprintAt = entry.playedAt;
    }
  }
  let bestDaily = 0;
  let bestDailyDate: string | null = null;
  for (const [date, rec] of Object.entries(daily)) {
    if (rec.best > bestDaily || (rec.best === bestDaily && (!bestDailyDate || date > bestDailyDate))) {
      bestDaily = rec.best;
      bestDailyDate = date;
    }
  }
  return {
    games: history.length,
    wordsCorrect,
    wordsSkipped,
    bestSprint,
    bestSprintAt,
    bestDaily,
    bestDailyDate,
    dailyStreak: computeDailyStreak(daily),
  };
}

export function computeDailyStreak(daily: Record<string, DailyRecord>, now: Date = new Date()): number {
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let streak = 0;
  if (!daily[localDateKey(cursor)]) {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  while (daily[localDateKey(cursor)] && daily[localDateKey(cursor)].best > 0) {
    streak++;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}
