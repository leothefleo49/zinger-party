import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  FastForward,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  SkipForward,
  Square,
  TimerReset,
} from 'lucide-react';
import type { Result, Word } from '../../types';
import { appendResult, countCorrect, countSkipped, toggleResultOutcome } from '../../lib/engine';
import { useApp } from '../../store/AppContext';
import { useGameClock } from '../../hooks/useGameClock';
import { useWakeLock } from '../../hooks/useWakeLock';
import { clearLocalGame, loadLocalGame, saveLocalGame } from '../../lib/storage';
import { DEFAULT_TIMER, type RefereeConfig } from '../../lib/sessions';
import { buildDeck, describeTimer, drawNext, formatClock, rollDurationMs } from '../../lib/words';
import { haptic, playSound, unlockAudio } from '../../lib/sound';
import {
  BigWordCard,
  ClueBanner,
  GameStage,
  GameTopBar,
  ReviewList,
  TimerDisplay,
} from '../../components/GameChrome';
import { QuitModal } from '../../components/QuitModal';
import { Modal } from '../../components/Modal';

interface RefereeEnvelope {
  config: RefereeConfig;
  state?: RefState;
}

type RefPhase = 'ready' | 'running' | 'paused' | 'expired';

interface RefState {
  deck: Word[];
  cursor: number;
  card: Word | null;
  lastText?: string;
  results: Result[];
  phase: RefPhase;
  runTotalMs: number;
  remainingMs: number;
  endsAt: number | null;
  startedAt: number | null;
  elapsedMs: number;
  savedSignature?: string;
}

export function RefereeGame() {
  const env = useMemo(() => loadLocalGame<RefereeEnvelope>('referee'), []);
  if (!env?.data?.config) return <Navigate to="/play/referee" replace />;
  return <RefereeGameInner initial={env.data} />;
}

function tallySignature(results: Result[]): string {
  return results.map((r) => `${r.outcome[0]}:${r.wordId}`).join('|');
}

function drawFirst(deck: Word[]): { card: Word | null; deck: Word[]; cursor: number } {
  const draw = drawNext(deck, 0);
  return { card: draw.card, deck: draw.deck, cursor: draw.cursor };
}

function createEmptyState(): RefState {
  return {
    deck: [],
    cursor: 0,
    card: null,
    results: [],
    phase: 'ready',
    runTotalMs: 0,
    remainingMs: 0,
    endsAt: null,
    startedAt: null,
    elapsedMs: 0,
  };
}

