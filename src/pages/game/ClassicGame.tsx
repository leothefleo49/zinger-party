import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  Flame,
  Home as HomeIcon,
  RotateCcw,
  Shield,
  SkipForward,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { ClassicConfig, ClassicState } from '../../lib/engine';
import {
  classicGotIt,
  classicResolveSteal,
  classicReveal,
  classicRevealSteal,
  classicSkip,
  classicWinner,
  countCorrect,
  countSkipped,
  createClassicState,
  expireClassic,
  finishClassic,
  nextClassicRound,
  startClassicRound,
} from '../../lib/engine';
import { useApp } from '../../store/AppContext';
import { useGameClock } from '../../hooks/useGameClock';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useCountdown, CountdownOverlay } from '../../hooks/useCountdown';
import { clearLocalGame, loadLocalGame, saveLocalGame } from '../../lib/storage';
import { classicDeck, classicLabel, CLASSIC_TIMER } from '../../lib/sessions';
import { describeTimer } from '../../lib/words';
import { haptic, playSound, unlockAudio } from '../../lib/sound';
import {
  BigWordCard,
  ClueBanner,
  GameStage,
  GameTopBar,
  PlayerBadge,
  ScoreStrip,
  TimerDisplay,
} from '../../components/GameChrome';
import { QuitModal } from '../../components/QuitModal';
import { Confetti } from '../../components/Confetti';

interface ClassicEnvelope {
  config: ClassicConfig;
  state: ClassicState;
}

export function ClassicGame() {
  const env = useMemo(() => loadLocalGame<ClassicEnvelope>('classic'), []);
  if (!env?.data?.state || !env.data.config) return <Navigate to="/play/classic" replace />;
  return <ClassicGameInner initial={env.data} />;
}

