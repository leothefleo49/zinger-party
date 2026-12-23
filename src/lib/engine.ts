import type { ClueStyle, DifficultyChoice, Outcome, Player, PlayerColor, Result, TimerConfig, Word } from '../types';
import { normalizeWord, rollDurationMs, PLAYER_COLORS } from './words';
import { shuffle } from './rng';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

export function makePlayers(
  names: (string | undefined)[],
  prefix: 'Player' | 'Team',
  colorOffset = 0,
): Player[] {
  return names.map((raw, i) => {
    const trimmed = (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, 18);
    return {
      id: `p${i + 1}`,
      name: trimmed || `${prefix} ${i + 1}`,
      color: PLAYER_COLORS[(i + colorOffset) % PLAYER_COLORS.length],
      score: 0,
    };
  });
}

export function appendResult(results: Result[], word: Word, outcome: Outcome): Result[] {
  return [...results, { wordId: word.id, text: word.text, outcome }];
}

export function toggleResultOutcome(results: Result[], index: number): Result[] {
  if (index < 0 || index >= results.length) return results;
  return results.map((r, i) => (i === index ? { ...r, outcome: r.outcome === 'correct' ? 'skip' : 'correct' } : r));
}

export function countCorrect(results: Result[]): number {
  return results.reduce((n, r) => n + (r.outcome === 'correct' ? 1 : 0), 0);
}

export function countSkipped(results: Result[]): number {
  return results.reduce((n, r) => n + (r.outcome === 'skip' ? 1 : 0), 0);
}

export function topScorers<T extends { score: number; name: string }>(entries: T[]): { winners: T[]; top: number } {
  const top = entries.reduce((m, e) => Math.max(m, e.score), 0);
  return { winners: entries.filter((e) => e.score === top), top };
}

const clampInt = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

/* ------------------------------------------------------------------ */
/* SPRINT — solo count, pass-and-play players, daily, and online-local */
/* ------------------------------------------------------------------ */

export interface SprintConfig {
  variant: 'solo' | 'players';
  playerNames: string[];
  playerColors?: PlayerColor[];
  roundsPerPlayer: number;
  timer: TimerConfig;
  clueStyle: ClueStyle;
  packIds: string[];
  difficulty: DifficultyChoice;
  allowSkips: boolean;
  isDaily?: boolean;
  dailyKey?: string;
  seed?: string;
}

export interface SprintTurn {
  results: Result[];
  durationMs: number;
  endsAt: number | null;
  card: Word | null;
}

export type SprintPhase = 'handoff' | 'playing' | 'review' | 'summary';

export interface SprintState {
  phase: SprintPhase;
  config: SprintConfig;
  players: Player[];
  turnNumber: number;
  totalTurns: number;
  turn: SprintTurn | null;
  deck: Word[];
  cursor: number;
  lastText?: string;
  startedAt: number;
  skippedTotal: number;
  finalResults?: Result[];
  finalDurationMs?: number;
}

export function sprintPlayerIndex(state: Pick<SprintState, 'turnNumber' | 'players'>): number {
  return state.turnNumber % state.players.length;
}

export function sprintRoundNumber(state: Pick<SprintState, 'turnNumber' | 'players'>): number {
  return Math.floor(state.turnNumber / state.players.length) + 1;
}

function normalizeSprintConfig(config: SprintConfig): SprintConfig {
  const rounds = clampInt(config.roundsPerPlayer, 1, 5);
  const count = config.variant === 'solo' ? 1 : clampInt(config.playerNames.length, 2, 8);
  return {
    ...config,
    variant: config.variant === 'solo' ? 'solo' : 'players',
    playerNames: config.playerNames.slice(0, count),
    roundsPerPlayer: rounds,
    allowSkips: config.allowSkips !== false,
  };
}

