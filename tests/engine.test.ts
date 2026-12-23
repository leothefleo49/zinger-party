import { describe, expect, it } from 'vitest';
import type { Word } from '../src/types';
import {
  advanceMarathonRound,
  classicGotIt,
  classicResolveSteal,
  classicReveal,
  classicRevealSteal,
  classicSkip,
  classicWinner,
  countCorrect,
  countSkipped,
  createClassicState,
  createMarathonState,
  createSprintState,
  expireClassic,
  expireMarathon,
  expireSprint,
  finalizeSprintTurn,
  finishClassic,
  lockMarathonReview,
  marathonCurrentTeam,
  marathonRoundStartTeam,
  marathonWinners,
  markMarathon,
  markSprint,
  nextClassicRound,
  sprintPlayerIndex,
  sprintRoundNumber,
  startClassicRound,
  startMarathonTurn,
  startSprintTurn,
  toggleMarathonResult,
  toggleSprintResult,
  toggleResultOutcome,
  type ClassicConfig,
  type MarathonConfig,
  type SprintConfig,
} from '../src/lib/engine';

const words: Word[] = Array.from({ length: 40 }, (_, i) => ({
  id: `test:w${i + 1}`,
  text: `Word ${i + 1}`,
  level: 2,
  packId: 'test',
}));

const sprintConfig: SprintConfig = {
  variant: 'solo',
  playerNames: ['You'],
  roundsPerPlayer: 1,
  timer: { mode: 'fixed', seconds: 60, min: 30, max: 60, hidden: false },
  clueStyle: 'classic',
  packIds: ['test'],
  difficulty: 'mixed',
  allowSkips: true,
};

const classicConfig: ClassicConfig = {
  sideNames: ['Lime', 'Coral'],
  targetScore: 5,
  timer: { mode: 'range', seconds: 60, min: 30, max: 40, hidden: true },
  clueStyle: 'classic',
  packIds: ['test'],
  difficulty: 'mixed',
  allowSkips: true,
  stealEnabled: true,
};

const marathonConfig: MarathonConfig = {
  teamNames: ['Lime', 'Violet'],
  timer: { mode: 'fixed', seconds: 45, min: 30, max: 60, hidden: false },
  packIds: ['test'],
  difficulty: 'mixed',
  bowlSize: 12,
};

describe('shared result helpers', () => {
  it('toggles outcomes and counts correctly', () => {
    const results = [
      { wordId: 'a', text: 'A', outcome: 'correct' as const },
      { wordId: 'b', text: 'B', outcome: 'skip' as const },
    ];
    const flipped = toggleResultOutcome(results, 1);
    expect(flipped[1].outcome).toBe('correct');
    expect(results[1].outcome).toBe('skip');
    expect(countCorrect(flipped)).toBe(2);
    expect(countSkipped(flipped)).toBe(0);
    expect(toggleResultOutcome(results, 99)).toBe(results);
  });
});

