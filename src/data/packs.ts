import type { Pack } from '../types';
import { corePacks } from './packs-core';
import { culturePacks } from './packs-culture';
import { worldPacks } from './packs-world';

export const BUILTIN_PACKS: Pack[] = [...corePacks, ...culturePacks, ...worldPacks];

export const BUILTIN_PACK_MAP: Record<string, Pack> = Object.fromEntries(
  BUILTIN_PACKS.map((p) => [p.id, p]),
);

export const TOTAL_BUILTIN_WORDS = BUILTIN_PACKS.reduce((sum, p) => sum + p.items.length, 0);

export const DEFAULT_PACK_IDS = ['everyday', 'food', 'animals', 'movies', 'actions', 'travel'];

export const PACK_TONES = ['lime', 'coral', 'violet', 'sky', 'pink', 'yellow', 'mint'] as const;
