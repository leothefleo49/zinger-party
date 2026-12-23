import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Home as HomeIcon,
  MessageCircle,
  MicOff,
  RotateCcw,
  SkipForward,
  Trophy,
} from 'lucide-react';
import type { MarathonConfig, MarathonRound, MarathonState } from '../../lib/engine';
import {
  advanceMarathonRound,
  countCorrect,
  countSkipped,
  createMarathonState,
  expireMarathon,
  lockMarathonReview,
  marathonCurrentTeam,
  marathonRoundStartTeam,
  marathonWinners,
  markMarathon,
  MARATHON_TWISTS,
  startMarathonTurn,
  toggleMarathonResult,
} from '../../lib/engine';
import { useApp } from '../../store/AppContext';
import { useGameClock } from '../../hooks/useGameClock';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useCountdown, CountdownOverlay } from '../../hooks/useCountdown';
import { clearLocalGame, loadLocalGame, saveLocalGame } from '../../lib/storage';
import { MARATHON_TIMER, marathonLabel, marathonPool } from '../../lib/sessions';
import { describeTimer } from '../../lib/words';
import { haptic, playSound, unlockAudio } from '../../lib/sound';
import {
  BigWordCard,
  GameStage,
  GameTopBar,
  PlayerBadge,
  ReviewList,
  ScoreStrip,
  TimerDisplay,
} from '../../components/GameChrome';
import { QuitModal } from '../../components/QuitModal';
import { Confetti } from '../../components/Confetti';

interface MarathonEnvelope {
  config: MarathonConfig;
  state: MarathonState;
}

const ROUND_ICONS: Record<MarathonRound, typeof MessageCircle> = {
  1: MessageCircle,
  2: Trophy,
  3: MicOff,
};

const ROUND_EMOJI: Record<MarathonRound, string> = { 1: '💬', 2: '1️⃣', 3: '🤐' };

export function MarathonGame() {
  const env = useMemo(() => loadLocalGame<MarathonEnvelope>('marathon'), []);
  if (!env?.data?.state || !env.data.config) return <Navigate to="/play/marathon" replace />;
  return <MarathonGameInner initial={env.data} />;
}