function RefereeGameInner({ initial }: { initial: RefereeEnvelope }) {
  const navigate = useNavigate();
  const { allPacks, seenIds, addHistory, markSeen, settings, toast } = useApp();
  const config = useMemo<RefereeConfig>(
    () => ({
      ...initial.config,
      timer: initial.config.timer ?? DEFAULT_TIMER,
      timerBehavior: initial.config.timerBehavior ?? 'countdown',
      allowSkips: initial.config.allowSkips !== false,
    }),
    [initial.config],
  );
  const behavior = config.timerBehavior;
  const numberTimer = config.timer;

  const buildState = useCallback(
    (): RefState => {
      const deck = buildDeck({
        packs: allPacks,
        packIds: config.packIds,
        difficulty: config.difficulty,
        seenIds,
        limit: 200,
      });
      const first = drawFirst(deck);
      return { ...createEmptyState(), deck: first.deck, cursor: first.cursor, card: first.card, lastText: first.card?.text };
    },
    [allPacks, config, seenIds],
  );

  const [state, setState] = useState<RefState>(() => {
    if (initial.state && initial.state.deck?.length) return initial.state;
    return buildState();
  });
  const [quitOpen, setQuitOpen] = useState(false);
  const [freshOpen, setFreshOpen] = useState(false);
  const [tickNow, setTickNow] = useState(() => Date.now());
  const lastTapRef = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Persist the table after every action so a locked phone or refresh doesn't lose the tally.
  useEffect(() => {
    saveLocalGame('referee', 'Referee table', { config, state });
  }, [config, state]);

  /* ----------------------------- Clock callbacks ----------------------------- */
  const handleCountdownExpired = useCallback(() => {
    playSound('buzz');
    if (settings.haptics) haptic([130, 60, 200]);
    setState((s) => {
      if (s.phase !== 'running') return s;
      return { ...s, phase: 'expired', endsAt: null, remainingMs: 0, runTotalMs: s.runTotalMs || 1000 };
    });
  }, [settings.haptics]);

  const clock = useGameClock({
    endsAt: behavior === 'countdown' && state.phase === 'running' ? state.endsAt : null,
    totalMs: state.runTotalMs || 1000,
    onExpire: handleCountdownExpired,
  });

  useWakeLock(state.phase === 'running');

  // Stopwatch render ticker.
  useEffect(() => {
    if (behavior !== 'stopwatch' || state.phase !== 'running') return;
    setTickNow(Date.now());
    const id = window.setInterval(() => setTickNow(Date.now()), 80);
    return () => window.clearInterval(id);
  }, [behavior, state.phase]);

  const liveElapsed =
    behavior === 'stopwatch'
      ? state.phase === 'running' && state.startedAt != null
        ? Math.max(0, tickNow - state.startedAt)
        : state.elapsedMs
      : 0;

  const displayRemaining =
    behavior === 'countdown' ? (state.phase === 'running' ? clock.remainingMs : state.remainingMs) : 0;
  const displayTotal =
    behavior === 'countdown'
      ? state.phase === 'running'
        ? state.runTotalMs || 1000
        : state.runTotalMs || Math.max(state.remainingMs, 1000)
      : 1000;

  /* ----------------------------- Timer controls ----------------------------- */
  const startTimer = () => {
    unlockAudio();
    playSound('start');
    if (behavior === 'stopwatch') {
      const now = Date.now();
      setTickNow(now);
      setState((s) => ({ ...s, phase: 'running', startedAt: now - s.elapsedMs }));
    } else {
      const now = Date.now();
      const duration = rollDurationMs(numberTimer);
      setState((s) => ({
        ...s,
        phase: 'running',
        endsAt: now + duration,
        remainingMs: duration,
        runTotalMs: duration,
      }));
    }
  };

  const pauseTimer = () => {
    unlockAudio();
    playSound('click');
    if (behavior === 'stopwatch') {
      const elapsed = state.startedAt != null ? Math.max(0, Date.now() - state.startedAt) : state.elapsedMs;
      setState((s) => ({ ...s, phase: 'paused', elapsedMs: elapsed, startedAt: null }));
    } else {
      const rem = Math.max(0, clock.remainingMs);
      setState((s) => (s.phase === 'running' ? { ...s, phase: 'paused', endsAt: null, remainingMs: rem } : s));
    }
  };

  const resumeTimer = () => {
    unlockAudio();
    playSound('start');
    if (behavior === 'stopwatch') {
      const now = Date.now();
      setTickNow(now);
      setState((s) => ({ ...s, phase: 'running', startedAt: now - s.elapsedMs }));
    } else {
      const now = Date.now();
      setState((s) => {
        if (s.phase !== 'paused') return s;
        const rem = Math.max(80, s.remainingMs);
        return { ...s, phase: 'running', endsAt: now + rem, remainingMs: rem, runTotalMs: Math.max(rem, 1000) };
      });
    }
  };

  const addTen = () => {
    if (behavior !== 'countdown') return;
    unlockAudio();
    playSound('toggle');
    if (settings.haptics) haptic(10);
    const now = Date.now();
    setState((s) => {
      if (s.phase === 'running') {
        const endsAt = (s.endsAt ?? now) + 10000;
        return { ...s, endsAt, runTotalMs: Math.max(s.runTotalMs, endsAt - now) };
      }
      if (s.phase === 'paused' || s.phase === 'ready') {
        const remainingMs = s.remainingMs + 10000;
        return { ...s, remainingMs, runTotalMs: Math.max(s.runTotalMs, remainingMs) };
      }
      return s;
    });
  };

  const resetCountdown = () => {
    unlockAudio();
    playSound('click');
    setState((s) => ({ ...s, phase: 'ready', endsAt: null, remainingMs: 0, runTotalMs: 0 }));
  };

  const stopAndCheck = () => {
    unlockAudio();
    playSound('buzz');
    if (settings.haptics) haptic([110, 60, 180]);
    const elapsed = state.startedAt != null ? Math.max(0, Date.now() - state.startedAt) : state.elapsedMs;
    setState((s) => ({ ...s, phase: 'expired', startedAt: null, elapsedMs: elapsed }));
  };

  const primaryAction = () => {
    if (state.phase === 'ready') startTimer();
    else if (state.phase === 'running') pauseTimer();
    else if (state.phase === 'paused') resumeTimer();
    else requestFreshRound();
  };

  /* ----------------------------- Words & tally ----------------------------- */
  const handleMark = useCallback(
    (outcome: 'correct' | 'skip') => {
      const now = performance.now();
      if (now - lastTapRef.current < 240) return;
      lastTapRef.current = now;
      unlockAudio();
      setState((s) => {
        if (s.phase === 'expired' || !s.card) return s;
        if (outcome === 'skip' && !config.allowSkips) return s;
        const results = appendResult(s.results, s.card, outcome);
        const draw = drawNext(s.deck, s.cursor, s.card.text);
        return { ...s, results, deck: draw.deck, cursor: draw.cursor, card: draw.card, lastText: s.card.text };
      });
      playSound(outcome === 'correct' ? 'correct' : 'skip');
      if (settings.haptics) haptic(outcome === 'correct' ? 14 : 10);
    },
    [config.allowSkips, settings.haptics],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (stateRef.current.phase === 'expired') return;
      const k = e.key.toLowerCase();
      if (k === 'g') handleMark('correct');
      if (k === 's' && config.allowSkips) handleMark('skip');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [config.allowSkips, handleMark]);

  const newWord = () => {
    if (state.phase === 'expired') return;
    unlockAudio();
    playSound('toggle');
    setState((s) => {
      if (s.phase === 'expired' || !s.card) return s;
      const draw = drawNext(s.deck, s.cursor, s.card.text);
      return { ...s, deck: draw.deck, cursor: draw.cursor, card: draw.card, lastText: s.card.text };
    });
  };

  const toggleResult = (index: number) => {
    unlockAudio();
    playSound('toggle');
    setState((s) => ({ ...s, results: toggleResultOutcome(s.results, index) }));
  };

  const saveTally = useCallback((): boolean => {
    const current = stateRef.current;
    if (current.results.length === 0) {
      toast('Judge at least one word before saving.', 'warn');
      return false;
    }
    const signature = tallySignature(current.results);
    if (signature === current.savedSignature) {
      toast('This tally is already saved.');
      return true;
    }
    const correct = countCorrect(current.results);
    const skipped = countSkipped(current.results);
    addHistory({
      mode: 'referee',
      playedAt: Date.now(),
      title: 'Referee table',
      summary: `${correct} correct · ${skipped} skipped`,
      winners: [],
      correctWords: correct,
      skippedWords: skipped,
      details: current.results.map((r) => ({ text: r.text, outcome: r.outcome })),
    });
    markSeen(Array.from(new Set(current.results.map((r) => r.wordId))));
    setState((s) => ({ ...s, savedSignature: signature }));
    playSound('steal');
    toast('Tally saved to your stats.', 'success');
    return true;
  }, [addHistory, markSeen, toast]);

  const freshRound = useCallback(() => {
    const next = buildState();
    setState(next);
    clearLocalGame('referee');
    saveLocalGame('referee', 'Referee table', { config, state: next });
    setFreshOpen(false);
    playSound('click');
  }, [buildState, config]);

  function requestFreshRound() {
    const current = stateRef.current;
    const unsaved = current.results.length > 0 && tallySignature(current.results) !== current.savedSignature;
    if (unsaved) setFreshOpen(true);
    else freshRound();
  }

  /* ----------------------------- Derived UI data ----------------------------- */
  const correct = countCorrect(state.results);
  const skipped = countSkipped(state.results);
  const resultPackMap = useMemo(() => new Map(allPacks.map((p) => [p.id, p])), [allPacks]);
  const currentPack = state.card ? resultPackMap.get(state.card.packId) : undefined;
  const tallyDirty = state.results.length > 0 && tallySignature(state.results) !== state.savedSignature;
  const modeLabel =
    behavior === 'stopwatch'
      ? 'Stopwatch'
      : numberTimer.mode === 'range'
        ? `${Math.min(numberTimer.min, numberTimer.max)}–${Math.max(numberTimer.min, numberTimer.max)}s random`
        : describeTimer(numberTimer);

  const primaryLabel =
    state.phase === 'ready'
      ? behavior === 'stopwatch'
        ? 'Start stopwatch'
        : 'Start timer'
      : state.phase === 'running'
        ? 'Pause'
        : state.phase === 'paused'
          ? 'Resume'
          : 'Fresh round';
  const PrimaryIcon = state.phase === 'running' ? Pause : state.phase === 'expired' ? RotateCcw : Play;

  return (
    <GameStage className="referee-stage">
      <GameTopBar label="Referee table" onExit={() => setQuitOpen(true)} />

      <div className="referee-status-row">
        <span className={`phase-pill phase-${state.phase}`}>
          {state.phase === 'ready'
            ? 'Ready when you are'
            : state.phase === 'running'
              ? behavior === 'stopwatch'
                ? 'Stopwatch running'
                : 'Buzzer running'
              : state.phase === 'paused'
                ? 'Paused'
                : 'Time! Check the tally'}
        </span>
        <span className="referee-mode-pill">
          <Clock size={14} /> {modeLabel} {behavior === 'countdown' && numberTimer.hidden ? '· hidden from players' : ''}
        </span>
      </div>

      <div className="referee-grid">
        <section className="referee-timer-panel" aria-label="Timer controls">
          {behavior === 'countdown' ? (
            state.phase === 'ready' ? (
              <div className="referee-ready-time">
                <span className="referee-timer-kicker">Buzzer plan</span>
                <strong>
                  {numberTimer.mode === 'range'
                    ? `${Math.min(numberTimer.min, numberTimer.max)}–${Math.max(numberTimer.min, numberTimer.max)}`
                    : numberTimer.seconds}
                </strong>
                <span>{numberTimer.mode === 'range' ? 'seconds — random each start' : 'seconds on the clock'}</span>
                {numberTimer.hidden ? <small>Players won’t see the countdown, only hear the ticks.</small> : null}
              </div>
            ) : state.phase === 'expired' ? (
              <div className="referee-expired-time">
                <span className="expired-burst">TIME!</span>
                <p>Tap any row in the tally to flip a mis-tap, then save it or start fresh.</p>
              </div>
            ) : (
              <TimerDisplay
                remainingMs={displayRemaining}
                totalMs={displayTotal}
                hidden={numberTimer.hidden}
                size="lg"
                caption={state.phase === 'paused' ? 'paused' : numberTimer.hidden ? 'Ticking down…' : 'left'}
              />
            )
          ) : (
            <div className={`stopwatch-display ${state.phase === 'running' ? 'running' : ''}`}>
              <span className="referee-timer-kicker">Stopwatch</span>
              <strong>{formatClock(Math.floor(liveElapsed / 1000))}</strong>
              <span>
                {state.phase === 'ready'
                  ? 'Ready to count up'
                  : state.phase === 'running'
                    ? 'Counting up — stop whenever you’re ready'
                    : state.phase === 'paused'
                      ? 'Paused'
                      : 'Final time'}
              </span>
            </div>
          )}

          <div className="referee-main-controls">
            <button
              type="button"
              className={`ref-btn ref-btn-primary ${state.phase === 'expired' ? 'ref-btn-fresh' : ''}`}
              onClick={primaryAction}
            >
              <PrimaryIcon size={22} strokeWidth={2.8} />
              {primaryLabel}
            </button>
            {behavior === 'countdown' && (state.phase === 'running' || state.phase === 'paused') ? (
              <button type="button" className="ref-btn ref-btn-accent" onClick={addTen}>
                <Plus size={20} strokeWidth={3} /> +10 sec
              </button>
            ) : null}
          </div>

          {behavior === 'stopwatch' && (state.phase === 'running' || state.phase === 'paused') ? (
            <button type="button" className="ref-btn ref-btn-wide ref-btn-coral" onClick={stopAndCheck}>
              <Square size={16} fill="currentColor" /> Stop &amp; check tally
            </button>
          ) : null}

          {state.phase !== 'expired' ? (
            <div className="referee-sub-controls">
              <button type="button" className="ref-mini-btn" onClick={newWord} disabled={!state.card}>
                <FastForward size={15} /> New word
              </button>
              {behavior === 'countdown' && state.phase !== 'running' && state.phase !== 'paused' ? null : behavior === 'countdown' ? (
                <button type="button" className="ref-mini-btn" onClick={resetCountdown}>
                  <TimerReset size={15} /> Reset timer
                </button>
              ) : null}
              <button type="button" className="ref-mini-btn" onClick={requestFreshRound}>
                <RotateCcw size={15} /> New round
              </button>
            </div>
          ) : null}
        </section>

        <section className="referee-play-panel" aria-label="Word and judging">
          {state.phase === 'expired' ? (
            <div className="referee-timeup-card">
              <span className="timeup-emoji">⏰</span>
              <h2>Time’s up!</h2>
              <p>
                {correct} correct and {skipped} skipped. Review the tape below — tap any card that was judged wrong
                to flip it, then save the tally to your stats or start a fresh round.
              </p>
            </div>
          ) : state.card ? (
            <>
              <div className="referee-word-head">
                <span className="screen-kicker">Word {state.results.length + 1}</span>
                <ClueBanner style={config.clueStyle} compact />
              </div>
              <BigWordCard
                word={state.card.text}
                kicker="Clue this word"
                packHint={currentPack ? `${currentPack.emoji} ${currentPack.name}` : undefined}
              />
              <div className="play-actions">
                <button type="button" className="action-btn action-correct" onClick={() => handleMark('correct')}>
                  <span className="action-icon">
                    <CheckCircle2 size={30} strokeWidth={2.6} />
                  </span>
                  <span className="action-copy">
                    <b>Got it!</b>
                    <small>They actually said it</small>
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
                · the timer keeps running through every tap
              </p>
            </>
          ) : (
            <div className="referee-timeup-card">
              <h2>No cards loaded</h2>
              <p>Pick a different pack setup to refill the deck.</p>
            </div>
          )}
        </section>
      </div>

      <section className={`referee-tally ${state.phase === 'expired' ? 'tally-highlight' : ''}`} aria-label="Turn tally">
        <div className="tally-head">
          <div>
            <span className="screen-kicker">Turn tally</span>
            <h2>
              <span className="tally-correct">{correct} correct</span>
              <span className="tally-sep">·</span>
              <span className="tally-skip">{skipped} skipped</span>
            </h2>
            <p>Tap any row to flip a mis-tap between Got it and Skipped. Score updates live.</p>
          </div>
          <div className="tally-actions">
            <button type="button" className="btn btn-sm btn-outline-light" onClick={requestFreshRound}>
              <RotateCcw size={15} /> New round
            </button>
            <button
              type="button"
              className="btn btn-sm btn-lime"
              onClick={() => saveTally()}
              disabled={!tallyDirty}
              title={!tallyDirty ? 'Everything in this tally is already saved' : 'Save this tally to your stats'}
            >
              <Save size={15} /> {tallyDirty ? 'Save tally' : state.results.length > 0 ? 'Saved ✓' : 'Save tally'}
            </button>
          </div>
        </div>
        <ReviewList
          results={state.results}
          onToggle={toggleResult}
          compact
          emptyText="No words judged yet. Hit Got it or Skip and they’ll show up here — easy to fix later."
        />
      </section>

      <p className="referee-footnote">
        Referee mode never ends by itself: pause, add time, or start a new round whenever you like. Progress is saved on
        this device automatically.
      </p>

      <QuitModal open={quitOpen} onClose={() => setQuitOpen(false)} onLeave={() => navigate('/')} />

      <Modal
        open={freshOpen}
        onClose={() => setFreshOpen(false)}
        title="Start a fresh round?"
        tone="dark"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline-light" onClick={() => setFreshOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={() => {
                freshRound();
              }}
            >
              Discard tally
            </button>
            <button
              type="button"
              className="btn btn-lime"
              onClick={() => {
                saveTally();
                freshRound();
              }}
            >
              Save &amp; start fresh
            </button>
          </>
        }
      >
        <p>
          This resets the timer, draws a fresh deck, and clears the current tally. You’ve got{' '}
          <b>
            {correct} correct, {skipped} skipped
          </b>{' '}
          that hasn’t been saved to your stats yet.
        </p>
      </Modal>
    </GameStage>
  );
}