describe('Sprint', () => {
  it('runs a solo turn: mark, skip guard, expire, review, flip and lock', () => {
    let s = createSprintState(sprintConfig, words, 1000);
    expect(s.phase).toBe('handoff');
    expect(s.totalTurns).toBe(1);
    const now = 5000;
    s = startSprintTurn(s, now, () => 0.5);
    expect(s.phase).toBe('playing');
    expect(s.turn?.endsAt).toBe(now + 60000);
    expect(s.turn?.card?.text).toBe('Word 1');
    s = markSprint(s, 'correct');
    expect(s.turn?.card?.text).toBe('Word 2');
    s = markSprint(s, 'skip');
    expect(s.turn?.card?.text).toBe('Word 3');
    s = expireSprint(s);
    expect(s.phase).toBe('review');
    expect(s.turn?.results.map((r) => r.outcome)).toEqual(['correct', 'skip']);
    s = toggleSprintResult(s, 1);
    expect(s.turn?.results.map((r) => r.outcome)).toEqual(['correct', 'correct']);
    expect(countCorrect(s.turn!.results)).toBe(2);
    s = finalizeSprintTurn(s);
    expect(s.phase).toBe('summary');
    expect(s.players[0].score).toBe(2);
    expect(s.skippedTotal).toBe(0);
    expect(s.finalDurationMs).toBe(60000);
    expect(s.finalResults).toHaveLength(2);
  });

  it('blocks skips when disabled and ignores actions outside playing/review', () => {
    const noSkip = { ...sprintConfig, allowSkips: false };
    let s = createSprintState(noSkip, words);
    s = markSprint(s, 'correct'); // ignored in handoff
    expect(s.phase).toBe('handoff');
    s = startSprintTurn(s, 0, () => 0.2);
    s = markSprint(s, 'skip');
    expect(s.turn?.results).toHaveLength(0);
    expect(s.turn?.card?.text).toBe('Word 1');
    s = markSprint(s, 'correct');
    expect(s.turn?.results).toHaveLength(1);
    s = expireSprint(s);
    s = toggleSprintResult(s, 0);
    s = finalizeSprintTurn(s);
    expect(s.players[0].score).toBe(0);
    expect(s.skippedTotal).toBe(1);
  });

  it('rotates players through rounds and tracks individual scores', () => {
    const party: SprintConfig = {
      ...sprintConfig,
      variant: 'players',
      playerNames: ['Sam', 'Alex'],
      roundsPerPlayer: 2,
      timer: { mode: 'range', seconds: 60, min: 10, max: 12, hidden: true },
    };
    let s = createSprintState(party, words, 100);
    expect(s.players.map((p) => p.name)).toEqual(['Sam', 'Alex']);
    expect(s.totalTurns).toBe(4);
    expect(sprintPlayerIndex(s)).toBe(0);
    expect(sprintRoundNumber(s)).toBe(1);

    // Turn 1: Sam scores 2
    s = startSprintTurn(s, 0, () => 0);
    expect(s.turn?.durationMs).toBe(10000);
    s = markSprint(s, 'correct');
    s = markSprint(s, 'correct');
    s = expireSprint(s);
    s = finalizeSprintTurn(s);
    expect(s.phase).toBe('handoff');
    expect(sprintPlayerIndex(s)).toBe(1);
    expect(sprintRoundNumber(s)).toBe(1);

    // Turn 2: Alex scores 1
    s = startSprintTurn(s, 0, () => 0.99);
    expect(s.turn?.durationMs).toBe(12000);
    s = markSprint(s, 'correct');
    s = expireSprint(s);
    s = finalizeSprintTurn(s);
    expect(sprintPlayerIndex(s)).toBe(0);
    expect(sprintRoundNumber(s)).toBe(2);

    // Turn 3: Sam scores 1, Turn 4: Alex scores 3
    s = startSprintTurn(s, 0);
    s = markSprint(s, 'correct');
    s = expireSprint(s);
    s = finalizeSprintTurn(s);
    s = startSprintTurn(s, 0);
    s = markSprint(s, 'correct');
    s = markSprint(s, 'skip');
    s = markSprint(s, 'correct');
    s = expireSprint(s);
    s = finalizeSprintTurn(s);
    expect(s.phase).toBe('summary');
    expect(s.players.map((p) => p.score)).toEqual([3, 3]);
    expect(s.skippedTotal).toBe(1);
  });

  it('recycles small decks without repeating the previous card immediately', () => {
    const two = words.slice(0, 2);
    let s = createSprintState(sprintConfig, two, 0);
    s = startSprintTurn(s, 0);
    expect(s.turn?.card?.text).toBe('Word 1');
    s = markSprint(s, 'correct');
    expect(s.turn?.card?.text).toBe('Word 2');
    s = markSprint(s, 'correct');
    expect(s.turn?.card?.text).toBe('Word 1');
  });
});