export function createSprintState(config: SprintConfig, deck: Word[], now: number = Date.now()): SprintState {
  const cfg = normalizeSprintConfig(config);
  const names = cfg.variant === 'solo' ? [cfg.playerNames[0] ?? 'You'] : cfg.playerNames;
  const players = makePlayers(names, 'Player');
  if (cfg.playerColors) {
    players.forEach((p, i) => {
      p.color = cfg.playerColors![i % cfg.playerColors!.length] ?? p.color;
    });
  }
  return {
    phase: 'handoff',
    config: cfg,
    players,
    turnNumber: 0,
    totalTurns: players.length * cfg.roundsPerPlayer,
    turn: null,
    deck,
    cursor: 0,
    startedAt: now,
    skippedTotal: 0,
  };
}

/** Begin the currently assigned turn. Returns the new state with a running clock. */
export function startSprintTurn(state: SprintState, now: number = Date.now(), rng: () => number = Math.random): SprintState {
  if (state.phase !== 'handoff') return state;
  const draw = drawFromState(state.deck, state.cursor, state.lastText);
  if (!draw.card) return state;
  const durationMs = rollDurationMs(state.config.timer, rng);
  return {
    ...state,
    phase: 'playing',
    turn: {
      results: [],
      durationMs,
      endsAt: now + durationMs,
      card: draw.card,
    },
    deck: draw.deck,
    cursor: draw.cursor,
    lastText: draw.card.text,
  };
}

function drawFromState(deck: Word[], cursor: number, lastText?: string): { card: Word | null; deck: Word[]; cursor: number } {
  if (deck.length === 0) return { card: null, deck, cursor: 0 };
  if (cursor < deck.length) return { card: deck[cursor], deck, cursor: cursor + 1 };
  let recycled = shuffle(deck, Math.random);
  if (recycled.length > 1 && lastText && normalizeWord(recycled[0].text) === normalizeWord(lastText)) {
    [recycled[0], recycled[1]] = [recycled[1], recycled[0]];
  }
  return { card: recycled[0], deck: recycled, cursor: 1 };
}

export function markSprint(state: SprintState, outcome: Outcome): SprintState {
  if (state.phase !== 'playing' || !state.turn?.card) return state;
  if (outcome === 'skip' && !state.config.allowSkips) return state;
  const results = appendResult(state.turn.results, state.turn.card, outcome);
  const draw = drawFromState(state.deck, state.cursor, state.turn.card.text);
  return {
    ...state,
    turn: { ...state.turn, results, card: draw.card },
    deck: draw.deck,
    cursor: draw.cursor,
    lastText: state.turn.card.text,
  };
}

export function expireSprint(state: SprintState): SprintState {
  if (state.phase !== 'playing' || !state.turn) return state;
  return {
    ...state,
    phase: 'review',
    turn: { ...state.turn, endsAt: null, card: null },
  };
}

export function toggleSprintResult(state: SprintState, index: number): SprintState {
  if (state.phase !== 'review' || !state.turn) return state;
  return { ...state, turn: { ...state.turn, results: toggleResultOutcome(state.turn.results, index) } };
}

export function finalizeSprintTurn(state: SprintState): SprintState {
  if (state.phase !== 'review' || !state.turn) return state;
  const playerIndex = sprintPlayerIndex(state);
  const gained = countCorrect(state.turn.results);
  const skippedTotal = state.skippedTotal + countSkipped(state.turn.results);
  const players = state.players.map((p, i) => (i === playerIndex ? { ...p, score: p.score + gained } : p));
  const nextTurnNumber = state.turnNumber + 1;
  if (nextTurnNumber >= state.totalTurns) {
    return {
      ...state,
      players,
      skippedTotal,
      phase: 'summary',
      turn: null,
      finalResults: state.turn.results,
      finalDurationMs: state.turn.durationMs,
    };
  }
  return { ...state, players, skippedTotal, phase: 'handoff', turnNumber: nextTurnNumber, turn: null };
}

/* ------------------------------------------------------------------ */
/* CLASSIC — hot-potato catch phrase                                   */
/* ------------------------------------------------------------------ */

export interface ClassicSide {
  name: string;
  color: PlayerColor;
  score: number;
}