function MarathonGameInner({ initial }: { initial: MarathonEnvelope }) {
  const navigate = useNavigate();
  const { allPacks, seenIds, addHistory, markSeen, settings } = useApp();
  const [game, setGame] = useState<MarathonState>(initial.state);
  const [quitOpen, setQuitOpen] = useState(false);
  const countdown = useCountdown();
  const recordedRef = useRef(false);
  const lastTapRef = useRef(0);

  const config = game.config;
  const timer = config.timer ?? MARATHON_TIMER;
  const packMap = useMemo(() => new Map(allPacks.map((p) => [p.id, p])), [allPacks]);
  const teamIndex = marathonCurrentTeam(game);
  const team = game.teams[teamIndex];
  const otherTeam = game.teams[teamIndex === 0 ? 1 : 0];
  const twist = MARATHON_TWISTS[game.round];
  const cardPack = game.card ? packMap.get(game.card.packId) : undefined;
  const scoreEntries = game.teams.map((t) => ({ name: t.name, color: t.color, score: t.score }));

  const handleExpire = useCallback(() => {
    playSound('buzz');
    if (settings.haptics) haptic([120, 60, 190]);
    setGame((s) => expireMarathon(s));
  }, [settings.haptics]);

  const clock = useGameClock({
    endsAt: game.phase === 'playing' ? game.endsAt : null,
    totalMs: game.durationMs || 1000,
    onExpire: handleExpire,
  });

  useWakeLock(game.phase !== 'summary');

  useEffect(() => {
    if (game.phase === 'summary') return;
    saveLocalGame('marathon', marathonLabel(game.config), { config: game.config, state: game });
  }, [game]);

  useEffect(() => {
    if (game.phase !== 'summary' || recordedRef.current) return;
    recordedRef.current = true;
    clearLocalGame('marathon');
    playSound('win');
    if (settings.haptics) haptic([40, 40, 100]);
    const { winners, tie, top } = marathonWinners(game);
    const scoreLine = `${game.teams[0].score}–${game.teams[1].score}`;
    addHistory({
      mode: 'marathon',
      playedAt: Date.now(),
      title: marathonLabel(game.config),
      summary: tie ? `Tied ${scoreLine} after three rounds` : `${winners[0].name} won ${scoreLine} after three rounds`,
      winners: tie ? winners.map((w) => w.name) : [winners[0].name],
      correctWords: countCorrect(game.log),
      skippedWords: countSkipped(game.log),
      bestScore: top,
      details: game.log.map((r) => ({ text: r.text, outcome: r.outcome })),
    });
    markSeen(game.log.map((r) => r.wordId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase]);

  const beginTurn = () => {
    unlockAudio();
    countdown.run(() => setGame((s) => startMarathonTurn(s, Date.now())));
  };

  const handleMark = useCallback(
    (outcome: 'correct' | 'skip') => {
      const now = performance.now();
      if (now - lastTapRef.current < 240) return;
      lastTapRef.current = now;
      unlockAudio();
      playSound(outcome === 'correct' ? 'correct' : 'skip');
      if (settings.haptics) haptic(outcome === 'correct' ? 14 : 10);
      setGame((s) => markMarathon(s, outcome));
    },
    [settings.haptics],
  );

  useEffect(() => {
    if (game.phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'g') handleMark('correct');
      if (k === 's') handleMark('skip');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game.phase, handleMark]);

  const toggleResult = (index: number) => {
    unlockAudio();
    playSound('toggle');
    setGame((s) => toggleMarathonResult(s, index));
  };

  const lockReview = () => {
    if (game.results.length > 0) markSeen(game.results.map((r) => r.wordId));
    playSound('click');
    setGame((s) => lockMarathonReview(s));
  };

  const rematch = () => {
    const pool = marathonPool(config, allPacks, seenIds);
    const fresh = createMarathonState(config, pool);
    recordedRef.current = false;
    saveLocalGame('marathon', marathonLabel(fresh.config), { config: fresh.config, state: fresh });
    setGame(fresh);
    playSound('click');
  };

  /* ----------------------------- HANDOFF ----------------------------- */
  if (game.phase === 'handoff') {
    const isKickoff = game.round === 1 && game.turnInRound === 0 && game.log.length === 0;
    const RoundIcon = ROUND_ICONS[game.round];
    return (
      <GameStage>
        <GameTopBar label={`Marathon · Round ${game.round}`} onExit={() => setQuitOpen(true)} />
        <div className="marathon-handoff">
          <div className="round-stepper" aria-label={`Round ${game.round} of 3`}>
            {([1, 2, 3] as MarathonRound[]).map((r) => (
              <span key={r} className={`round-step ${r === game.round ? 'active' : ''} ${r < game.round ? 'done' : ''}`}>
                {ROUND_EMOJI[r]} <span>Round {r}</span>
              </span>
            ))}
          </div>
          <span className="screen-kicker">
            {isKickoff ? 'The 3-round marathon' : `Round ${game.round} · ${game.turnInRound === 0 ? 'First turn' : 'Second turn'}`}
          </span>
          <h1 className="handoff-title">
            {isKickoff ? (
              <>
                Same words. <span className="marker marker-violet">Three rounds.</span> Rising chaos.
              </>
            ) : (
              <>
                {team.name}, <span className="marker marker-violet">your turn!</span>
              </>
            )}
          </h1>
          <div className="twist-hero">
            <span className="twist-emoji">{ROUND_EMOJI[game.round]}</span>
            <div>
              <span className="twist-kicker">
                <RoundIcon size={15} /> {twist.badge}
              </span>
              <strong>{twist.title}</strong>
              <p>{twist.rule}</p>
            </div>
          </div>
          <div className="handoff-facts">
            <div>
              <Crown size={17} />
              <span>Clue-giver</span>
              <b>{team.name}</b>
            </div>
            <div>
              <Clock size={17} />
              <span>Timer</span>
              <b>{describeTimer(timer)}</b>
            </div>
            <div>
              <Trophy size={17} />
              <span>In the bowl</span>
              <b>
                {game.round === 1
                  ? `${game.bowlWords.length} fresh words`
                  : `${game.bowlWords.length} words from Round 1`}
              </b>
            </div>
          </div>
          <div className="handoff-scores">
            <ScoreStrip entries={scoreEntries} activeIndex={teamIndex} />
          </div>
          <div className="handoff-team-orb" style={{ background: `var(--c-${team.color})` }}>
            <PlayerBadge name={team.name} color={team.color} size="lg" />
          </div>
          <button type="button" className="btn btn-lime btn-xl handoff-start" onClick={beginTurn}>
            Start {team.name}’s turn <ArrowRight size={21} strokeWidth={2.8} />
          </button>
          <p className="game-hint">3… 2… 1… GO! before the timer starts.</p>
        </div>
        <CountdownOverlay count={countdown.count} />
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- PLAYING ----------------------------- */
  if (game.phase === 'playing' && game.card) {
    const liveCorrect = countCorrect(game.results);
    return (
      <GameStage className="playing-stage marathon-play">
        <GameTopBar
          label={`Marathon · Round ${game.round}`}
          onExit={() => setQuitOpen(true)}
          center={
            <span className="game-player-chip">
              <span className="chip-dot" style={{ background: `var(--c-${team.color})` }} />
              {team.name} clues
            </span>
          }
        />
        <ScoreStrip entries={scoreEntries} activeIndex={teamIndex} label="Scoreboard" />
        <div className="play-hud">
          <div className="hud-stat">
            <span className="hud-stat-label">This turn</span>
            <strong>{liveCorrect}</strong>
          </div>
          <TimerDisplay
            remainingMs={clock.remainingMs}
            totalMs={game.durationMs}
            hidden={timer.hidden}
            size="md"
            caption={timer.hidden ? undefined : 'left'}
          />
          <div className="hud-stat hud-stat-right">
            <span className="hud-stat-label">Bowl left</span>
            <strong>{game.queue.length + 1}</strong>
          </div>
        </div>
        <div className={`twist-banner twist-${game.round}`}>
          <span className="twist-banner-emoji">{ROUND_EMOJI[game.round]}</span>
          <div>
            <strong>{twist.badge}</strong>
            <span>{twist.title} — {game.round === 1 ? 'no rhymes, first letters, or pieces of the word.' : game.round === 2 ? 'one single word from your voice. Gestures allowed.' : 'no talking. Mime, point, hum, sound effects.'}</span>
          </div>
        </div>
        <BigWordCard
          word={game.card.text}
          kicker={`${team.name} clues`}
          packHint={cardPack ? `${cardPack.emoji} ${cardPack.name}` : undefined}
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
          <button type="button" className="action-btn action-skip" onClick={() => handleMark('skip')}>
            <span className="action-icon">
              <SkipForward size={26} strokeWidth={2.8} />
            </span>
            <span className="action-copy">
              <b>Skip</b>
              <small>Set it aside, no point</small>
            </span>
          </button>
        </div>
        <p className="key-hint">
          Desktop: <kbd>G</kbd> got it · <kbd>S</kbd> skip · the turn ends when the bowl or timer runs out
        </p>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- REVIEW ----------------------------- */
  if (game.phase === 'review') {
    const correct = countCorrect(game.results);
    const skipped = countSkipped(game.results);
    const lastTurn = game.turnInRound === 1;
    const lastRound = game.round === 3;
    const nextLabel = !lastTurn
      ? `Lock in & pass to ${otherTeam.name}`
      : !lastRound
        ? `Lock in & see Round ${game.round} scores`
        : 'Lock in & see final scores';
    return (
      <GameStage>
        <GameTopBar label={`Marathon review · Round ${game.round}`} onExit={() => setQuitOpen(true)} />
        <div className="review-screen">
          <div className="review-top">
            <span className="screen-kicker">
              Time! · Round {game.round} · {team.name} · {twist.title}
            </span>
            <h1>
              {correct} correct <span className="review-dot">·</span> {skipped} skipped
            </h1>
            <p>
              Check this turn’s tape. A word that was actually guessed but logged as skipped? Tap it to flip it to{' '}
              <b>Got it</b>. Round 1 correct words become the shared bowl for Rounds 2 and 3, so every flip matters.
            </p>
          </div>
          <div className="review-scroll">
            <ReviewList
              results={game.results}
              onToggle={toggleResult}
              title={`${team.name}’s tape`}
              emptyText="No words were judged this turn. Lock in to keep the game moving."
            />
          </div>
          <div className="review-footer">
            <div className="review-score-big">
              <span>{team.name} adds</span>
              <strong>+{correct}</strong>
            </div>
            <button type="button" className="btn btn-lime btn-xl" onClick={lockReview}>
              {nextLabel} <ArrowRight size={20} strokeWidth={2.8} />
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- ROUND SUMMARY ----------------------------- */
  if (game.phase === 'roundSummary') {
    const nextRound = (game.round + 1) as MarathonRound;
    const nextTwist = MARATHON_TWISTS[nextRound];
    const nextTeam = game.teams[marathonRoundStartTeam(nextRound)];
    return (
      <GameStage className="summary-stage">
        <GameTopBar label={`Marathon · Round ${game.round} complete`} onExit={() => setQuitOpen(true)} />
        <div className="summary-screen">
          <span className="summary-kicker">Round {game.round} complete · {twist.title}</span>
          <h1 className="summary-title">
            {game.round === 1 ? (
              <>
                The bowl is <span className="marker marker-violet">set!</span>
              </>
            ) : (
              <>
                Two down, <span className="marker marker-violet">one to go.</span>
              </>
            )}
          </h1>
          <p className="summary-sub">
            {game.round === 1
              ? `Nice clue-giving. ${game.bowlWords.length} words are going into the shared bowl for Rounds 2 and 3. They’re about to get a lot harder to explain.`
              : `Round 2 is in the books. The same ${game.bowlWords.length}-word bowl comes back for the grand finale — and nobody is allowed to say a single word.`}
          </p>
          <ScoreStrip entries={scoreEntries} />
          <div className="bowl-preview" aria-label="Words in the shared bowl">
            {game.bowlWords.map((w) => (
              <span key={w.id} className="bowl-chip">
                {w.text}
              </span>
            ))}
          </div>
          <div className="next-round-card">
            <span className="next-round-emoji">{ROUND_EMOJI[nextRound]}</span>
            <div>
              <span className="screen-kicker">Up next · Round {nextRound}</span>
              <strong>{nextTwist.title}</strong>
              <p>{nextTwist.rule}</p>
              <small>
                {nextTeam.name} {nextRound === 2 ? 'clues first in Round 2' : 'clues first in Round 3'}.
              </small>
            </div>
          </div>
          <div className="summary-actions">
            <button
              type="button"
              className="btn btn-lime btn-lg"
              onClick={() => {
                playSound('click');
                setGame((s) => advanceMarathonRound(s));
              }}
            >
              Start Round {nextRound} · {nextTeam.name} <ArrowRight size={18} />
            </button>
            <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/')}>
              <HomeIcon size={18} /> Save &amp; exit
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- FINAL SUMMARY ----------------------------- */
  if (game.phase === 'summary') {
    const { winners, tie, top } = marathonWinners(game);
    const correct = countCorrect(game.log);
    const skipped = countSkipped(game.log);
    return (
      <GameStage className="summary-stage">
        <Confetti intensity={1.3} />
        <GameTopBar label="Marathon results" onExit={() => navigate('/')} />
        <div className="summary-screen">
          <span className="summary-kicker">3-Round Marathon · Final scores</span>
          <h1 className="summary-title">
            {tie ? (
              <>
                Dead <span className="marker marker-violet">heat!</span>
              </>
            ) : (
              <>
                <span className="marker marker-violet">{winners[0].name}</span> take{winners[0].name.endsWith('s') ? '' : 's'} the crown!
              </>
            )}
          </h1>
          <p className="summary-sub">
            {tie
              ? `Both teams finished on ${top}. Talk about a photo finish.`
              : `${winners[0].name} finished on ${top} after three rounds of talking, one-wording, and pure mime.`}{' '}
            Across the whole game: {correct} correct, {skipped} skipped, and a lot of flailing.
          </p>
          <div className="final-teams">
            {game.teams.map((t, i) => {
              const isWinner = winners.some((w) => w.name === t.name);
              return (
                <div
                  key={i}
                  className={`final-team final-team-big ${isWinner ? 'winner' : ''}`}
                  style={{ '--team-color': `var(--c-${t.color})` } as React.CSSProperties}
                >
                  <span className={`winner-crown ${isWinner ? '' : 'runner-up'}`}>
                    {isWinner ? (
                      <>
                        <Crown size={22} /> Champions
                      </>
                    ) : (
                      'Runners-up'
                    )}
                  </span>
                  <strong className="final-team-score">{t.score}</strong>
                  <span className="final-team-name">
                    <PlayerBadge name={t.name} color={t.color} /> {t.name}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="summary-actions">
            <button type="button" className="btn btn-lime btn-lg" onClick={rematch}>
              <RotateCcw size={18} /> Rematch · same crews
            </button>
            <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/play/marathon')}>
              Change setup
            </button>
            <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/')}>
              <HomeIcon size={18} /> Home
            </button>
          </div>
        </div>
      </GameStage>
    );
  }

  return <Navigate to="/play/marathon" replace />;
}