describe('Classic Hot Potato', () => {
  function started(seed = 0) {
    let s = createClassicState(classicConfig, words);
    s = startClassicRound(s, 10_000, () => seed);
    return s;
  }

  it('reveals a word, records Got it and enters a hidden handoff while the clock keeps its end time', () => {
    let s = started(0);
    expect(s.phase).toBe('playing');
    expect(s.holderIndex).toBe(0);
    expect(s.endsAt).toBe(10_000 + 30_000);
    expect(s.activeWord?.text).toBe('Word 1');
    const endsAt = s.endsAt;
    s = classicGotIt(s);
    expect(s.phase).toBe('handoff');
    expect(s.handoffTo).toBe(1);
    expect(s.pendingWord?.text).toBe('Word 2');
    expect(s.endsAt).toBe(endsAt);
    expect(s.log[0].outcome).toBe('correct');
    s = classicReveal(s);
    expect(s.phase).toBe('playing');
    expect(s.holderIndex).toBe(1);
    expect(s.activeWord?.text).toBe('Word 2');
    expect(s.pendingWord).toBeNull();
  });

  it('skip draws a new word for the same holder and logs it', () => {
    let s = started(0);
    s = classicSkip(s);
    expect(s.phase).toBe('playing');
    expect(s.holderIndex).toBe(0);
    expect(s.activeWord?.text).toBe('Word 2');
    expect(s.log[0].outcome).toBe('skip');
  });

  it('buzz while clueing: other team +1, steal chance, +1 for a correct steal, then round over', () => {
    let s = started(0); // 30s
    // clue one correct and reveal to team 1
    s = classicGotIt(s);
    s = classicReveal(s);
    s = expireClassic(s);
    expect(s.phase).toBe('steal');
    expect(s.sides[0].score).toBe(1); // team 1 (other side) got the auto point
    expect(s.roundResult).toMatchObject({ caught: 1, scorer: 0, autoPoint: 1, caughtDuringHandoff: false, stealWordText: 'Word 2' });
    expect(classicWinner(s)).toBeNull();
    s = classicRevealSteal(s);
    expect(s.phase).toBe('stealReveal');
    s = classicResolveSteal(s, true);
    expect(s.phase).toBe('roundOver');
    expect(s.sides[0].score).toBe(2);
    expect(s.roundResult?.stealScored).toBe(true);
    expect(s.endsAt).toBeNull();
    s = nextClassicRound(s);
    expect(s.round).toBe(2);
    expect(s.phase).toBe('intro');
    expect(s.holderIndex).toBe(1);
    expect(s.sides[0].score).toBe(2);
  });

  it('buzz mid-pass catches the passer and skips the steal', () => {
    let s = started(0);
    s = classicGotIt(s);
    expect(s.phase).toBe('handoff');
    s = expireClassic(s);
    expect(s.phase).toBe('roundOver');
    expect(s.roundResult).toMatchObject({ caught: 0, scorer: 1, autoPoint: 1, caughtDuringHandoff: true, stealWordText: null });
    expect(s.sides[1].score).toBe(1);
    expect(s.roundResult?.note).toContain('mid-pass');
  });

  it('reaching the target wins, and a steal can also clinch it', () => {
    let s = createClassicState({ ...classicConfig, targetScore: 3, timer: { ...classicConfig.timer, mode: 'fixed', seconds: 20 } }, words);
    // Round 1: team 0 caught, team 1 gets 1 + steal 1 = 2
    s = startClassicRound(s, 0);
    s = expireClassic(s);
    s = classicRevealSteal(s);
    s = classicResolveSteal(s, true);
    expect(s.sides[1].score).toBe(2);
    expect(classicWinner(s)).toBeNull();
    s = nextClassicRound(s);
    expect(s.holderIndex).toBe(1);
    // Round 2: team 1 caught, team 0 gets 1 + steal 1 = 2 (not 3 yet because target is 3, still no)
    s = startClassicRound(s, 1000);
    s = expireClassic(s);
    s = classicRevealSteal(s);
    s = classicResolveSteal(s, true);
    expect(s.sides[0].score).toBe(2);
    expect(classicWinner(s)).toBeNull();
    s = nextClassicRound(s);
    // Round 3: team 0 caught, team 1 gets auto +1 -> 3, steal is skipped because target reached
    s = startClassicRound(s, 2000);
    s = expireClassic(s);
    expect(s.sides[1].score).toBe(3);
    expect(s.phase).toBe('roundOver');
    expect(classicWinner(s)).toBe(1);
    expect(finishClassic(s).phase).toBe('summary');
    expect(nextClassicRound(s)).toBe(s);
  });

  it('disables steal when configured off and handles skips disabled', () => {
    const cfg = { ...classicConfig, stealEnabled: false, allowSkips: false, timer: { ...classicConfig.timer, mode: 'fixed' as const, seconds: 20 } };
    let s = createClassicState(cfg, words);
    s = startClassicRound(s, 0);
    s = classicSkip(s);
    expect(s.log).toHaveLength(0);
    s = expireClassic(s);
    expect(s.phase).toBe('roundOver');
    expect(s.sides[1].score).toBe(1);
    expect(s.sides[0].score).toBe(0);
  });
});