export interface ClassicConfig {
  sideNames: [string, string];
  targetScore: number;
  timer: TimerConfig;
  clueStyle: ClueStyle;
  packIds: string[];
  difficulty: DifficultyChoice;
  allowSkips: boolean;
  stealEnabled: boolean;
}

export type ClassicPhase = 'intro' | 'playing' | 'handoff' | 'steal' | 'stealReveal' | 'roundOver' | 'summary';

export interface ClassicRoundResult {
  caught: 0 | 1;
  scorer: 0 | 1;
  autoPoint: number;
  caughtDuringHandoff: boolean;
  stealAttempted: boolean;
  stealScored: boolean;
  stealWordText: string | null;
  note: string | null;
}

export interface ClassicState {
  phase: ClassicPhase;
  config: ClassicConfig;
  round: number;
  holderIndex: 0 | 1;
  handoffTo: 0 | 1 | null;
  sides: [ClassicSide, ClassicSide];
  activeWord: Word | null;
  pendingWord: Word | null;
  log: Result[];
  roundResult: ClassicRoundResult | null;
  deck: Word[];
  cursor: number;
  lastText?: string;
  durationMs: number;
  endsAt: number | null;
}

function otherSide(index: 0 | 1): 0 | 1 {
  return index === 0 ? 1 : 0;
}

export function createClassicState(config: ClassicConfig, deck: Word[]): ClassicState {
  const names = config.sideNames.map((n, i) => n.trim().slice(0, 18) || `Team ${i + 1}`);
  const targetScore = clampInt(config.targetScore, 3, 30);
  const cfg: ClassicConfig = { ...config, sideNames: [names[0], names[1]], targetScore };
  return {
    phase: 'intro',
    config: cfg,
    round: 1,
    holderIndex: 0,
    handoffTo: null,
    sides: [
      { name: names[0], color: 'lime', score: 0 },
      { name: names[1], color: 'coral', score: 0 },
    ],
    activeWord: null,
    pendingWord: null,
    log: [],
    roundResult: null,
    deck,
    cursor: 0,
    durationMs: 0,
    endsAt: null,
  };
}

export function startClassicRound(state: ClassicState, now: number = Date.now(), rng: () => number = Math.random): ClassicState {
  if (state.phase !== 'intro') return state;
  const draw = drawFromState(state.deck, state.cursor, state.lastText);
  if (!draw.card) return state;
  const durationMs = rollDurationMs(state.config.timer, rng);
  return {
    ...state,
    phase: 'playing',
    activeWord: draw.card,
    pendingWord: null,
    handoffTo: null,
    roundResult: null,
    deck: draw.deck,
    cursor: draw.cursor,
    lastText: draw.card.text,
    durationMs,
    endsAt: now + durationMs,
  };
}

/** Correct guess: record it, draw the next word, and lock the screen behind a pass handoff. */
export function classicGotIt(state: ClassicState): ClassicState {
  if (state.phase !== 'playing' || !state.activeWord) return state;
  const log = appendResult(state.log, state.activeWord, 'correct');
  const draw = drawFromState(state.deck, state.cursor, state.lastText);
  if (!draw.card) return { ...state, log };
  return {
    ...state,
    phase: 'handoff',
    handoffTo: otherSide(state.holderIndex),
    pendingWord: draw.card,
    log,
    deck: draw.deck,
    cursor: draw.cursor,
    lastText: draw.card.text,
  };
}

/** Skip: new word for the same holder; timer never stops. */
export function classicSkip(state: ClassicState): ClassicState {
  if (state.phase !== 'playing' || !state.activeWord || !state.config.allowSkips) return state;
  const log = appendResult(state.log, state.activeWord, 'skip');
  const draw = drawFromState(state.deck, state.cursor, state.activeWord.text);
  if (!draw.card) return { ...state, log };
  return {
    ...state,
    activeWord: draw.card,
    log,
    deck: draw.deck,
    cursor: draw.cursor,
    lastText: draw.card.text,
  };
}

