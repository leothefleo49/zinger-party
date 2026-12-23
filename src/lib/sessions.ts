import type { ClueStyle, DifficultyChoice, Pack, TimerConfig, Word } from '../types';
import type { ClassicConfig, ClassicState, MarathonConfig, MarathonState, SprintConfig, SprintState } from './engine';
import {
  createClassicState,
  createMarathonState,
  createSprintState,
  type MarathonTeam,
} from './engine';
import { buildDeck, buildPool } from './words';

export interface RefereeConfig {
  timer: TimerConfig;
  timerBehavior: 'countdown' | 'stopwatch';
  clueStyle: ClueStyle;
  packIds: string[];
  difficulty: DifficultyChoice;
  allowSkips: boolean;
}

export const DEFAULT_TIMER: TimerConfig = { mode: 'fixed', seconds: 60, min: 30, max: 60, hidden: false };
export const CLASSIC_TIMER: TimerConfig = { mode: 'range', seconds: 60, min: 45, max: 75, hidden: true };
export const MARATHON_TIMER: TimerConfig = { mode: 'fixed', seconds: 45, min: 30, max: 60, hidden: false };

export function defaultSprintConfig(packIds: string[]): SprintConfig {
  return {
    variant: 'solo',
    playerNames: [''],
    roundsPerPlayer: 1,
    timer: { ...DEFAULT_TIMER, hidden: false },
    clueStyle: 'classic',
    packIds,
    difficulty: 'mixed',
    allowSkips: true,
  };
}

export function makeDailyConfig(allPacks: Pack[], dateKey: string): SprintConfig {
  const packIds = allPacks.filter((p) => !p.adult).map((p) => p.id);
  return {
    variant: 'solo',
    playerNames: ['You'],
    roundsPerPlayer: 1,
    timer: { mode: 'fixed', seconds: 60, min: 30, max: 60, hidden: false },
    clueStyle: 'classic',
    packIds,
    difficulty: 'mixed',
    allowSkips: true,
    isDaily: true,
    dailyKey: dateKey,
    seed: `zinger-daily-v1-${dateKey}`,
  };
}

export function sprintDeck(config: SprintConfig, allPacks: Pack[], seenIds: string[]): Word[] {
  return buildDeck({
    packs: allPacks,
    packIds: config.packIds,
    difficulty: config.difficulty,
    seed: config.seed,
    seenIds: config.seed ? [] : seenIds,
    limit: 180,
  });
}

export function startSprintSession(config: SprintConfig, allPacks: Pack[], seenIds: string[], now = Date.now()): SprintState {
  const deck = sprintDeck(config, allPacks, seenIds);
  return createSprintState(config, deck, now);
}

export function sprintLabel(config: SprintConfig): string {
  if (config.isDaily && config.dailyKey) {
    return `Daily Zinger · ${config.dailyKey}`;
  }
  if (config.variant === 'solo') {
    const n = (config.playerNames[0] ?? '').trim();
    return n && n !== 'You' ? `Sprint · ${n}` : 'Sprint · Solo';
  }
  return `Sprint · ${config.playerNames.length} players`;
}

export function classicDeck(config: ClassicConfig, allPacks: Pack[], seenIds: string[]): Word[] {
  return buildDeck({
    packs: allPacks,
    packIds: config.packIds,
    difficulty: config.difficulty,
    seenIds,
    limit: 180,
  });
}

export function startClassicSession(config: ClassicConfig, allPacks: Pack[], seenIds: string[], _now = Date.now()): ClassicState {
  return createClassicState(config, classicDeck(config, allPacks, seenIds));
}

export function classicLabel(config: ClassicConfig): string {
  const a = config.sideNames[0].trim() || 'Team 1';
  const b = config.sideNames[1].trim() || 'Team 2';
  return `Classic · ${a} vs ${b}`;
}

export function marathonPool(config: MarathonConfig, allPacks: Pack[], seenIds: string[]): Word[] {
  // Use unseen words first, then seen words, as the pool for the bowl and padding.
  const unseen = buildDeck({
    packs: allPacks,
    packIds: config.packIds,
    difficulty: config.difficulty,
    seenIds: [],
    limit: 400,
  }).filter((w) => !seenIds.includes(w.id));
  const unseenIds = new Set(unseen.map((w) => w.id));
  const rest = buildPool(allPacks, config.packIds, config.difficulty).filter((w) => !unseenIds.has(w.id));
  return [...unseen, ...rest].slice(0, 300);
}

export function startMarathonSession(config: MarathonConfig, allPacks: Pack[], seenIds: string[]): MarathonState {
  return createMarathonState(config, marathonPool(config, allPacks, seenIds));
}

export function marathonLabel(config: MarathonConfig): string {
  const a = config.teamNames[0].trim() || 'Team 1';
  const b = config.teamNames[1].trim() || 'Team 2';
  return `Marathon · ${a} vs ${b}`;
}

export function marathonTeams(state: MarathonState): MarathonTeam[] {
  return state.teams;
}

export const RESUMABLE_ROUTE: Record<string, string> = {
  sprint: '/game/sprint',
  classic: '/game/classic',
  marathon: '/game/marathon',
  referee: '/game/referee',
};
