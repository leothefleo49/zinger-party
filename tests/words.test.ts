import { describe, expect, it } from 'vitest';
import { BUILTIN_PACKS } from '../src/data/packs';
import type { Pack, TimerConfig } from '../src/types';
import {
  buildDeck,
  buildPool,
  clampNumber,
  countPoolWords,
  dailyNumber,
  describeTimer,
  drawNext,
  formatClock,
  localDateKey,
  normalizeWord,
  rollDurationMs,
  sanitizeTimer,
  tickIntervalMs,
} from '../src/lib/words';
import { seededRng, shuffle } from '../src/lib/rng';
import { sanitizeOnlineSettings, sanitizeOnlineName, uniqueOnlineName, normalizeRoomCode, hostPeerId, nextPlayerColor } from '../src/lib/online';
import { customPackFromDraft, buildCustomPack, sanitizeCustomPacks, computeDailyStreak } from '../src/lib/storage';

const customPack: Pack = {
  id: 'custom-test',
  name: 'Office Chaos',
  emoji: '🏢',
  description: 'Inside jokes',
  tone: 'lime',
  custom: true,
  items: [
    { id: 'custom-test:badge', text: 'Badge photo', level: 2, packId: 'custom-test' },
    { id: 'custom-test:standup', text: 'Monday stand-up', level: 2, packId: 'custom-test' },
  ],
};

describe('word pool & deck building', () => {
  it('dedupes words case- and accent-insensitively across packs', () => {
    const pool = buildPool(BUILTIN_PACKS, BUILTIN_PACKS.map((p) => p.id), 'mixed');
    const keys = pool.map((w) => normalizeWord(w.text));
    expect(new Set(keys).size).toBe(keys.length);
    expect(normalizeWord('Piñata')).toBe(normalizeWord('Pinata'));
    expect(pool.length).toBeLessThanOrEqual(BUILTIN_PACKS.reduce((n, p) => n + p.items.length, 0));
  });

  it('filters built-in packs by difficulty but always plays custom packs in full', () => {
    const easy = buildPool(BUILTIN_PACKS, ['food'], 1);
    const medium = buildPool(BUILTIN_PACKS, ['food'], 2);
    const hard = buildPool(BUILTIN_PACKS, ['food'], 3);
    expect(easy.length).toBeGreaterThan(10);
    expect(medium.length).toBeGreaterThan(10);
    expect(hard.length).toBeGreaterThan(10);
    expect(easy.every((w) => w.level === 1)).toBe(true);
    expect(hard.every((w) => w.level === 3)).toBe(true);
    expect(buildPool([customPack], ['custom-test'], 1)).toHaveLength(2);
    expect(countPoolWords([customPack], ['custom-test'], 3)).toBe(2);
  });

  it('is deterministic when seeded and respects the limit', () => {
    const opts = { packs: BUILTIN_PACKS, packIds: ['animals', 'movies'], difficulty: 'mixed' as const, seed: 'abc', limit: 40 };
    const a = buildDeck(opts).map((w) => w.id);
    const b = buildDeck(opts).map((w) => w.id);
    expect(a).toEqual(b);
    expect(a).toHaveLength(40);
    expect(new Set(a).size).toBe(a.length);
  });

  it('deals unseen words before seen ones', () => {
    const first = buildDeck({ packs: BUILTIN_PACKS, packIds: ['everyday'], difficulty: 'mixed', seed: 's1' });
    const seen = first.slice(0, 12).map((w) => w.id);
    const second = buildDeck({ packs: BUILTIN_PACKS, packIds: ['everyday'], difficulty: 'mixed', seed: 's2', seenIds: seen });
    const fresh = second.slice(0, second.length - seen.length);
    expect(fresh.some((w) => seen.includes(w.id))).toBe(false);
    expect(second.slice(-seen.length).every((w) => seen.includes(w.id))).toBe(true);
  });

  it('wraps tiny decks without repeating the same word twice in a row', () => {
    const deck = customPack.items;
    const next = drawNext(deck, deck.length, deck[deck.length - 1].text);
    expect(next.card).not.toBeNull();
    expect(next.card!.text).not.toBe(deck[deck.length - 1].text);
    expect(next.cursor).toBe(1);
    expect(drawNext([], 0).card).toBeNull();
  });

  it('shuffle is a permutation and seeded rng is stable', () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const out = shuffle(input, seededRng('seed'));
    expect([...out].sort((a, b) => a - b)).toEqual(input);
    expect(out).not.toEqual(input);
    expect(seededRng('x')()).toBe(seededRng('x')());
  });
});