/** The receiving team taps "Reveal word" — only now does the pass count as complete. */
export function classicReveal(state: ClassicState): ClassicState {
  if (state.phase !== 'handoff' || state.handoffTo == null || !state.pendingWord) return state;
  return {
    ...state,
    phase: 'playing',
    holderIndex: state.handoffTo,
    handoffTo: null,
    activeWord: state.pendingWord,
    pendingWord: null,
  };
}

/**
 * Timer hit zero.
 * - While clueing: the holder is caught, the other side gets +1 and a steal chance.
 * - Mid-pass: the passer is still caught (the pass isn't complete until Reveal), and
 *   there is no steal because the next word was never shown.
 */
export function expireClassic(state: ClassicState): ClassicState {
  if (state.phase !== 'playing' && state.phase !== 'handoff') return state;
  const caught = state.holderIndex;
  const scorer = otherSide(caught);
  const duringHandoff = state.phase === 'handoff';
  const sides: [ClassicSide, ClassicSide] = state.sides.map((side, i) =>
    i === scorer ? { ...side, score: side.score + 1 } : { ...side },
  ) as [ClassicSide, ClassicSide];
  const stealWord = duringHandoff ? null : state.activeWord;
  const roundResult: ClassicRoundResult = {
    caught,
    scorer,
    autoPoint: 1,
    caughtDuringHandoff: duringHandoff,
    stealAttempted: false,
    stealScored: false,
    stealWordText: stealWord?.text ?? null,
    note: duringHandoff
      ? 'Caught mid-pass! The device still belongs to the passer until the next team reveals the word, so there is no steal.'
      : null,
  };
  const base: ClassicState = { ...state, sides, roundResult, endsAt: null, pendingWord: null, handoffTo: null };
  if (sides[scorer].score >= state.config.targetScore) {
    return { ...base, phase: 'roundOver' };
  }
  if (state.config.stealEnabled && stealWord) {
    return { ...base, phase: 'steal' };
  }
  return { ...base, phase: 'roundOver' };
}

export function classicRevealSteal(state: ClassicState): ClassicState {
  if (state.phase !== 'steal') return state;
  return { ...state, phase: 'stealReveal' };
}

export function classicResolveSteal(state: ClassicState, scored: boolean): ClassicState {
  if (state.phase !== 'stealReveal' || !state.roundResult) return state;
  const scorer = state.roundResult.scorer;
  const sides: [ClassicSide, ClassicSide] = state.sides.map((side, i) =>
    i === scorer && scored ? { ...side, score: side.score + 1 } : { ...side },
  ) as [ClassicSide, ClassicSide];
  return {
    ...state,
    sides,
    roundResult: { ...state.roundResult, stealAttempted: true, stealScored: scored },
    phase: 'roundOver',
  };
}

export function classicWinner(state: ClassicState): 0 | 1 | null {
  if (state.sides[0].score >= state.config.targetScore) return 0;
  if (state.sides[1].score >= state.config.targetScore) return 1;
  return null;
}

/** Leave the round-over screen for the final score screen (only valid when someone reached the target). */
export function finishClassic(state: ClassicState): ClassicState {
  if (state.phase !== 'roundOver' || classicWinner(state) == null) return state;
  return { ...state, phase: 'summary' };
}

export function nextClassicRound(state: ClassicState): ClassicState {
  if (state.phase !== 'roundOver' || classicWinner(state) != null) return state;
  const round = state.round + 1;
  return {
    ...state,
    phase: 'intro',
    round,
    holderIndex: ((round - 1) % 2) as 0 | 1,
    handoffTo: null,
    activeWord: null,
    pendingWord: null,
    roundResult: null,
    endsAt: null,
    durationMs: 0,
  };
}

/* ------------------------------------------------------------------ */
/* MARATHON — three rounds, same words, shrinking clue allowance       */
/* ------------------------------------------------------------------ */

export interface MarathonTeam {
  name: string;
  color: PlayerColor;
  score: number;
}

export interface MarathonConfig {
  teamNames: [string, string];
  timer: TimerConfig;
  packIds: string[];
  difficulty: DifficultyChoice;
  bowlSize?: number;
}