function ClassicGameInner({ initial }: { initial: ClassicEnvelope }) {
  const navigate = useNavigate();
  const { allPacks, seenIds, addHistory, markSeen, toast, settings } = useApp();
  const [game, setGame] = useState<ClassicState>(initial.state);
  const [quitOpen, setQuitOpen] = useState(false);
  const countdown = useCountdown();
  const recordedRef = useRef(false);
  const lastTapRef = useRef(0);

  const config = game.config;
  const timer = config.timer ?? CLASSIC_TIMER;
  const packMap = useMemo(() => new Map(allPacks.map((p) => [p.id, p])), [allPacks]);
  const activePack = game.activeWord ? packMap.get(game.activeWord.packId) : undefined;

  const handleExpire = useCallback(() => {
    playSound('buzz');
    if (settings.haptics) haptic([130, 60, 200]);
    setGame((s) => expireClassic(s));
  }, [settings.haptics]);

  const clockRunning = game.phase === 'playing' || game.phase === 'handoff';
  const clock = useGameClock({
    endsAt: clockRunning ? game.endsAt : null,
    totalMs: game.durationMs || 1000,
    onExpire: handleExpire,
  });

  useWakeLock(game.phase !== 'summary');

  useEffect(() => {
    if (game.phase === 'summary') return;
    saveLocalGame('classic', classicLabel(game.config), { config: game.config, state: game });
  }, [game]);

  useEffect(() => {
    if (game.phase !== 'summary' || recordedRef.current) return;
    recordedRef.current = true;
    clearLocalGame('classic');
    playSound('win');
    if (settings.haptics) haptic([40, 40, 100]);
    const winnerIndex = classicWinner(game);
    const winner = winnerIndex != null ? game.sides[winnerIndex] : null;
    const loser = winnerIndex != null ? game.sides[winnerIndex === 0 ? 1 : 0] : null;
    addHistory({
      mode: 'classic',
      playedAt: Date.now(),
      title: classicLabel(game.config),
      summary: winner && loser ? `${winner.name} won ${winner.score}–${loser.score}` : 'Classic game finished',
      winners: winner ? [winner.name] : [],
      correctWords: countCorrect(game.log),
      skippedWords: countSkipped(game.log),
      details: game.log.map((r) => ({ text: r.text, outcome: r.outcome })),
    });
    markSeen(game.log.map((r) => r.wordId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase]);

  const guardTap = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 260) return false;
    lastTapRef.current = now;
    return true;
  };

  const beginRound = () => {
    unlockAudio();
    countdown.run(() => setGame((s) => startClassicRound(s, Date.now())));
  };

  const gotIt = () => {
    if (!guardTap()) return;
    unlockAudio();
    playSound('correct');
    if (settings.haptics) haptic(16);
    setGame((s) => classicGotIt(s));
  };

  const skip = () => {
    if (!guardTap()) return;
    unlockAudio();
    playSound('skip');
    if (settings.haptics) haptic(10);
    setGame((s) => classicSkip(s));
  };

  const revealNext = () => {
    if (!guardTap()) return;
    unlockAudio();
    playSound('toggle');
    setGame((s) => classicReveal(s));
  };

  const showStealAnswer = () => {
    unlockAudio();
    playSound('click');
    setGame((s) => classicRevealSteal(s));
  };

  const resolveSteal = (scored: boolean) => {
    if (!guardTap()) return;
    unlockAudio();
    if (scored) playSound('steal');
    else playSound('click');
    if (settings.haptics) haptic(scored ? 20 : 10);
    setGame((s) => classicResolveSteal(s, scored));
  };

  useEffect(() => {
    if (game.phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'g') gotIt();
      if (k === 's' && config.allowSkips) skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase, config.allowSkips]);

  const rematch = () => {
    const deck = classicDeck(config, allPacks, seenIds);
    if (deck.length === 0) {
      toast('No words available for a rematch — pick a new setup.', 'warn');
      navigate('/play/classic');
      return;
    }
    const fresh = createClassicState(config, deck);
    recordedRef.current = false;
    saveLocalGame('classic', classicLabel(fresh.config), { config: fresh.config, state: fresh });
    setGame(fresh);
    playSound('click');
  };

  const scoreEntries = game.sides.map((s) => ({ name: s.name, color: s.color, score: s.score }));
  const holder = game.sides[game.holderIndex];

  /* ----------------------------- INTRO ----------------------------- */
  if (game.phase === 'intro') {
    return (
      <GameStage>
        <GameTopBar label={`Classic · Round ${game.round}`} onExit={() => setQuitOpen(true)} />
        <div className="classic-intro">
          <span className="screen-kicker">Round {game.round} · First to {config.targetScore}</span>
          <h1 className="handoff-title">
            {holder.name}, <span className="marker marker-coral">you hold the phone.</span>
          </h1>
          <div className="classic-intro-orb" style={{ background: `var(--c-${holder.color})` }}>
            <PlayerBadge name={holder.name} color={holder.color} size="lg" />
          </div>
          <p className="handoff-sub">
            Clue the word for your team. When they say it, tap <b>Got it</b> and hand the phone across before revealing
            the next word. Don’t be holding it when the buzzer hits.
          </p>
          <div className="classic-rule-row">
            <div>
              <span className="rule-icon rule-icon-lime">
                <Zap size={18} />
              </span>
              <b>Got it → Pass</b>
              <span>The receiving team reveals the next word.</span>
            </div>
            <div>
              <span className="rule-icon rule-icon-coral">
                <Flame size={18} />
              </span>
              <b>Buzzer → Other team +1</b>
              <span>Even mid-pass, the passer is still caught.</span>
            </div>
            <div>
              <span className="rule-icon rule-icon-yellow">
                <Shield size={18} />
              </span>
              <b>Steal → +1 bonus</b>
              <span>One guess at the last word.</span>
            </div>
          </div>
          <div className="classic-intro-meta">
            <span>
              <Clock size={16} /> Buzzer plan: <b>{describeTimer(timer)}</b>
            </span>
            <span>
              <Sparkles size={16} /> Clues: <b>{config.clueStyle === 'classic' ? 'Classic rules' : 'House twist'}</b>
            </span>
          </div>
          <div className="handoff-scores">
            <ScoreStrip entries={scoreEntries} activeIndex={game.holderIndex} target={config.targetScore} />
          </div>
          <button type="button" className="btn btn-lime btn-xl handoff-start" onClick={beginRound}>
            Start Round {game.round} <ArrowRight size={21} strokeWidth={2.8} />
          </button>
          <p className="game-hint">Round {game.round} · {holder.name} clues first. Hidden timer starts after 3… 2… 1…</p>
        </div>
        <CountdownOverlay count={countdown.count} />
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- PLAYING ----------------------------- */
  if (game.phase === 'playing' && game.activeWord) {
    return (
      <GameStage className="playing-stage classic-play">
        <GameTopBar
          label={`Classic · Round ${game.round}`}
          onExit={() => setQuitOpen(true)}
          center={
            <span className="game-player-chip target-chip">
              <Crown size={13} /> First to {config.targetScore}
            </span>
          }
        />
        <ScoreStrip entries={scoreEntries} activeIndex={game.holderIndex} label="Scoreboard" />

        <div className="classic-hud">
          <div className="holder-chip" style={{ '--chip-color': `var(--c-${holder.color})` } as React.CSSProperties}>
            <span className="chip-dot" style={{ background: `var(--c-${holder.color})` }} />
            <span>
              <b>{holder.name}</b> has the phone
            </span>
          </div>
          <TimerDisplay
            remainingMs={clock.remainingMs}
            totalMs={game.durationMs}
            hidden={timer.hidden}
            size="lg"
            caption={timer.hidden ? undefined : 'left'}
          />
        </div>

        <ClueBanner style={config.clueStyle} compact />

        <BigWordCard
          word={game.activeWord.text}
          kicker={`${holder.name} clues`}
          packHint={activePack ? `${activePack.emoji} ${activePack.name}` : undefined}
        />

        <div className="play-actions">
          <button type="button" className="action-btn action-correct" onClick={gotIt}>
            <span className="action-icon">
              <CheckCircle2 size={30} strokeWidth={2.6} />
            </span>
            <span className="action-copy">
              <b>Got it — Pass!</b>
              <small>Hand the phone to {game.sides[game.holderIndex === 0 ? 1 : 0].name}</small>
            </span>
          </button>
          {config.allowSkips ? (
            <button type="button" className="action-btn action-skip" onClick={skip}>
              <span className="action-icon">
                <SkipForward size={26} strokeWidth={2.8} />
              </span>
              <span className="action-copy">
                <b>Skip</b>
                <small>New word, same holder</small>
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
          ) : null}
        </p>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- HANDOFF ----------------------------- */
  if (game.phase === 'handoff' && game.handoffTo != null && game.pendingWord) {
    const receiver = game.sides[game.handoffTo];
    return (
      <GameStage className="playing-stage classic-handoff">
        <GameTopBar label={`Classic · Round ${game.round}`} onExit={() => setQuitOpen(true)} />
        <ScoreStrip entries={scoreEntries} activeIndex={game.holderIndex} label="Scoreboard" />
        <div className="pass-screen">
          <span className="screen-kicker">
            <Clock size={14} /> Timer still running · word hidden
          </span>
          <h1 className="handoff-title">
            Pass it to <span className="marker marker-lime">{receiver.name}!</span>
          </h1>
          <div className="pass-visual" aria-hidden="true">
            <div className="pass-team" style={{ background: `var(--c-${holder.color})` }}>
              <PlayerBadge name={holder.name} color={holder.color} size="lg" />
              <span>{holder.name}</span>
            </div>
            <div className="pass-arrow">
              <span>pass</span>
              <ArrowRight size={28} strokeWidth={3} />
            </div>
            <div className="pass-team pass-team-receiver" style={{ background: `var(--c-${receiver.color})` }}>
              <PlayerBadge name={receiver.name} color={receiver.color} size="lg" />
              <span>{receiver.name}</span>
            </div>
          </div>
          <p className="pass-copy">
            Don’t reveal the next word yet. If the buzzer goes off before {receiver.name} reveals it, the pass doesn’t
            count — <b>{holder.name}</b> is caught and there’s no steal.
          </p>
          <TimerDisplay
            remainingMs={clock.remainingMs}
            totalMs={game.durationMs}
            hidden={timer.hidden}
            size="md"
            caption="still ticking"
          />
          <button type="button" className="btn btn-lime btn-xl handoff-start" onClick={revealNext}>
            {receiver.name} is ready — reveal word <Eye size={20} />
          </button>
          <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
        </div>
      </GameStage>
    );
  }

  /* ----------------------------- STEAL ----------------------------- */
  if (game.phase === 'steal' && game.roundResult) {
    const caught = game.sides[game.roundResult.caught];
    const scorer = game.sides[game.roundResult.scorer];
    return (
      <GameStage className="buzz-stage">
        <GameTopBar label={`Classic · Round ${game.round} · BUZZ!`} onExit={() => setQuitOpen(true)} />
        <div className="buzz-screen">
          <div className="buzz-word" aria-hidden="true">
            BUZZ!
          </div>
          <h1>
            {caught.name} got <span className="marker marker-coral">caught!</span>
          </h1>
          <p className="buzz-sub">
            <b>{scorer.name}</b> scores +1 for not holding the phone. Now they get one shot at a steal.
          </p>
          <ScoreStrip entries={scoreEntries} activeIndex={game.roundResult.scorer} />
          <div className="steal-card">
            <span className="steal-badge">
              <Zap size={15} /> Steal chance · {scorer.name}
            </span>
            <h2>What was {caught.name} trying to clue?</h2>
            <p>One guess out loud. The answer stays hidden until you both agree you’re ready.</p>
            <button type="button" className="btn btn-lime btn-xl" onClick={showStealAnswer}>
              Reveal the answer <Eye size={19} />
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  if (game.phase === 'stealReveal' && game.roundResult) {
    const scorer = game.sides[game.roundResult.scorer];
    return (
      <GameStage className="buzz-stage">
        <GameTopBar label={`Classic · Steal · ${scorer.name}`} onExit={() => setQuitOpen(true)} />
        <div className="buzz-screen">
          <span className="screen-kicker">The word was…</span>
          <div className="steal-word-card">{game.roundResult.stealWordText}</div>
          <p className="buzz-sub">
            <b>{scorer.name}</b>, did you get it right? A correct steal is worth <b>+1 bonus point</b>.
          </p>
          <div className="steal-actions">
            <button type="button" className="btn btn-lime btn-xl" onClick={() => resolveSteal(true)}>
              <CheckCircle2 size={21} /> We got it! +1
            </button>
            <button type="button" className="btn btn-outline-light btn-xl" onClick={() => resolveSteal(false)}>
              No steal
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- ROUND OVER ----------------------------- */
  if (game.phase === 'roundOver' && game.roundResult) {
    const rr = game.roundResult;
    const winnerIndex = classicWinner(game);
    const scorer = game.sides[rr.scorer];
    const caught = game.sides[rr.caught];
    const winner = winnerIndex != null ? game.sides[winnerIndex] : null;
    return (
      <GameStage className="summary-stage roundover-stage">
        <GameTopBar label={`Classic · Round ${game.round} complete`} onExit={() => setQuitOpen(true)} />
        <div className="summary-screen">
          <span className="summary-kicker">Round {game.round} · {winner ? 'Game over' : 'Round wrapped'}</span>
          <h1 className="summary-title">
            {winner ? (
              <>
                <span className="marker marker-lime">{winner.name}</span> win{winner.name.endsWith('s') ? '' : 's'} it!
              </>
            ) : rr.caughtDuringHandoff ? (
              <>
                Caught <span className="marker marker-coral">mid-pass!</span>
              </>
            ) : (
              <>
                <span className="marker marker-lime">{scorer.name}</span> take{scorer.name.endsWith('s') ? '' : 's'} the round!
              </>
            )}
          </h1>
          <p className="summary-sub">
            {caught.name} was holding the phone when the buzzer hit. {scorer.name} scored +{rr.autoPoint}
            {rr.stealAttempted ? (rr.stealScored ? ` and stole +1 with “${rr.stealWordText}”.` : `, but missed the steal on “${rr.stealWordText}”.`) : config.stealEnabled ? '.' : ' (Steal bonus is off.)'}
          </p>
          {rr.caughtDuringHandoff ? (
            <div className="round-note">
              <Clock size={18} />
              <span>{rr.note}</span>
            </div>
          ) : null}
          <div className="final-teams">
            {game.sides.map((side, i) => (
              <div
                key={i}
                className={`final-team ${winnerIndex === i ? 'winner' : ''}`}
                style={{ '--team-color': `var(--c-${side.color})` } as React.CSSProperties}
              >
                <span className="final-team-name">
                  <span className="chip-dot" style={{ background: `var(--c-${side.color})` }} /> {side.name}
                  {winnerIndex === i ? <Crown size={18} /> : null}
                </span>
                <strong className="final-team-score">{side.score}</strong>
                <span className="final-team-target">target {config.targetScore}</span>
              </div>
            ))}
          </div>
          <div className="summary-actions">
            {winner ? (
              <button type="button" className="btn btn-lime btn-lg" onClick={() => setGame((s) => finishClassic(s))}>
                <TrophyIcon /> See final scores
              </button>
            ) : (
              <button type="button" className="btn btn-lime btn-lg" onClick={() => setGame((s) => nextClassicRound(s))}>
                Next round <ArrowRight size={18} />
              </button>
            )}
            <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/')}>
              <HomeIcon size={18} /> Save &amp; exit
            </button>
          </div>
        </div>
        <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />
      </GameStage>
    );
  }

  /* ----------------------------- SUMMARY ----------------------------- */
  if (game.phase === 'summary') {
    const winnerIndex = classicWinner(game) ?? 0;
    const winner = game.sides[winnerIndex];
    const loserIdx = winnerIndex === 0 ? 1 : 0;
    const loser = game.sides[loserIdx];
    const correct = countCorrect(game.log);
    const skipped = countSkipped(game.log);
    return (
      <GameStage className="summary-stage">
        <Confetti />
        <GameTopBar label="Classic results" onExit={() => navigate('/')} />
        <div className="summary-screen">
          <span className="summary-kicker">Classic · {game.round} {game.round === 1 ? 'round' : 'rounds'} · First to {config.targetScore}</span>
          <h1 className="summary-title">
            <span className="marker marker-lime">{winner.name}</span> win{winner.name.endsWith('s') ? '' : 's'}!
          </h1>
          <p className="summary-sub">
            Final score {winner.score}–{loser.score}. Across the game, teams combined for {correct} correct{' '}
            {correct === 1 ? 'word' : 'words'}
            {skipped > 0 ? ` and ${skipped} ${skipped === 1 ? 'skip' : 'skips'}` : ''}.
          </p>
          <div className="final-teams">
            {game.sides.map((side, i) => (
              <div
                key={i}
                className={`final-team final-team-big ${i === winnerIndex ? 'winner' : ''}`}
                style={{ '--team-color': `var(--c-${side.color})` } as React.CSSProperties}
              >
                {i === winnerIndex ? (
                  <span className="winner-crown">
                    <Crown size={22} /> Winners
                  </span>
                ) : (
                  <span className="winner-crown runner-up">So close</span>
                )}
                <strong className="final-team-score">{side.score}</strong>
                <span className="final-team-name">
                  <PlayerBadge name={side.name} color={side.color} /> {side.name}
                </span>
              </div>
            ))}
          </div>
          <div className="summary-actions">
            <button type="button" className="btn btn-lime btn-lg" onClick={rematch}>
              <RotateCcw size={18} /> Rematch · same crews
            </button>
            <button type="button" className="btn btn-outline-light btn-lg" onClick={() => navigate('/play/classic')}>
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

  return <Navigate to="/play/classic" replace />;
}

function TrophyIcon() {
  return <Crown size={18} />;
}