describe('3-Round Marathon', () => {
  it('builds the shared bowl from round-1 correct words (padded to at least 8)', () => {
    let s = createMarathonState(marathonConfig, words);
    expect(s.bowlWords).toHaveLength(12);
    expect(marathonCurrentTeam(s)).toBe(0);
    expect(marathonRoundStartTeam(2)).toBe(1);

    // Round 1, turn 0: team 0 gets 2 correct, 1 skip
    s = startMarathonTurn(s, 0, () => 0.1);
    const wordA = s.card!.text;
    s = markMarathon(s, 'correct');
    s = markMarathon(s, 'skip');
    const wordB = s.card!.text;
    s = markMarathon(s, 'correct');
    s = expireMarathon(s);
    expect(s.phase).toBe('review');
    expect(s.results.map((r) => r.outcome)).toEqual(['correct', 'skip', 'correct']);
    s = toggleMarathonResult(s, 1); // flip skip to correct
    s = lockMarathonReview(s);
    expect(s.phase).toBe('handoff');
    expect(s.turnInRound).toBe(1);
    expect(s.teams[0].score).toBe(3);
    expect(marathonCurrentTeam(s)).toBe(1);

    // Round 1, turn 1: team 1 gets 1 correct, then time expires
    s = startMarathonTurn(s, 0);
    s = markMarathon(s, 'correct');
    s = expireMarathon(s);
    s = lockMarathonReview(s);
    expect(s.phase).toBe('roundSummary');
    expect(s.teams[1].score).toBe(1);
    expect(s.bowlWords.length).toBeGreaterThanOrEqual(8);
    const bowlTexts = s.bowlWords.map((w) => w.text);
    expect(bowlTexts).toContain(wordA);
    expect(bowlTexts).toContain(wordB);
    expect(new Set(bowlTexts).size).toBe(bowlTexts.length);

    // Advance to Round 2. Team 1 starts (roundStartTeam(2) = 1)
    s = advanceMarathonRound(s);
    expect(s.round).toBe(2);
    expect(s.turnInRound).toBe(0);
    expect(s.phase).toBe('handoff');
    expect(marathonCurrentTeam(s)).toBe(1);
    const bowlBefore = s.bowlWords.map((w) => w.text).sort();

    // Round 2: clear the entire bowl for team 1 early (no time expiry)
    s = startMarathonTurn(s, 0);
    let guard = 0;
    while (s.phase === 'playing' && guard++ < 50) {
      s = markMarathon(s, 'correct');
    }
    expect(s.phase).toBe('review');
    expect(s.results.every((r) => r.outcome === 'correct')).toBe(true);
    s = lockMarathonReview(s);
    expect(s.teams[1].score).toBe(1 + bowlBefore.length);
    expect(marathonCurrentTeam(s)).toBe(0);
    s = startMarathonTurn(s, 0);
    s = expireMarathon(s);
    s = lockMarathonReview(s);
    expect(s.phase).toBe('roundSummary');
    expect(s.bowlWords.map((w) => w.text).sort()).toEqual(bowlBefore);

    // Round 3 is charades; complete both turns quickly
    s = advanceMarathonRound(s);
    expect(s.round).toBe(3);
    expect(marathonCurrentTeam(s)).toBe(0);
    s = startMarathonTurn(s, 0);
    s = markMarathon(s, 'correct');
    s = expireMarathon(s);
    s = lockMarathonReview(s);
    s = startMarathonTurn(s, 0);
    s = markMarathon(s, 'skip');
    s = expireMarathon(s);
    s = lockMarathonReview(s);
    expect(s.phase).toBe('summary');
    const { winners, tie, top } = marathonWinners(s);
    expect(tie).toBe(false);
    expect(top).toBe(Math.max(...s.teams.map((t) => t.score)));
    expect(winners).toHaveLength(1);
    expect(s.log.length).toBeGreaterThanOrEqual(5);
  });

  it('supports a tie and clamps weird config values', () => {
    const s = createMarathonState({ ...marathonConfig, bowlSize: 1000, teamNames: ['', ''] }, words.slice(0, 20));
    expect(s.config.bowlSize).toBe(40);
    expect(s.teams.map((t) => t.name)).toEqual(['Team 1', 'Team 2']);
    const tied = {
      ...s,
      teams: [
        { ...s.teams[0], score: 4 },
        { ...s.teams[1], score: 4 },
      ] as typeof s.teams,
    };
    const res = marathonWinners(tied);
    expect(res.tie).toBe(true);
    expect(res.winners).toHaveLength(2);
    expect(res.top).toBe(4);
  });
});