export type MarathonRound = 1 | 2 | 3;
export type MarathonPhase = 'handoff' | 'playing' | 'review' | 'roundSummary' | 'summary';

export const MARATHON_TWISTS: Record<MarathonRound, { title: string; rule: string; badge: string }> = {
  1: {
    title: 'Say anything',
    rule: 'Describe, sing, act, or point. Just don’t say the word, a rhyme, or a first letter.',
    badge: 'Round 1 · Talk it out',
  },
  2: {
    title: 'One word only',
    rule: 'Gestures are fair game, but your voice gets one single word per card. Make it count.',
    badge: 'Round 2 · One word',
  },
  3: {
    title: 'No words at all',
    rule: 'Lips sealed. Act it out, mime, hum, or make sound effects. Same words, zero explanations.',
    badge: 'Round 3 · Charades',
  },
};

export interface MarathonState {
  phase: MarathonPhase;
  config: MarathonConfig;
  round: MarathonRound;
  turnInRound: 0 | 1;
  teams: [MarathonTeam, MarathonTeam];
  /** Pool used to pad small bowls. */
  pool: Word[];
  /** Initial 20-card bowl for round 1; replaced by the shared bowl for rounds 2–3. */
  bowlWords: Word[];
  /** Correct words from round 1 after each review, used to build the bowl. */
  round1Correct: Word[];
  queue: Word[];
  card: Word | null;
  results: Result[];
  log: Result[];
  durationMs: number;
  endsAt: number | null;
}

function marathonNormalize(config: MarathonConfig): MarathonConfig {
  const names = config.teamNames.map((n, i) => n.trim().slice(0, 18) || `Team ${i + 1}`);
  return { ...config, teamNames: [names[0], names[1]], bowlSize: clampInt(config.bowlSize ?? 20, 6, 40) };
}

export function createMarathonState(config: MarathonConfig, pool: Word[]): MarathonState {
  const cfg = marathonNormalize(config);
  const bowlSize = cfg.bowlSize ?? 20;
  const bowlWords = shuffle(pool, Math.random).slice(0, bowlSize);
  return {
    phase: 'handoff',
    config: cfg,
    round: 1,
    turnInRound: 0,
    teams: [
      { name: cfg.teamNames[0], color: 'lime', score: 0 },
      { name: cfg.teamNames[1], color: 'violet', score: 0 },
    ],
    pool,
    bowlWords,
    round1Correct: [],
    queue: [],
    card: null,
    results: [],
    log: [],
    durationMs: 0,
    endsAt: null,
  };
}

export function marathonRoundStartTeam(round: MarathonRound): 0 | 1 {
  return ((round - 1) % 2) as 0 | 1;
}

export function marathonCurrentTeam(state: Pick<MarathonState, 'round' | 'turnInRound'>): 0 | 1 {
  return ((marathonRoundStartTeam(state.round) + state.turnInRound) % 2) as 0 | 1;
}

export function startMarathonTurn(state: MarathonState, now: number = Date.now(), rng: () => number = Math.random): MarathonState {
  if (state.phase !== 'handoff') return state;
  const source = state.bowlWords;
  if (source.length === 0) return state;
  const queue = shuffle(source, rng);
  const [card, ...rest] = queue;
  const durationMs = rollDurationMs(state.config.timer, rng);
  return {
    ...state,
    phase: 'playing',
    queue: rest,
    card,
    results: [],
    durationMs,
    endsAt: now + durationMs,
  };
}

function finishMarathonPlay(state: MarathonState): MarathonState {
  return { ...state, phase: 'review', card: null, queue: [], endsAt: null };
}

export function markMarathon(state: MarathonState, outcome: Outcome): MarathonState {
  if (state.phase !== 'playing' || !state.card) return state;
  const results = appendResult(state.results, state.card, outcome);
  if (state.queue.length === 0) {
    return { ...state, results, phase: 'review', card: null, endsAt: null };
  }
  const [next, ...rest] = state.queue;
  return { ...state, results, card: next, queue: rest };
}

