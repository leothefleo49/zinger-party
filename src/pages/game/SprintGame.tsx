import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Home as HomeIcon,
  RotateCcw,
  Share2,
  SkipForward,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { SprintConfig, SprintState } from '../../lib/engine';
import {
  countCorrect,
  countSkipped,
  expireSprint,
  finalizeSprintTurn,
  markSprint,
  sprintPlayerIndex,
  sprintRoundNumber,
  startSprintTurn,
  toggleSprintResult,
} from '../../lib/engine';
import type { Result } from '../../types';
import { useApp } from '../../store/AppContext';
import { useGameClock } from '../../hooks/useGameClock';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useCountdown, CountdownOverlay } from '../../hooks/useCountdown';
import { clearLocalGame, loadLocalGame, saveLocalGame } from '../../lib/storage';
import { sprintLabel, startSprintSession } from '../../lib/sessions';
import { dailyNumber, describeTimer, localDateKey } from '../../lib/words';
import { playSound, haptic, unlockAudio } from '../../lib/sound';
import { shareOrCopy } from '../../lib/clipboard';
import {
  BigWordCard,
  ClueBanner,
  GameStage,
  GameTopBar,
  PlayerBadge,
  ReviewList,
  ScoreStrip,
  TimerDisplay,
} from '../../components/GameChrome';
import { Confetti } from '../../components/Confetti';
import { QuitModal } from '../../components/QuitModal';
import { buildDailyShareText } from '../../components/DailyCard';

interface SprintEnvelope {
  config: SprintConfig;
  state: SprintState;
}

export function SprintGame() {
  const env = useMemo(() => loadLocalGame<SprintEnvelope>('sprint'), []);
  if (!env?.data?.state || !env.data.config) return <Navigate to="/play/sprint" replace />;
  return <SprintGameInner initial={env.data} />;
}

