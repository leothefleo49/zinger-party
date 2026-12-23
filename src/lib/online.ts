import type { ClueStyle, DifficultyChoice, Outcome, PlayerColor, Result, TimerConfig, Word } from '../types';
import { PLAYER_COLORS } from './words';

export const ONLINE_ROOM_PREFIX = 'zingerV1';
export const MAX_ONLINE_PLAYERS = 8;
export const MIN_ONLINE_PLAYERS = 2;
export const REACTION_EMOJIS = ['🔥', '😂', '😱', '👏', '🤯', '💀', '🎉', '🤫'] as const;

export type OnlinePhase = 'lobby' | 'handoff' | 'playing' | 'review' | 'finished';

export interface OnlineSettings {
  packIds: string[];
  difficulty: DifficultyChoice;
  timer: TimerConfig;
  roundsPerPlayer: number;
  allowSkips: boolean;
  clueStyle: ClueStyle;
}

export interface OnlinePlayer {
  id: string;
  name: string;
  color: PlayerColor;
  score: number;
  isHost: boolean;
  online: boolean;
}

export interface OnlineTurn {
  playerId: string;
  playerIndex: number;
  round: number;
  turnNumber: number;
  startedAt: number | null;
  endsAt: number | null;
  durationMs: number;
  card: Word | null;
  results: Result[];
  endedReason?: 'time' | 'host' | 'disconnect';
}

export interface OnlineState {
  code: string;
  phase: OnlinePhase;
  hostId: string;
  /** Host's wall clock at the moment this state was emitted, for clock sync. */
  hostNow: number;
  players: OnlinePlayer[];
  settings: OnlineSettings;
  turn: OnlineTurn | null;
  totalTurns: number;
  revision: number;
  winnerIds?: string[];
  note?: string;
}

export interface Reaction {
  id: string;
  emoji: string;
  name: string;
}

export function hostPeerId(code: string): string {
  return `${ONLINE_ROOM_PREFIX}${code.toUpperCase()}`;
}

export function normalizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

export function sanitizeOnlineName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const clean = raw.replace(/\s+/g, ' ').trim().slice(0, 18);
  return clean || fallback;
}

export function uniqueOnlineName(base: string, existing: { name: string }[]): string {
  const taken = new Set(existing.map((p) => p.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let n = 2; n < 100; n++) {
    const suffix = ` ${n}`;
    const candidate = `${base.slice(0, 18 - suffix.length)}${suffix}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return base;
}

export function nextPlayerColor(players: { color: PlayerColor }[]): PlayerColor {
  for (const color of PLAYER_COLORS) {
    if (!players.some((p) => p.color === color)) return color;
  }
  return PLAYER_COLORS[players.length % PLAYER_COLORS.length];
}

export function sanitizeOnlineSettings(input: OnlineSettings): OnlineSettings {
  const rounds = Math.min(3, Math.max(1, Math.round(Number(input.roundsPerPlayer) || 1)));
  const difficulty: DifficultyChoice =
    input.difficulty === 1 || input.difficulty === 2 || input.difficulty === 3 ? input.difficulty : 'mixed';
  const clue: ClueStyle = ['classic', 'oneword', 'charades', 'accent', 'sound'].includes(input.clueStyle)
    ? input.clueStyle
    : 'classic';
  const t = input.timer;
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v) || min)));
  let min = clamp(t.min, 5, 600);
  let max = clamp(t.max, 5, 600);
  if (min > max) [min, max] = [max, min];
  return {
    packIds: Array.from(new Set(Array.isArray(input.packIds) ? input.packIds.filter((x) => typeof x === 'string') : [])),
    difficulty,
    timer: {
      mode: t.mode === 'range' ? 'range' : 'fixed',
      seconds: clamp(t.seconds, 5, 600),
      min,
      max,
      hidden: Boolean(t.hidden),
    },
    roundsPerPlayer: rounds,
    allowSkips: input.allowSkips !== false,
    clueStyle: clue,
  };
}

export function isOutcome(value: unknown): value is Outcome {
  return value === 'correct' || value === 'skip';
}

export function onlinePhaseLabel(phase: OnlinePhase): string {
  switch (phase) {
    case 'lobby':
      return 'Lobby';
    case 'handoff':
      return 'Get ready';
    case 'playing':
      return 'Round live';
    case 'review':
      return 'Turn review';
    case 'finished':
      return 'Final scores';
  }
}
