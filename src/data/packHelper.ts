import type { Difficulty, Pack, PackTone, Word } from '../types';

export type { Pack, PackTone, Word };

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Parse "Word or phrase|2" lines into word objects. Blank lines and # comments are ignored. */
export function parsePackItems(packId: string, raw: string): Word[] {
  const seen = new Set<string>();
  const items: Word[] = [];
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const at = trimmed.lastIndexOf('|');
    if (at < 1) throw new Error(`Bad word line in ${packId}: "${trimmed}"`);
    const text = trimmed.slice(0, at).trim();
    const level = Number(trimmed.slice(at + 1).trim());
    if (![1, 2, 3].includes(level)) throw new Error(`Bad level in ${packId}: "${trimmed}"`);
    const norm = text.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(norm)) continue;
    seen.add(norm);
    items.push({ id: `${packId}:${slugify(text)}`, text, level: level as Difficulty, packId });
  }
  return items;
}

interface PackInput {
  id: string;
  name: string;
  emoji: string;
  description: string;
  tone: PackTone;
  adult?: boolean;
  raw: string;
}

export function definePack(input: PackInput): Pack {
  const { raw, ...rest } = input;
  return { ...rest, items: parsePackItems(input.id, raw) };
}
