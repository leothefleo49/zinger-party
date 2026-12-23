import { describe, expect, it } from 'vitest';
import { BUILTIN_PACKS, DEFAULT_PACK_IDS, TOTAL_BUILTIN_WORDS } from '../src/data/packs';
import { normalizeWord } from '../src/lib/words';

describe('built-in word vault', () => {
  it('has at least 30 categories and 1,800 words', () => {
    expect(BUILTIN_PACKS.length).toBeGreaterThanOrEqual(30);
    expect(TOTAL_BUILTIN_WORDS).toBeGreaterThanOrEqual(1800);
    expect(TOTAL_BUILTIN_WORDS).toBe(BUILTIN_PACKS.reduce((n, p) => n + p.items.length, 0));
  });

  it('gives every pack a unique id, enough words, and three difficulty levels', () => {
    const ids = new Set<string>();
    for (const pack of BUILTIN_PACKS) {
      expect(ids.has(pack.id), `duplicate pack id ${pack.id}`).toBe(false);
      ids.add(pack.id);
      expect(pack.name.length, pack.id).toBeGreaterThan(2);
      expect(pack.emoji.length, pack.id).toBeGreaterThan(0);
      expect(pack.description.length, pack.id).toBeGreaterThan(12);
      expect(pack.items.length, pack.id).toBeGreaterThanOrEqual(36);
      const levels = new Set(pack.items.map((w) => w.level));
      expect(levels, `${pack.id} needs easy, medium, and hard words`).toEqual(new Set([1, 2, 3]));
    }
  });

  it('contains no malformed or placeholder entries', () => {
    const suspicious = /[|]|\bTODO\b|\bTBD\b/;
    for (const pack of BUILTIN_PACKS) {
      pack.items.forEach((word) => {
        const key = normalizeWord(word.text);
        expect(key.length, `${pack.id}: empty word`).toBeGreaterThan(1);
        expect(word.text, `${pack.id}: ${word.text}`).not.toMatch(suspicious);
        expect(word.text, `${pack.id}: ${word.text}`).not.toContain('  ');
        expect(word.text.length, `${pack.id}: ${word.text}`).toBeLessThanOrEqual(48);
      });
    }
  });

  it('has unique word ids across every pack and valid defaults', () => {
    const ids = new Set<string>();
    for (const pack of BUILTIN_PACKS) {
      for (const word of pack.items) {
        expect(ids.has(word.id), `duplicate word id ${word.id}`).toBe(false);
        ids.add(word.id);
      }
    }
    for (const id of DEFAULT_PACK_IDS) {
      expect(BUILTIN_PACKS.some((p) => p.id === id), `missing default pack ${id}`).toBe(true);
    }
  });

  it('marks the After Hours pack 18+ and keeps it separate', () => {
    const adult = BUILTIN_PACKS.filter((p) => p.adult);
    expect(adult.map((p) => p.id)).toEqual(['afterdark']);
  });
});
