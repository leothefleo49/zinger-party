import type { ClueStyle, ClueStyleInfo, DifficultyChoice, Pack, PlayerColor, TimerConfig, Word } from '../types';
import { randomInt, seededRng, shuffle } from './rng';

export const CLUE_STYLES: ClueStyleInfo[] = [
  {
    id: 'classic',
    name: 'Free-for-all',
    emoji: '💬',
    short: 'Classic clues',
    description: 'Say anything except the word, a rhyme, a first letter, or part of the word.',
  },
  {
    id: 'oneword',
    name: 'One-Word Wonder',
    emoji: '1️⃣',
    short: 'One word per clue',
    description: 'You get one word per card. Use it wisely, then let the guesses fly.',
  },
  {
    id: 'charades',
    name: 'Charades',
    emoji: '🤸',
    short: 'No talking',
    description: 'No words at all. Act it out, point, mime, and hope they get it.',
  },
  {
    id: 'accent',
    name: 'Accent Challenge',
    emoji: '🎭',
    short: 'Commit to the accent',
    description: 'Pick an accent or character and clue the whole turn in it. No breaking!',
  },
  {
    id: 'sound',
    name: 'Sound Effects',
    emoji: '🔊',
    short: 'Only noises',
    description: 'No words. Hum, whistle, and make sound effects until they guess it.',
  },
];

export const CLUE_STYLE_MAP: Record<ClueStyle, ClueStyleInfo> = Object.fromEntries(
  CLUE_STYLES.map((s) => [s.id, s]),
) as Record<ClueStyle, ClueStyleInfo>;

export const PLAYER_COLORS: PlayerColor[] = ['lime', 'coral', 'violet', 'sky', 'pink', 'yellow'];

export const COLOR_HEX: Record<PlayerColor, string> = {
  lime: '#C9F73A',
  coral: '#FF6B3D',
  violet: '#7C63FF',
  sky: '#5BCBF5',
  pink: '#FF5C9A',
  yellow: '#FFD43B',
  mint: '#7CE8C1',
};

/** Normalize for duplicate detection across packs ("Piñata" === "Pinata"). */
export function normalizeWord(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function filterWordsByDifficulty(packs: Pack[], packIds: string[], difficulty: DifficultyChoice): Word[] {
  const allowed = new Set(packIds);
  const selected = packs.filter((p) => allowed.has(p.id));
  const words: Word[] = [];
  for (const pack of selected) {
    for (const item of pack.items) {
      // Custom decks are played in full: the difficulty dial only trims built-in packs.
      if (pack.custom || difficulty === 'mixed' || item.level === difficulty) words.push(item);
    }
  }
  return words;
}

/** Build a deduplicated word pool from selected packs, with optional difficulty filter. */
export function buildPool(packs: Pack[], packIds: string[], difficulty: DifficultyChoice): Word[] {
  const seen = new Set<string>();
  const pool: Word[] = [];
  for (const word of filterWordsByDifficulty(packs, packIds, difficulty)) {
    const key = normalizeWord(word.text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    pool.push(word);
  }
  return pool;
}

export interface DeckOptions {
  packs: Pack[];
  packIds: string[];
  difficulty: DifficultyChoice;
  seed?: string;
  seenIds?: Iterable<string>;
  limit?: number;
}

/**
 * Shuffle a pool for a game. Words the device has seen before are dealt last so
 * repeat sessions feel fresh. With a seed, the order is fully deterministic.
 */
export function buildDeck(opts: DeckOptions): Word[] {
  const rng = opts.seed ? seededRng(opts.seed) : Math.random;
  const pool = buildPool(opts.packs, opts.packIds, opts.difficulty);
  if (pool.length === 0) return [];
  const seen = new Set(opts.seenIds ?? []);
  const fresh = shuffle(pool.filter((w) => !seen.has(w.id)), rng);
  const old = shuffle(pool.filter((w) => seen.has(w.id)), rng);
  const deck = [...fresh, ...old];
  return typeof opts.limit === 'number' ? deck.slice(0, opts.limit) : deck;
}

/**
 * Draw the next card. When a tiny custom deck runs out, reshuffle it and avoid
 * showing the same word twice in a row.
 */
export function drawNext(
  deck: Word[],
  cursor: number,
  lastText?: string,
): { card: Word | null; deck: Word[]; cursor: number } {
  if (deck.length === 0) return { card: null, deck, cursor: 0 };
  if (cursor < deck.length) {
    return { card: deck[cursor], deck, cursor: cursor + 1 };
  }
  let recycled = shuffle(deck, Math.random);
  if (recycled.length > 1 && lastText && normalizeWord(recycled[0].text) === normalizeWord(lastText)) {
    [recycled[0], recycled[1]] = [recycled[1], recycled[0]];
  }
  if (recycled.length > 1 && lastText && normalizeWord(recycled[0].text) === normalizeWord(lastText)) {
    recycled = recycled.reverse();
  }
  return { card: recycled[0], deck: recycled, cursor: 1 };
}

export function countPoolWords(packs: Pack[], packIds: string[], difficulty: DifficultyChoice): number {
  return buildPool(packs, packIds, difficulty).length;
}

export function describeDifficulty(d: DifficultyChoice): string {
  if (d === 'mixed') return 'Mixed';
  if (d === 1) return 'Easy';
  if (d === 2) return 'Medium';
  return 'Hard';
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function rollDurationMs(timer: TimerConfig, rng: () => number = Math.random): number {
  const min = clampNumber(Math.min(timer.min, timer.max), 5, 600);
  const max = clampNumber(Math.max(timer.min, timer.max), 5, 600);
  const seconds = timer.mode === 'range' ? randomInt(min, max, rng) : clampNumber(timer.seconds, 5, 600);
  return seconds * 1000;
}

export function sanitizeTimer(timer: TimerConfig): TimerConfig {
  const seconds = clampNumber(timer.seconds, 5, 600);
  let min = clampNumber(timer.min, 5, 600);
  let max = clampNumber(timer.max, 5, 600);
  if (min > max) [min, max] = [max, min];
  return { mode: timer.mode === 'range' ? 'range' : 'fixed', seconds, min, max, hidden: Boolean(timer.hidden) };
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function formatMs(ms: number): string {
  return formatClock(Math.max(0, ms) / 1000);
}

export function describeTimer(timer: TimerConfig): string {
  const base =
    timer.mode === 'range'
      ? `${Math.min(timer.min, timer.max)}–${Math.max(timer.min, timer.max)}s random`
      : `${clampNumber(timer.seconds, 5, 600)}s`;
  return timer.hidden ? `${base} · hidden` : base;
}

/** Seconds between ticks, accelerating as the hidden timer runs down. */
export function tickIntervalMs(remainingMs: number, totalMs: number): number {
  const ratio = totalMs > 0 ? remainingMs / totalMs : 0;
  if (ratio > 0.62) return 920;
  if (ratio > 0.38) return 640;
  if (ratio > 0.18) return 400;
  return 210;
}

export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dailyNumber(dateKey: string): number {
  // Days since 2026-01-01, 1-based.
  const [y, m, d] = dateKey.split('-').map(Number);
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000) - Math.floor(Date.UTC(2026, 0, 1) / 86400000);
  return Math.max(1, days + 1);
}

export function maskName(name: string | undefined, fallback: string): string {
  const trimmed = (name ?? '').trim();
  return trimmed || fallback;
}