function SprintGameInner({ initial }: { initial: SprintEnvelope }) {
  const navigate = useNavigate();
  const { allPacks, seenIds, addHistory, markSeen, recordDaily, daily, stats, toast, settings } = useApp();
  const [game, setGame] = useState<SprintState>(initial.state);
  const [quitOpen, setQuitOpen] = useState(false);
  const [dailyOutcome, setDailyOutcome] = useState<{ isNewBest: boolean; best: number; score: number; previousBest: number } | null>(null);
  const [soloBestInfo, setSoloBestInfo] = useState<{ isNewBest: boolean; previousBest: number } | null>(null);
  const recordedRef = useRef(false);
  const lastMarkRef = useRef(0);
  const countdown = useCountdown();

  const config = game.config;
  const isDaily = Boolean(config.isDaily);
  const isParty = config.variant === 'players';
  const playerIndex = sprintPlayerIndex(game);
  const roundNumber = sprintRoundNumber(game);
  const player = game.players[playerIndex] ?? game.players[0];
  const packMap = useMemo(() => new Map(allPacks.map((p) => [p.id, p])), [allPacks]);

  const handleExpire = useCallback(() => {
    playSound('buzz');
    if (settings.haptics) haptic([110, 60, 180]);
    setGame((s) => expireSprint(s));
  }, [settings.haptics]);

  const clock = useGameClock({
    endsAt: game.phase === 'playing' ? game.turn?.endsAt ?? null : null,
    totalMs: game.turn?.durationMs ?? 1000,
    onExpire: handleExpire,
  });

  useWakeLock(game.phase !== 'summary');

  // Save after every state change; the review/summary screens never leave stale saves behind.
  useEffect(() => {
    if (game.phase === 'summary') return;
    saveLocalGame('sprint', sprintLabel(game.config), { config: game.config, state: game });
  }, [game]);

  // Record the finished game exactly once.
  useEffect(() => {
    if (game.phase !== 'summary' || recordedRef.current) return;
    recordedRef.current = true;
    clearLocalGame('sprint');
    playSound('win');
    if (settings.haptics) haptic([40, 40, 90]);
    const finalResults = game.finalResults ?? [];
    const details = finalResults.map((r) => ({ text: r.text, outcome: r.outcome }));
    const totalCorrect = game.players.reduce((sum, p) => sum + p.score, 0);

    if (isDaily && config.dailyKey) {
      const score = game.players[0]?.score ?? 0;
      const previousBest = daily[config.dailyKey]?.best ?? 0;
      const res = recordDaily(config.dailyKey, score);
      setDailyOutcome({ isNewBest: res.isNewBest, best: res.best, score, previousBest });
      addHistory({
        mode: 'daily',
        playedAt: Date.now(),
        title: `Daily Zinger · ${config.dailyKey}`,
        summary: `${score} correct in 60 seconds`,
        winners: [],
        correctWords: score,
        skippedWords: game.skippedTotal,
        bestScore: score,
        details,
      });
    } else if (config.variant === 'solo') {
      const score = game.players[0]?.score ?? 0;
      const previousBest = stats.bestSprint;
      setSoloBestInfo({ isNewBest: score > previousBest, previousBest });
      addHistory({
        mode: 'sprint',
        playedAt: Date.now(),
        title: `Solo Sprint · ${game.players[0]?.name ?? 'You'}`,
        summary: `${score} correct in ${Math.round((game.finalDurationMs ?? 0) / 1000) || 60} seconds`,
        winners: [],
        correctWords: score,
        skippedWords: game.skippedTotal,
        bestScore: score,
        details,
      });
    } else {
      const top = Math.max(...game.players.map((p) => p.score));
      const winners = game.players.filter((p) => p.score === top).map((p) => p.name);
      addHistory({
        mode: 'sprint',
        playedAt: Date.now(),
        title: `Party Sprint · ${game.players.length} players`,
        summary: `${winners.join(' & ')} won with ${top}`,
        winners,
        correctWords: totalCorrect,
        skippedWords: game.skippedTotal,
        details,
      });
    }
    if (finalResults.length > 0) markSeen(finalResults.map((r) => r.wordId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase]);

  const handleMark = useCallback(
    (outcome: 'correct' | 'skip') => {
      const now = performance.now();
      if (now - lastMarkRef.current < 240) return;
      lastMarkRef.current = now;
      unlockAudio();
      playSound(outcome === 'correct' ? 'correct' : 'skip');
      if (settings.haptics) haptic(outcome === 'correct' ? 14 : 10);
      setGame((s) => markSprint(s, outcome));
    },
    [settings.haptics],
  );

  // Desktop keyboard shortcuts on the play field.
  useEffect(() => {
    if (game.phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'g') handleMark('correct');
      if (k === 's' && config.allowSkips) handleMark('skip');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game.phase, config.allowSkips, handleMark]);

  const beginTurn = () => {
    unlockAudio();
    countdown.run(() => setGame((s) => startSprintTurn(s, Date.now())));
  };

  const toggleResult = (index: number) => {
    unlockAudio();
    playSound('toggle');
    setGame((s) => toggleSprintResult(s, index));
  };

  const lockIn = () => {
    if (!game.turn) return;
    if (game.turn.results.length > 0) markSeen(game.turn.results.map((r) => r.wordId));
    playSound('click');
    lastMarkRef.current = performance.now();
    setGame((s) => finalizeSprintTurn(s));
  };

  const rematch = () => {
    const fresh = startSprintSession(config, allPacks, seenIds);
    recordedRef.current = false;
    setDailyOutcome(null);
    setSoloBestInfo(null);
    saveLocalGame('sprint', sprintLabel(fresh.config), { config: fresh.config, state: fresh });
    setGame(fresh);
    playSound('click');
  };

  const shareDaily = async () => {
    if (!dailyOutcome || !config.dailyKey) return;
    const text = buildDailyShareText(config.dailyKey, dailyOutcome.score, stats.dailyStreak);
    const res = await shareOrCopy('My Zinger Daily score', text, `${window.location.origin}/daily`);
    if (res === 'copied') toast('Score copied — go make them jealous.', 'success');
    else if (res === 'failed') toast('Could not share on this device.', 'warn');
  };

  const modeLabel = isDaily
    ? 'Daily Zinger'
    : config.variant === 'solo'
      ? 'Solo Sprint'
      : `Party Sprint · ${game.players.length} players`;

  /* ----------------------------- RENDER ----------------------------- */

  if (game.phase === 'handoff') {
    const timerDesc = describeTimer(config.timer);
    return (
      <GameStage>
        <GameTopBar label={modeLabel} onExit={() => setQuitOpen(true)} />
        <div className="handoff-layout">
          <div className="handoff-orb" style={{ background: `var(--c-${player.color})` }}>
            <PlayerBadge name={player.name} color={player.color} size="lg" />
            <span className="orb-ring" aria-hidden="true" />
          </div>
          <span className="screen-kicker">
            {isParty ? `Round ${roundNumber} of ${config.roundsPerPlayer}` : isDaily ? 'Today’s challenge' : 'One timer. One deck. Go.'}{' '}
            · {player.name}
          </span>
          <h1 className="handoff-title">
            {isParty ? (
              <>
                {player.name}, <span className="marker marker-lime">you’re up!</span>
              </>
            ) : isDaily ? (
              <>
                Daily Zinger{' '}
                <span className="marker marker-lime">#{dailyNumber(config.dailyKey ?? localDateKey())}</span>
              </>
            ) : player.name && player.name !== 'You' ? (
              <>
                Ready to sprint, <span className="marker marker-lime">{player.name}</span>?
              </>
            ) : (
              <>
                Ready to <span className="marker marker-lime">sprint?</span>
              </>
            )}
          </h1>
          <p className="handoff-sub">
            {isParty
              ? 'Hand the phone to the clue-giver. Everyone else, eyes off the screen until they’re ready!'
              : isDaily
                ? 'Everyone gets the same 60-second deck today. Describe each word to a friend, tap Got it when they say it, and fix any mis-taps in the review.'
                : 'Describe each word to your friends in the room — no rhymes, first letters, or pieces of the word. Tap Got it as soon as someone says it.'}
          </p>

          <div className="handoff-facts">
            <div>
              <Clock size={17} />
              <span>Timer</span>
              <b>{timerDesc}</b>
            </div>
            <div>
              <Sparkles size={17} />
              <span>Words</span>
              <b>
                {config.packIds.length} packs · {game.deck.length} cards
              </b>
            </div>
            {!isDaily ? (
              <div>
                <Users size={17} />
                <span>Clues</span>
                <b>
                  {config.clueStyle === 'classic'
                    ? 'Classic rules'
                    : config.clueStyle === 'oneword'
                      ? 'One word per card'
                      : config.clueStyle === 'charades'
                        ? 'Charades — no talking'
                        : config.clueStyle === 'accent'
                          ? 'Accent challenge'
                          : 'Sound effects only'}
                </b>
              </div>
            ) : (
              <div>
                <Sparkles size={17} />
                <span>Bonus</span>
                <b>Mixed packs · 60s on the clock</b>
              </div>
            )}
          </div>

          <ClueBanner style={config.clueStyle} />

          {isParty && game.players.some((p) => p.score > 0) ? (
            <div className="handoff-scores">
              <ScoreStrip entries={game.players} activeIndex={playerIndex} />
            </div>
          ) : null}

          <button type="button" className="btn btn-lime btn-xl handoff-start" onClick={beginTurn}>
            {isParty ? `${player.name} is ready — start` : 'Start the timer'} <ArrowRight size={21} strokeWidth={2.8} />
          </button>
          <p className="game-hint">3… 2… 1… GO! gives everyone a second to get set.</p>
        </div>
        <CountdownOverlay count={countdown.count} />
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  if (game.phase === 'playing' && game.turn && player) {
    const turn = game.turn;
    const liveCorrect = countCorrect(turn.results);
    const liveSkipped = countSkipped(turn.results);
    const pack = turn.card ? packMap.get(turn.card.packId) : undefined;
    const totalTimeSec = Math.round(turn.durationMs / 1000);
    return (
      <GameStage className="playing-stage">
        <GameTopBar
          label={isDaily ? `Daily Zinger · ${totalTimeSec}s` : isParty ? `Sprint · Round ${roundNumber}/${config.roundsPerPlayer}` : 'Solo Sprint'}
          onExit={() => setQuitOpen(true)}
          center={
            isParty ? (
              <span className="game-player-chip">
                <span className="chip-dot" style={{ background: `var(--c-${player.color})` }} />
                {player.name}
              </span>
            ) : undefined
          }
        />

        <div className="play-hud">
          <div className="hud-stat">
            <span className="hud-stat-label">Correct</span>
            <strong>{liveCorrect}</strong>
          </div>
          <TimerDisplay
            remainingMs={clock.remainingMs}
            totalMs={turn.durationMs}
            hidden={config.timer.hidden}
            size="md"
            caption={config.timer.hidden ? undefined : 'left'}
          />
          <div className="hud-stat hud-stat-right">
            <span className="hud-stat-label">Skipped</span>
            <strong>{liveSkipped}</strong>
          </div>
        </div>

        <ClueBanner style={config.clueStyle} compact />

        <BigWordCard
          word={turn.card?.text ?? '…'}
          kicker={turn.card ? 'Your word' : 'No cards left'}
          packHint={pack ? `${pack.emoji} ${pack.name}` : undefined}
        />

        <div className="play-actions">
          <button type="button" className="action-btn action-correct" onClick={() => handleMark('correct')}>
            <span className="action-icon">
              <CheckCircle2 size={30} strokeWidth={2.6} />
            </span>
            <span className="action-copy">
              <b>Got it!</b>
              <small>They said the word</small>
            </span>
          </button>
          {config.allowSkips ? (
            <button type="button" className="action-btn action-skip" onClick={() => handleMark('skip')}>
              <span className="action-icon">
                <SkipForward size={26} strokeWidth={2.8} />
              </span>
              <span className="action-copy">
                <b>Skip</b>
                <small>New word, no point</small>
              </span>
            </button>
          ) : null}
        </div>
        <p className="key-hint">
          Desktop: <kbd>G</kbd> got it{config.allowSkips ? (
            <>
              {' '}
              · <kbd>S</kbd> skip
            </>
          ) : null}{' '}
          · every tap has a short guard against double-taps
        </p>

        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  if (game.phase === 'review' && game.turn && player) {
    const correct = countCorrect(game.turn.results);
    const skipped = countSkipped(game.turn.results);
    const isLast = game.turnNumber + 1 >= game.totalTurns;
    return (
      <GameStage>
        <GameTopBar label={`Sprint review · ${player.name}`} onExit={() => setQuitOpen(true)} />
        <div className="review-screen">
          <div className="review-top">
            <span className="screen-kicker">
              Time! · {isParty ? `Round ${roundNumber}/${config.roundsPerPlayer} · ${player.name}` : isDaily ? 'Daily Zinger' : 'Solo Sprint'}
            </span>
            <h1>
              {correct} correct <span className="review-dot">·</span> {skipped} skipped
            </h1>
            <p>
              Check the tape before locking it in. Did a <b>Skip</b> actually get guessed? Tap that row to flip it to{' '}
              <b>Got it</b> — or flip a generous call the other way. The score updates as you go.
            </p>
          </div>
          <div className="review-scroll">
            <ReviewList
              results={game.turn.results}
              onToggle={toggleResult}
              title="This turn’s tape"
              emptyText="No words were judged this turn. Hit “Lock in” to move on."
            />
          </div>
          <div className="review-footer">
            <div className="review-score-big">
              <span>Turn score</span>
              <strong>{correct}</strong>
            </div>
            <button type="button" className="btn btn-lime btn-xl" onClick={lockIn}>
              {isLast ? 'Lock in & see results' : 'Lock in & pass on'} <ArrowRight size={20} strokeWidth={2.8} />
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  if (game.phase === 'summary') {
    const sorted = [...game.players].sort((a, b) => b.score - a.score);
    const top = sorted[0]?.score ?? 0;
    const winners = sorted.filter((p) => p.score === top);
    const solo = config.variant === 'solo';
    const score = game.players[0]?.score ?? 0;
    const dateLabel = config.dailyKey
      ? new Date(`${config.dailyKey}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
      : '';
    const details: Result[] = game.finalResults ?? [];

    return (
      <GameStage className="summary-stage">
        <Confetti />
        <GameTopBar label={isDaily ? 'Daily Zinger results' : 'Sprint results'} onExit={() => navigate('/')} />
        <div className="summary-screen">
          {isDaily ? (
            <>
              <span className="summary-kicker">Daily Zinger · {dateLabel}</span>
              <h1 className="summary-title">
                {dailyOutcome?.isNewBest ? (
                  <>
                    New daily <span className="marker marker-lime">best!</span>
                  </>
                ) : (
                  <>
                    You got <span className="marker marker-lime">{score}</span> right.
                  </>
                )}
              </h1>
              <p className="summary-sub">
                {score === 0
                  ? 'The buzzer wins this round. Tomorrow’s deck is a fresh start.'
                  : `${score} ${score === 1 ? 'word' : 'words'} guessed correctly in 60 seconds.`}{' '}
                {dailyOutcome
                  ? dailyOutcome.isNewBest
                    ? dailyOutcome.previousBest > 0
                      ? `Previous best: ${dailyOutcome.previousBest}.`
                      : ''
                    : `Today’s best is still ${dailyOutcome.best}.`
                  : ''}
              </p>
              <div className="daily-result-grid">
                <div className="result-stat result-stat-big">
                  <span>Today’s score</span>
                  <strong>{score}</strong>
                </div>
                <div className="result-stat">
                  <span>Today’s best</span>
                  <strong>{dailyOutcome?.best ?? score}</strong>
                </div>
                <div className="result-stat">
                  <span>Current streak</span>
                  <strong>
                    {stats.dailyStreak} {stats.dailyStreak === 1 ? 'day' : 'days'}
                  </strong>
                </div>
                <div className="result-stat">
                  <span>Skipped</span>
                  <strong>{game.skippedTotal}</strong>
                </div>
              </div>
              <div className="summary-actions">
                <button type="button" className="btn btn-lime btn-lg" onClick={shareDaily}>
                  <Share2 size={18} /> Share score
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/daily')}>
                  Back to Daily
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/play/sprint')}>
                  Try a regular sprint
                </button>
              </div>
              {details.length > 0 ? (
                <div className="summary-tape">
                  <ReviewList results={details} compact title="Your tape" />
                </div>
              ) : null}
            </>
          ) : solo ? (
            <>
              <span className="summary-kicker">Solo Sprint · {game.players[0]?.name ?? 'You'}</span>
              <h1 className="summary-title">
                {soloBestInfo?.isNewBest ? (
                  <>
                    New personal <span className="marker marker-lime">best!</span>
                  </>
                ) : (
                  <>
                    You got <span className="marker marker-lime">{score}</span> {score === 1 ? 'word' : 'words'} right.
                  </>
                )}
              </h1>
              <p className="summary-sub">
                {score === 0
                  ? 'The buzzer remains undefeated. Give it another go — you’ll get the next one.'
                  : soloBestInfo && soloBestInfo.previousBest > 0
                    ? soloBestInfo.isNewBest
                      ? `You beat your previous best of ${soloBestInfo.previousBest}.`
                      : `Your personal best is ${soloBestInfo.previousBest}. So close!`
                    : 'Your first solo score is on the board. Now beat it.'}
              </p>
              <div className="solo-score-display">
                <div className="solo-score-number">{score}</div>
                <div className="solo-score-meta">
                  <span>
                    <b>{countCorrect(details)}</b> got it
                  </span>
                  <span>
                    <b>{game.skippedTotal}</b> skipped
                  </span>
                  <span>
                    <b>{stats.bestSprint}</b> personal best
                  </span>
                </div>
              </div>
              <div className="summary-actions">
                <button type="button" className="btn btn-lime btn-lg" onClick={rematch}>
                  <RotateCcw size={18} /> Run it back
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/')}>
                  <HomeIcon size={18} /> Home
                </button>
              </div>
              {details.length > 0 ? (
                <div className="summary-tape">
                  <ReviewList results={details} compact title="Turn tape" />
                </div>
              ) : null}
            </>
          ) : (
            <>
              <span className="summary-kicker">Party Sprint · {game.players.length} players</span>
              <h1 className="summary-title">
                {winners.length > 1 ? (
                  <>
                    It’s a <span className="marker marker-lime">tie!</span>
                  </>
                ) : (
                  <>
                    <span className="marker marker-lime">{winners[0]?.name}</span> takes it!
                  </>
                )}
              </h1>
              <p className="summary-sub">
                {top === 0 ? 'Nobody scored — the buzzer went undefeated. Rematch?' : `${top} correct ${top === 1 ? 'word' : 'words'} at the top. ${winners.map((w) => w.name).join(' & ')} ${winners.length > 1 ? 'share' : 'claims'} the crown.`}
              </p>
              <div className="leaderboard">
                {sorted.map((p, i) => (
                  <div key={p.id} className={`leaderboard-row ${winners.some((w) => w.id === p.id) ? 'winner' : ''}`}>
                    <span className="leaderboard-rank">{i + 1}</span>
                    <PlayerBadge name={p.name} color={p.color} />
                    <span className="leaderboard-name">{p.name}</span>
                    <div className="leaderboard-bar">
                      <span style={{ width: `${top > 0 ? Math.max(6, (p.score / top) * 100) : 0}%`, background: `var(--c-${p.color})` }} />
                    </div>
                    <span className="leaderboard-score">{p.score}</span>
                    {winners.some((w) => w.id === p.id) && top > 0 ? <Trophy size={18} className="leaderboard-crown" /> : null}
                  </div>
                ))}
              </div>
              <div className="summary-actions">
                <button type="button" className="btn btn-lime btn-lg" onClick={rematch}>
                  <RotateCcw size={18} /> Rematch · same crews
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/play/sprint')}>
                  Change setup
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/')}>
                  <HomeIcon size={18} /> Home
                </button>
              </div>
              {details.length > 0 ? (
                <div className="summary-tape">
                  <ReviewList results={details} compact title="Last turn’s tape" />
                </div>
              ) : null}
            </>
          )}
        </div>
      </GameStage>
    );
  }

  if (isDaily) return <Navigate to="/daily" replace />;
  return <Navigate to="/play/sprint" replace />;
}