export function expireMarathon(state: MarathonState): MarathonState {
  if (state.phase !== 'playing') return state;
  return finishMarathonPlay(state);
}

export function toggleMarathonResult(state: MarathonState, index: number): MarathonState {
  if (state.phase !== 'review') return state;
  return { ...state, results: toggleResultOutcome(state.results, index) };
}

function buildRoundBowl(state: MarathonState, correctFromThisTurn: Result[]): Word[] {
  const byId = new Map(state.pool.map((w) => [w.id, w]));
  const initialMap = new Map(state.bowlWords.map((w) => [w.id, w]));
  const found = new Map<string, Word>();
  for (const word of state.round1Correct) {
    found.set(normalizeWord(word.text), initialMap.get(word.id) ?? byId.get(word.id) ?? word);
  }
  for (const r of correctFromThisTurn) {
    if (r.outcome !== 'correct') continue;
    const word = initialMap.get(r.wordId) ?? byId.get(r.wordId);
    if (word) found.set(normalizeWord(word.text), word);
  }
  const bowl = Array.from(found.values());
  if (bowl.length < 8) {
    const have = new Set(bowl.map((w) => normalizeWord(w.text)));
    for (const w of shuffle(state.pool, Math.random)) {
      if (bowl.length >= 8) break;
      const key = normalizeWord(w.text);
      if (!have.has(key)) {
        have.add(key);
        bowl.push(w);
      }
    }
  }
  return shuffle(bowl, Math.random);
}

export function lockMarathonReview(state: MarathonState): MarathonState {
  if (state.phase !== 'review') return state;
  const teamIdx = marathonCurrentTeam(state);
  const gained = countCorrect(state.results);
  const teams = state.teams.map((t, i) => (i === teamIdx ? { ...t, score: t.score + gained } : { ...t })) as [
    MarathonTeam,
    MarathonTeam,
  ];
  const log = [...state.log, ...state.results];
  const isLastTurnOfRound = state.turnInRound === 1;
  let round1Correct = state.round1Correct;
  let bowlWords = state.bowlWords;

  if (state.round === 1) {
    const byId = new Map([...state.bowlWords, ...state.pool].map((w) => [w.id, w]));
    const existing = new Set(state.round1Correct.map((w) => normalizeWord(w.text)));
    const add: Word[] = [];
    for (const r of state.results) {
      if (r.outcome !== 'correct') continue;
      const word = byId.get(r.wordId);
      const key = normalizeWord(word?.text ?? r.text);
      if (word && !existing.has(key)) {
        existing.add(key);
        add.push(word);
      }
    }
    round1Correct = [...state.round1Correct, ...add];
    if (isLastTurnOfRound) {
      bowlWords = buildRoundBowl({ ...state, round1Correct }, []);
    }
  }

  const base: MarathonState = {
    ...state,
    teams,
    log,
    round1Correct,
    bowlWords,
    results: [],
    queue: [],
    card: null,
    endsAt: null,
    durationMs: 0,
  };
  if (!isLastTurnOfRound) {
    return { ...base, phase: 'handoff', turnInRound: 1 };
  }
  if (state.round < 3) {
    return { ...base, phase: 'roundSummary' };
  }
  return { ...base, phase: 'summary' };
}

export function advanceMarathonRound(state: MarathonState): MarathonState {
  if (state.phase !== 'roundSummary' || state.round >= 3) return state;
  return {
    ...state,
    phase: 'handoff',
    round: (state.round + 1) as MarathonRound,
    turnInRound: 0,
    results: [],
    queue: [],
    card: null,
    durationMs: 0,
    endsAt: null,
  };
}

export function marathonWinners(state: MarathonState): { winners: MarathonTeam[]; tie: boolean; top: number } {
  const { winners, top } = topScorers(state.teams);
  return { winners, tie: winners.length > 1, top };
}

/* ------------------------------------------------------------------ */
/* Result summaries                                                    */
/* ------------------------------------------------------------------ */

export function sortLeaderboard(players: Player[]): Player[] {
  return [...players].sort((a, b) => b.score - a.score);
}