describe('timers & formatting', () => {
  const fixed: TimerConfig = { mode: 'fixed', seconds: 60, min: 20, max: 80, hidden: false };
  const range: TimerConfig = { mode: 'range', seconds: 60, min: 30, max: 45, hidden: true };

  it('rolls fixed and random durations correctly', () => {
    expect(rollDurationMs(fixed)).toBe(60000);
    for (let i = 0; i < 50; i++) {
      const ms = rollDurationMs(range);
      expect(ms).toBeGreaterThanOrEqual(30000);
      expect(ms).toBeLessThanOrEqual(45000);
      expect(ms % 1000).toBe(0);
    }
    expect(rollDurationMs({ ...range, min: 20, max: 20 })).toBe(20000);
  });

  it('clamps and swaps invalid timer configs', () => {
    const t = sanitizeTimer({ mode: 'range', seconds: 9999, min: 400, max: 2, hidden: true });
    expect(t.seconds).toBe(600);
    expect(t.min).toBe(5);
    expect(t.max).toBe(400);
    expect(clampNumber(NaN, 5, 10)).toBe(5);
    expect(describeTimer(fixed)).toBe('60s');
    expect(describeTimer(range)).toBe('30–45s random · hidden');
  });

  it('ticks faster as a turn runs down', () => {
    const total = 60000;
    const early = tickIntervalMs(55000, total);
    const mid = tickIntervalMs(30000, total);
    const late = tickIntervalMs(14000, total);
    const final = tickIntervalMs(3000, total);
    expect(early).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(late);
    expect(late).toBeGreaterThan(final);
  });

  it('formats clocks and local dates', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59.2)).toBe('1:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(600)).toBe('10:00');
    expect(localDateKey(new Date(2026, 11, 22))).toBe('2026-12-22');
    expect(dailyNumber('2026-01-01')).toBe(1);
    expect(dailyNumber('2026-12-22')).toBe(356);
  });
});

describe('online & custom pack helpers', () => {
  it('normalizes room codes and peer ids', () => {
    expect(normalizeRoomCode(' ab-cd!99 ')).toBe('ABCD');
    expect(hostPeerId('abcd')).toBe('zingerV1ABCD');
  });

  it('sanitizes names and dedupes them', () => {
    expect(sanitizeOnlineName('   ', 'Player 2')).toBe('Player 2');
    expect(sanitizeOnlineName('  Sam   the   Great!!!!!!!!!!!!!!!!!!!!', 'x')).toHaveLength(18);
    expect(uniqueOnlineName('Sam', [{ name: 'sam' }, { name: 'Sam 2' }])).toBe('Sam 3');
    expect(uniqueOnlineName('Alex', [{ name: 'Sam' }])).toBe('Alex');
  });

  it('assigns distinct colors before reusing', () => {
    expect(nextPlayerColor([])).toBe('lime');
    expect(nextPlayerColor([{ color: 'lime' }, { color: 'coral' }])).toBe('violet');
  });

  it('sanitizes online settings', () => {
    const s = sanitizeOnlineSettings({
      packIds: ['food', 'food', 3 as unknown as string],
      difficulty: 2,
      timer: { mode: 'range', seconds: 1, min: 90, max: 10, hidden: true },
      roundsPerPlayer: 99,
      allowSkips: false,
      clueStyle: 'charades',
    });
    expect(s.packIds).toEqual(['food']);
    expect(s.difficulty).toBe(2);
    expect(s.timer).toMatchObject({ mode: 'range', min: 10, max: 90, hidden: true });
    expect(s.roundsPerPlayer).toBe(3);
    expect(s.allowSkips).toBe(false);
    expect(s.clueStyle).toBe('charades');
  });

  it('builds custom decks from drafts and cleans them up', () => {
    const draft = {
      id: 'custom-office',
      name: '  Office Chaos  ',
      emoji: '🏢',
      tone: 'sky' as const,
      description: '',
      text: 'Monday stand-up, Coffee machine\nmonday stand-up\n“Per my last email”\nDave from accounting',
    };
    const input = customPackFromDraft(draft);
    expect(input.name).toBe('Office Chaos');
    expect(input.text.split('\n')).toHaveLength(4);
    const pack = buildCustomPack(input);
    expect(pack.custom).toBe(true);
    expect(pack.items).toHaveLength(4);
    const sanitized = sanitizeCustomPacks([pack, { bad: true }, { ...pack, id: 'x', items: [] }]);
    expect(sanitized).toHaveLength(1);
    expect(sanitized[0].items).toHaveLength(4);
  });

  it('computes daily streaks from today or yesterday', () => {
    const daily = {
      '2026-12-20': { best: 5, plays: 1 },
      '2026-12-21': { best: 7, plays: 1 },
      '2026-12-22': { best: 9, plays: 2 },
    };
    expect(computeDailyStreak(daily, new Date(2026, 11, 22, 12))).toBe(3);
    expect(computeDailyStreak(daily, new Date(2026, 11, 23, 8))).toBe(3);
    expect(computeDailyStreak(daily, new Date(2026, 11, 24, 8))).toBe(0);
  });
});
