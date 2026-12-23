import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Globe2,
  Link2,
  Loader2,
  LogIn,
  Plus,
  RotateCcw,
  Share2,
  SkipForward,
  Users,
  Wifi,
} from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import {
  BigWordCard,
  ClueBanner,
  GameStage,
  GameTopBar,
  PlayerBadge,
  ReviewList,
  ScoreStrip,
  TimerDisplay,
} from '../components/GameChrome';
import { Modal } from '../components/Modal';
import { Confetti } from '../components/Confetti';
import { CategoryPicker } from '../components/CategoryPicker';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { TimerPicker } from '../components/TimerPicker';
import { ClueStylePicker } from '../components/ClueStylePicker';
import { Toggle } from '../components/Toggle';
import { useOnlineRoom, type OnlineRoomApi } from '../hooks/useOnlineRoom';
import { useApp } from '../store/AppContext';
import { useGameClock } from '../hooks/useGameClock';
import { useWakeLock } from '../hooks/useWakeLock';
import { DEFAULT_PACK_IDS } from '../data/packs';
import { DEFAULT_TIMER } from '../lib/sessions';
import {
  CLUE_STYLE_MAP,
  countPoolWords,
  describeDifficulty,
  describeTimer,
} from '../lib/words';
import { countCorrect } from '../lib/engine';
import {
  MAX_ONLINE_PLAYERS,
  MIN_ONLINE_PLAYERS,
  REACTION_EMOJIS,
  normalizeRoomCode,
  type OnlineSettings,
  type Reaction,
} from '../lib/online';
import { copyText, shareOrCopy } from '../lib/clipboard';
import { haptic, playSound, unlockAudio } from '../lib/sound';
import { safeGet, safeSet } from '../lib/storage';

const NAME_KEY = 'zinger.v1.onlineName';

export function OnlinePage() {
  const api = useOnlineRoom();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = normalizeRoomCode(searchParams.get('room') ?? '');
  const roomCode = api.room?.code;

  useEffect(() => {
    if (roomCode) setSearchParams({ room: roomCode }, { replace: true });
  }, [roomCode, setSearchParams]);

  const handleLeave = useCallback(() => {
    api.leaveRoom();
    setSearchParams({}, { replace: true });
  }, [api.leaveRoom, setSearchParams]);

  if (api.status === 'in-room' && api.room) {
    return <OnlineRoom api={api} onLeave={handleLeave} />;
  }
  return <OnlineLanding api={api} initialCode={initialCode} />;
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */

function OnlineLanding({ api, initialCode }: { api: OnlineRoomApi; initialCode: string }) {
  const { allPacks } = useApp();
  const [name, setName] = useState(() => safeGet<string>(NAME_KEY, ''));
  const [joinCode, setJoinCode] = useState(initialCode);
  const busy = api.status === 'connecting-host' || api.status === 'joining';
  const error = api.status === 'error' ? api.error : null;

  const defaultSettings = useMemo<OnlineSettings>(
    () => ({
      packIds: DEFAULT_PACK_IDS.filter((id) => allPacks.some((p) => p.id === id)),
      difficulty: 'mixed',
      timer: { ...DEFAULT_TIMER, hidden: false },
      roundsPerPlayer: 1,
      allowSkips: true,
      clueStyle: 'classic',
    }),
    [allPacks],
  );

  const rememberName = (value: string) => {
    const clean = value.trim().slice(0, 18);
    safeSet(NAME_KEY, clean);
  };

  const host = () => {
    unlockAudio();
    rememberName(name);
    api.createRoom(name, defaultSettings);
  };

  const join = () => {
    if (joinCode.length !== 4) return;
    unlockAudio();
    rememberName(name);
    api.joinRoom(name, joinCode);
  };

  return (
    <>
      <Header />
      <main className="online-landing">
        <section className="online-hero">
          <span className="eyebrow">
            <Globe2 size={15} /> Online rooms · 2–8 players · no account
          </span>
          <h1>
            Same deck. <span className="marker marker-yellow">Different time zones.</span>
          </h1>
          <p>
            Create a room, send the code to your friends, and hop on a voice call. Everyone gets the same word and a
            synced clock on their own phone — take turns clueing until someone claims the crown.
          </p>
          <div className="online-hero-points">
            <span>
              <Check size={15} strokeWidth={3} /> Synced buzzer on every screen
            </span>
            <span>
              <Check size={15} strokeWidth={3} /> Turn order shuffled automatically
            </span>
            <span>
              <Check size={15} strokeWidth={3} /> Editable turn review, just like local play
            </span>
          </div>
        </section>

        {initialCode ? (
          <div className="invite-banner">
            <span className="invite-icon">🎟️</span>
            <div>
              <b>You’ve been invited to room {initialCode}</b>
              <span>Enter a name (or don’t!) and tap Join room below.</span>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="online-error" role="alert">
            <AlertTriangle size={20} />
            <div>
              <b>Well, that didn’t connect.</b>
              <span>{error}</span>
            </div>
          </div>
        ) : null}

        <div className="online-name-card">
          <label htmlFor="online-name">
            Your name <span className="optional">optional</span>
          </label>
          <input
            id="online-name"
            className="text-input"
            type="text"
            maxLength={18}
            placeholder="e.g. Sam — or leave blank"
            value={name}
            autoComplete="nickname"
            onChange={(e) => setName(e.target.value)}
          />
          <p className="field-hint">Blank names become “Host” or “Player N”. Duplicate names get a number so nobody gets confused.</p>
        </div>

        <div className="online-entry-grid">
          <article className="entry-card entry-host">
            <span className="entry-badge">Host</span>
            <h2>Start a room</h2>
            <p>
              You pick the packs, timer, and rounds; friends join with a 4-letter code. Once at least two players are
              in, shuffle the order and go.
            </p>
            <ul className="entry-list">
              <li>You control settings until the game starts</li>
              <li>Keep this tab open while people play</li>
              <li>Rematch with a fresh deck in one tap</li>
            </ul>
            <button type="button" className="btn btn-lime btn-lg btn-block" onClick={host} disabled={busy}>
              {api.status === 'connecting-host' ? (
                <>
                  <Loader2 size={19} className="spin" /> Opening room…
                </>
              ) : (
                <>
                  <Plus size={20} strokeWidth={2.8} /> Create room
                </>
              )}
            </button>
          </article>

          <article className="entry-card entry-join">
            <span className="entry-badge entry-badge-coral">Join</span>
            <h2>Got a code?</h2>
            <p>Type the four characters your host sent you. No download, no sign-up — you’ll drop straight into the lobby.</p>
            <label className="field-label" htmlFor="join-code">
              Room code
            </label>
            <div className="join-row">
              <input
                id="join-code"
                className="code-input"
                type="text"
                inputMode="text"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={4}
                placeholder="ABCD"
                value={joinCode}
                aria-label="Room code"
                onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && joinCode.length === 4 && !busy) join();
                }}
              />
              <button
                type="button"
                className="btn btn-ink btn-lg"
                onClick={join}
                disabled={busy || joinCode.length !== 4}
              >
                {api.status === 'joining' ? (
                  <>
                    <Loader2 size={19} className="spin" /> Joining…
                  </>
                ) : (
                  <>
                    <LogIn size={19} /> Join room
                  </>
                )}
              </button>
            </div>
            <p className="field-hint">Codes use letters and numbers, minus 0/O and 1/I, so there’s no squinting.</p>
          </article>
        </div>

        <section className="online-how">
          <h2>How online rooms work</h2>
          <div className="online-how-grid">
            <article>
              <span className="how-num">1</span>
              <h3>Get everyone on a call</h3>
              <p>Use your favourite voice or video chat. Each player opens Zinger on their own phone and joins the room.</p>
            </article>
            <article>
              <span className="how-num">2</span>
              <h3>Take turns clueing</h3>
              <p>Every player gets one turn per round. Everyone sees the same word and clock; only the clue-giver taps Got it or Skip.</p>
            </article>
            <article>
              <span className="how-num">3</span>
              <h3>Review, lock in, repeat</h3>
              <p>When time’s up, the clue-giver can flip mis-taps, then locks in. Highest score after all rounds wins.</p>
            </article>
          </div>
          <p className="online-fineprint">
            <Wifi size={14} /> Rooms use encrypted peer-to-peer WebRTC (via PeerJS) — no account, no server storing your
            game. The host’s device is the game server, so they should keep the tab open. Some strict office or school
            networks block peer-to-peer connections; if that happens, switch to Wi-Fi or use one of the offline modes.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Room                                                                */
/* ------------------------------------------------------------------ */

function OnlineRoom({ api, onLeave }: { api: OnlineRoomApi; onLeave: () => void }) {
  const room = api.room!;
  const { allPacks, toast, settings: appSettings } = useApp();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const lastTapRef = useRef(0);
  const prevPhaseRef = useRef(room.phase);
  const { players, settings, turn, code, phase } = room;
  const { myId, isHost, serverOffset } = api;
  const activePlayer = turn ? players.find((p) => p.id === turn.playerId) : undefined;
  const amActive = Boolean(turn && turn.playerId === myId);
  const entries = players.map((p) => ({ name: p.name, color: p.color, score: p.score }));
  const activeIndex = turn ? players.findIndex((p) => p.id === turn.playerId) : null;
  const packMap = useMemo(() => new Map(allPacks.map((p) => [p.id, p])), [allPacks]);
  const activePack = turn?.card ? packMap.get(turn.card.packId) : undefined;

  /* Clock (host end is the source of truth; guests sync to hostNow stamps) */
  const localEndsAt =
    phase === 'playing' && turn?.endsAt != null ? turn.endsAt - serverOffset : null;

  const handleExpire = useCallback(() => {
    playSound('buzz');
    if (appSettings.haptics) haptic([120, 60, 190]);
    if (api.isHost) api.hostTimeUp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appSettings.haptics]);

  const clock = useGameClock({
    endsAt: localEndsAt,
    totalMs: turn?.durationMs || 1000,
    onExpire: handleExpire,
  });

  useWakeLock(phase !== 'finished');

  // Auto-dismiss floating reactions.
  useEffect(() => {
    if (!api.reaction) return;
    const t = window.setTimeout(() => api.clearReaction(), 2400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.reaction?.id]);

  // Celebrate when the game finishes on every screen.
  useEffect(() => {
    if (phase === 'finished' && prevPhaseRef.current !== 'finished') {
      playSound('win');
      if (appSettings.haptics) haptic([40, 40, 100]);
    }
    prevPhaseRef.current = phase;
  }, [phase, appSettings.haptics]);

  const handleMark = useCallback(
    (outcome: 'correct' | 'skip') => {
      const now = performance.now();
      if (now - lastTapRef.current < 240) return;
      lastTapRef.current = now;
      unlockAudio();
      playSound(outcome === 'correct' ? 'correct' : 'skip');
      if (appSettings.haptics) haptic(outcome === 'correct' ? 14 : 10);
      api.mark(outcome);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [appSettings.haptics],
  );

  // Desktop shortcuts only apply to the player who owns the current turn.
  useEffect(() => {
    if (phase !== 'playing' || !amActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'g') handleMark('correct');
      if (k === 's' && settings.allowSkips) handleMark('skip');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, amActive, settings.allowSkips, handleMark]);

  const copy = async (text: string, message: string) => {
    const ok = await copyText(text);
    toast(ok ? message : 'Couldn’t copy automatically — select and copy it manually.', ok ? 'success' : 'warn');
  };

  const sendReaction = (emoji: string) => {
    unlockAudio();
    playSound('toggle');
    api.sendReaction(emoji);
  };

  const topBarLabel = phase === 'lobby' ? `Online room · ${code}` : `Online · ${code}`;

  return (
    <GameStage className="online-stage">
      <GameTopBar
        label={topBarLabel}
        onExit={() => setLeaveOpen(true)}
        center={
          phase !== 'lobby' && turn ? (
            <span className="game-player-chip target-chip">
              Turn {turn.turnNumber + 1}/{room.totalTurns}
            </span>
          ) : (
            <span className="game-player-chip online-count-chip">
              <Users size={13} /> {players.filter((p) => p.online).length}/{MAX_ONLINE_PLAYERS}
            </span>
          )
        }
      />

      {api.reaction ? <ReactionToast reaction={api.reaction} /> : null}
      {phase === 'finished' ? <Confetti intensity={1.15} /> : null}

      {phase === 'lobby' ? (
        <LobbyView api={api} onCopy={copy} onReact={sendReaction} />
      ) : phase === 'handoff' && turn ? (
        <div className="online-phase">
          <ScoreStrip entries={entries} activeIndex={activeIndex} label="Scoreboard" />
          <div className="online-handoff">
            <span className="screen-kicker">
              Round {turn.round} of {settings.roundsPerPlayer} · {turn.turnNumber + 1} of {room.totalTurns} turns
            </span>
            <div className="online-active-orb" style={{ background: `var(--c-${activePlayer?.color ?? 'lime'})` }}>
              <PlayerBadge name={activePlayer?.name ?? '?'} color={activePlayer?.color ?? 'lime'} size="lg" />
              <span className="orb-ring" aria-hidden="true" />
            </div>
            <h1 className="handoff-title">
              {amActive ? (
                <>
                  You’re <span className="marker marker-lime">up next!</span>
                </>
              ) : (
                <>
                  <span className="marker marker-lime">{activePlayer?.name}</span> is up next
                </>
              )}
            </h1>
            <p className="handoff-sub">
              {amActive
                ? 'Everyone else is ready to shout guesses on your call. Tap below when you’re set — the word and synced timer start together.'
                : `Waiting for ${activePlayer?.name} to start the timer. Make sure everyone’s on the same voice or video call!`}
            </p>
            <div className="handoff-facts">
              <div>
                <Wifi size={17} />
                <span>Synced timer</span>
                <b>{describeTimer(settings.timer)}</b>
              </div>
              <div>
                <Crown size={17} />
                <span>Clues</span>
                <b>
                  {CLUE_STYLE_MAP[settings.clueStyle].emoji} {CLUE_STYLE_MAP[settings.clueStyle].name}
                </b>
              </div>
              <div>
                <SkipForward size={17} />
                <span>Skips</span>
                <b>{settings.allowSkips ? 'Allowed' : 'Not allowed'}</b>
              </div>
            </div>
            <ClueBanner style={settings.clueStyle} />
            {amActive ? (
              <button
                type="button"
                className="btn btn-lime btn-xl handoff-start"
                onClick={() => {
                  unlockAudio();
                  playSound('click');
                  api.readyTurn();
                }}
              >
                I’m ready — start the timer <ArrowRight size={21} strokeWidth={2.8} />
              </button>
            ) : (
              <div className="waiting-pill">
                <Loader2 size={17} className="spin" /> Waiting for {activePlayer?.name} to start…
              </div>
            )}
            {isHost && !amActive ? (
              <button type="button" className="online-host-fallback" onClick={() => api.hostSkipTurn()}>
                Host: {activePlayer?.name} seems stuck — skip this turn
              </button>
            ) : null}
          </div>
          <ReactionRow onReact={sendReaction} />
        </div>
      ) : phase === 'playing' && turn ? (
        <div className="online-phase online-playing">
          <ScoreStrip entries={entries} activeIndex={activeIndex} label="Scoreboard" />
          <div className="online-play-head">
            <div className="online-whose">
              <PlayerBadge name={activePlayer?.name ?? '?'} color={activePlayer?.color ?? 'lime'} />
              <span>
                <b>{amActive ? 'You’re clueing!' : `${activePlayer?.name} is clueing`}</b>
                <small>{amActive ? 'Describe it — don’t say it!' : 'Shout your guesses on the call!'}</small>
              </span>
            </div>
            <TimerDisplay
              remainingMs={clock.remainingMs}
              totalMs={turn.durationMs}
              hidden={settings.timer.hidden}
              size="md"
              caption={settings.timer.hidden ? undefined : 'left'}
            />
            <div className="hud-stat hud-stat-right">
              <span className="hud-stat-label">This turn</span>
              <strong>{countCorrect(turn.results)}</strong>
            </div>
          </div>
          <ClueBanner style={settings.clueStyle} compact />
          <BigWordCard
            word={turn.card?.text ?? '…'}
            kicker={amActive ? 'Your word' : `${activePlayer?.name}’s word`}
            packHint={activePack ? `${activePack.emoji} ${activePack.name}` : undefined}
          />
          {amActive ? (
            <>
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
                {settings.allowSkips ? (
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
                Desktop: <kbd>G</kbd> got it{settings.allowSkips ? (
                  <>
                    {' '}
                    · <kbd>S</kbd> skip
                  </>
                ) : null}
              </p>
            </>
          ) : (
            <div className="online-waiting-actions">
              <div className="waiting-pill">
                <Loader2 size={17} className="spin" /> {activePlayer?.name} is marking guesses — yell louder!
              </div>
              <p>
                {settings.allowSkips
                  ? `${activePlayer?.name} can skip a tricky word. Every skip costs time.`
                  : 'No skips this game — every word has to be guessed!'}
              </p>
            </div>
          )}
          {isHost && !amActive ? (
            <button type="button" className="online-host-fallback" onClick={() => api.hostEndTurn()}>
              Host: end {activePlayer?.name}’s turn early
            </button>
          ) : null}
          <ReactionRow onReact={sendReaction} />
        </div>
      ) : phase === 'review' && turn ? (
        <div className="online-phase">
          <ScoreStrip entries={entries} activeIndex={activeIndex} label="Scoreboard" />
          <div className="review-screen online-review">
            <div className="review-top">
              <span className="screen-kicker">
                Turn review · Round {turn.round} · {activePlayer?.name}
                {turn.endedReason === 'host' ? ' · ended early by host' : ''}
              </span>
              <h1>
                {countCorrect(turn.results)} correct <span className="review-dot">·</span>{' '}
                {turn.results.length - countCorrect(turn.results)} skipped
              </h1>
              <p>
                {amActive
                  ? 'Check your tape before locking in. Tap a row to flip it between Got it and Skipped — the score updates for everyone.'
                  : `Waiting for ${activePlayer?.name} to check their tape. Only the clue-giver can edit their review.`}
              </p>
            </div>
            <div className="review-scroll">
              <ReviewList
                results={turn.results}
                onToggle={
                  amActive
                    ? (index) => {
                        unlockAudio();
                        playSound('toggle');
                        api.toggleResult(index);
                      }
                    : undefined
                }
                title={`${activePlayer?.name}’s tape`}
                readOnlyHint={amActive ? undefined : `Only ${activePlayer?.name ?? 'the clue-giver'} can edit`}
                emptyText="No words were judged this turn."
              />
            </div>
            <div className="review-footer">
              <div className="review-score-big">
                <span>{activePlayer?.name} adds</span>
                <strong>+{countCorrect(turn.results)}</strong>
              </div>
              {amActive ? (
                <button
                  type="button"
                  className="btn btn-lime btn-xl"
                  onClick={() => {
                    unlockAudio();
                    playSound('click');
                    api.lockTurn();
                  }}
                >
                  Lock in my score <ArrowRight size={20} strokeWidth={2.8} />
                </button>
              ) : isHost ? (
                <button
                  type="button"
                  className="btn btn-lime btn-xl"
                  onClick={() => {
                    playSound('click');
                    api.hostForceLock();
                  }}
                >
                  Lock in for {activePlayer?.name} <ArrowRight size={20} strokeWidth={2.8} />
                </button>
              ) : (
                <div className="waiting-pill">
                  <Loader2 size={17} className="spin" /> Waiting for {activePlayer?.name}…
                </div>
              )}
            </div>
          </div>
          <ReactionRow onReact={sendReaction} />
        </div>
      ) : phase === 'finished' ? (
        <FinishedView api={api} onLeave={() => setLeaveOpen(true)} onReact={sendReaction} />
      ) : null}

      <LeaveRoomModal
        open={leaveOpen}
        isHost={isHost}
        onClose={() => setLeaveOpen(false)}
        onLeave={() => {
          setLeaveOpen(false);
          onLeave();
        }}
      />
    </GameStage>
  );
}

/* ------------------------------------------------------------------ */
/* Lobby                                                               */
/* ------------------------------------------------------------------ */

function LobbyView({
  api,
  onCopy,
  onReact,
}: {
  api: OnlineRoomApi;
  onCopy: (text: string, message: string) => void;
  onReact: (emoji: string) => void;
}) {
  const room = api.room!;
  const { allPacks, toast } = useApp();
  const { players, settings, code } = room;
  const { isHost, myId } = api;
  const onlineCount = players.filter((p) => p.online).length;
  const hostPlayer = players.find((p) => p.isHost);
  const poolCount = useMemo(
    () => countPoolWords(allPacks, settings.packIds, settings.difficulty),
    [allPacks, settings.packIds, settings.difficulty],
  );
  const packNames = allPacks.filter((p) => settings.packIds.includes(p.id)).map((p) => p.name);
  const inviteLink = `${window.location.origin}/online?room=${code}`;
  const canStart = onlineCount >= MIN_ONLINE_PLAYERS && poolCount > 0;

  const shareInvite = async () => {
    const res = await shareOrCopy(
      `Join my Zinger room (${code})`,
      `Join my Zinger room! Code: ${code}. We’re playing online — grab your phone and get on the call.`,
      inviteLink,
    );
    if (res === 'copied') toast('Invite copied — send it to your crew!', 'success');
    else if (res === 'failed') toast('Couldn’t share automatically. Copy the code instead.', 'warn');
  };

  return (
    <div className="online-lobby">
      <div className="online-lobby-head">
        <div>
          <span className="screen-kicker">{isHost ? 'You’re hosting' : `Hosted by ${hostPlayer?.name ?? 'the host'}`}</span>
          <h1>
            Room <span className="room-code-big">{code}</span>
          </h1>
          <p>Share the code, get everyone on a voice call, then start when at least two players are in.</p>
        </div>
        <div className="invite-actions">
          <button type="button" className="btn btn-sm btn-lime" onClick={() => onCopy(code, 'Room code copied!')}>
            <Copy size={15} /> Copy code
          </button>
          <button type="button" className="btn btn-sm btn-outline-light" onClick={() => onCopy(inviteLink, 'Invite link copied!')}>
            <Link2 size={15} /> Copy invite link
          </button>
          <button type="button" className="btn btn-sm btn-outline-light" onClick={shareInvite}>
            <Share2 size={15} /> Share
          </button>
        </div>
      </div>

      <div className="online-lobby-grid">
        <section className="online-card players-card">
          <div className="online-card-head">
            <h2>
              Players <span className="count-badge">{players.length}/{MAX_ONLINE_PLAYERS}</span>
            </h2>
            <span className="tag-live">
              <Wifi size={13} /> Live lobby
            </span>
          </div>
          <ul className="room-player-list">
            {players.map((p) => (
              <li key={p.id} className={p.id === myId ? 'is-me' : ''}>
                <PlayerBadge name={p.name} color={p.color} />
                <div className="room-player-copy">
                  <strong>{p.name}</strong>
                  <span>{p.id === myId ? 'That’s you' : p.isHost ? 'Room host' : 'Ready to play'}</span>
                </div>
                <div className="room-player-tags">
                  {p.isHost ? (
                    <span className="host-tag">
                      <Crown size={13} /> Host
                    </span>
                  ) : null}
                  {p.id === myId ? <span className="you-tag">You</span> : null}
                </div>
              </li>
            ))}
          </ul>
          {onlineCount < MIN_ONLINE_PLAYERS ? (
            <p className="waiting-note">
              <span className="pulse-dot" /> Waiting for at least one more player. Send them the code{' '}
              <b>{code}</b>!
            </p>
          ) : (
            <p className="waiting-note ready">
              <Check size={15} strokeWidth={3} /> {onlineCount} players in. Turn order gets shuffled when the host starts.
            </p>
          )}
          <div className="online-start-area">
            {isHost ? (
              <>
                <button
                  type="button"
                  className="btn btn-lime btn-lg btn-block"
                  disabled={!canStart}
                  onClick={() => {
                    unlockAudio();
                    playSound('start');
                    api.startGame();
                  }}
                >
                  Start game <ArrowRight size={19} strokeWidth={2.8} />
                </button>
                <p className="field-hint">
                  {onlineCount < MIN_ONLINE_PLAYERS
                    ? 'At least 2 players are needed to start.'
                    : poolCount === 0
                      ? 'Pick at least one word pack with playable words below.'
                      : `${onlineCount} players · ${settings.roundsPerPlayer} ${settings.roundsPerPlayer === 1 ? 'round' : 'rounds'} per player · ${poolCount} words in the deck.`}
                </p>
              </>
            ) : (
              <>
                <div className="waiting-pill">
                  <Loader2 size={17} className="spin" /> Waiting for {hostPlayer?.name ?? 'the host'} to start…
                </div>
                <p className="field-hint">Settings are set by the host. Stretch your clue-giving muscles meanwhile.</p>
              </>
            )}
          </div>
          <div className="lobby-reactions">
            <span>Say hi:</span>
            <ReactionBar onReact={onReact} />
          </div>
        </section>

        <section className="online-card online-settings-card">
          {isHost ? (
            <>
              <div className="online-card-head">
                <h2>Game settings</h2>
                <span className="tag-live">Editable by you</span>
              </div>
              <div className="online-settings-editor">
                <div className="online-setting-row">
                  <div>
                    <span className="field-label">Rounds per player</span>
                    <p className="field-hint">Everyone clues once per round. 2–3 rounds makes a proper game night.</p>
                  </div>
                  <div className="segmented" role="group" aria-label="Rounds per player">
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={settings.roundsPerPlayer === n ? 'active' : ''}
                        onClick={() => api.updateSettings({ roundsPerPlayer: n })}
                        aria-pressed={settings.roundsPerPlayer === n}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="online-setting-block">
                  <span className="field-label">Timer</span>
                  <TimerPicker
                    timer={settings.timer}
                    onChange={(timer) => api.updateSettings({ timer })}
                    fixedPresets={[30, 45, 60, 90]}
                    hiddenLabel="Hide countdown on every screen"
                    hiddenDescription="Ticks speed up on all devices; only the buzzer reveals when time is up."
                  />
                </div>

                <div className="online-setting-block">
                  <span className="field-label">Clue style</span>
                  <ClueStylePicker value={settings.clueStyle} onChange={(clueStyle) => api.updateSettings({ clueStyle })} />
                </div>

                <div className="online-setting-block">
                  <Toggle
                    checked={settings.allowSkips}
                    onChange={(allowSkips) => api.updateSettings({ allowSkips })}
                    label="Allow skips"
                    description="A skip deals a new synced word and costs time. Skipped words never score."
                  />
                </div>

                <div className="online-setting-block">
                  <span className="field-label">Word packs &amp; difficulty</span>
                  <CategoryPicker
                    selected={settings.packIds}
                    onChange={(packIds) => api.updateSettings({ packIds })}
                    difficulty={settings.difficulty}
                  />
                  <div className="spaced-top">
                    <DifficultyPicker value={settings.difficulty} onChange={(difficulty) => api.updateSettings({ difficulty })} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="online-card-head">
                <h2>Game settings</h2>
                <span className="tag-live">Set by host</span>
              </div>
              <dl className="settings-summary">
                <div>
                  <dt>Timer</dt>
                  <dd>{describeTimer(settings.timer)}</dd>
                </div>
                <div>
                  <dt>Format</dt>
                  <dd>
                    {settings.roundsPerPlayer} {settings.roundsPerPlayer === 1 ? 'round' : 'rounds'} per player · turns rotate
                  </dd>
                </div>
                <div>
                  <dt>Clue style</dt>
                  <dd>
                    {CLUE_STYLE_MAP[settings.clueStyle].emoji} {CLUE_STYLE_MAP[settings.clueStyle].name}
                  </dd>
                </div>
                <div>
                  <dt>Skips</dt>
                  <dd>{settings.allowSkips ? 'Allowed — each skip costs time' : 'Not allowed'}</dd>
                </div>
                <div>
                  <dt>Difficulty</dt>
                  <dd>{describeDifficulty(settings.difficulty)}</dd>
                </div>
                <div>
                  <dt>Packs</dt>
                  <dd>
                    {packNames.length > 0 ? packNames.join(', ') : 'None selected yet'} · {poolCount} playable words
                  </dd>
                </div>
              </dl>
              <div className="guest-room-note">
                <Wifi size={17} />
                <p>
                  You’re in! The host can still tweak settings until the game starts. Use a voice call so everyone can
                  hear the clues.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Finished                                                            */
/* ------------------------------------------------------------------ */

function FinishedView({
  api,
  onLeave,
  onReact,
}: {
  api: OnlineRoomApi;
  onLeave: () => void;
  onReact: (emoji: string) => void;
}) {
  const room = api.room!;
  const { players, winnerIds } = room;
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const top = sorted[0]?.score ?? 0;
  const winners = players.filter((p) => winnerIds?.includes(p.id));
  const hostPlayer = players.find((p) => p.isHost);
  const winnerNames = winners.map((w) => w.name).join(' & ');

  return (
    <div className="online-phase summary-stage online-finished">
      <div className="summary-screen">
        <span className="summary-kicker">Room {room.code} · Final scores</span>
        <h1 className="summary-title">
          {winners.length === 0 ? (
            <>
              Nobody scored — <span className="marker marker-lime">rematch?</span>
            </>
          ) : winners.length === 1 ? (
            <>
              <span className="marker marker-lime">{winners[0].name}</span> wins!
            </>
          ) : (
            <>
              It’s a <span className="marker marker-lime">tie!</span>
            </>
          )}
        </h1>
        <p className="summary-sub">
          {winners.length === 0
            ? 'The buzzer went undefeated. The host can fire up a fresh deck whenever you’re ready.'
            : `${winnerNames} ${winners.length > 1 ? 'share' : 'takes'} the crown with ${top} correct ${top === 1 ? 'word' : 'words'}. Great clue-giving, everyone.`}
        </p>
        <div className="leaderboard">
          {sorted.map((p, i) => {
            const isWinner = winners.some((w) => w.id === p.id);
            return (
              <div key={p.id} className={`leaderboard-row ${isWinner ? 'winner' : ''} ${!p.online ? 'offline' : ''}`}>
                <span className="leaderboard-rank">{i + 1}</span>
                <PlayerBadge name={p.name} color={p.color} />
                <span className="leaderboard-name">
                  {p.name}
                  {p.id === api.myId ? <small> (you)</small> : null}
                  {p.isHost ? <Crown size={14} className="inline-crown" /> : null}
                </span>
                <div className="leaderboard-bar">
                  <span
                    style={{
                      width: `${top > 0 ? Math.max(6, (p.score / top) * 100) : 0}%`,
                      background: `var(--c-${p.color})`,
                    }}
                  />
                </div>
                <span className="leaderboard-score">{p.score}</span>
              </div>
            );
          })}
        </div>
        <div className="summary-actions">
          {api.isHost ? (
            <>
              <button
                type="button"
                className="btn btn-lime btn-lg"
                onClick={() => {
                  unlockAudio();
                  playSound('start');
                  api.rematch();
                }}
              >
                <RotateCcw size={18} /> Rematch · fresh deck
              </button>
              <button type="button" className="btn btn-outline-light btn-lg" onClick={() => api.backToLobby()}>
                Back to lobby
              </button>
            </>
          ) : (
            <div className="waiting-pill">
              <Loader2 size={17} className="spin" /> Waiting for {hostPlayer?.name ?? 'the host'} to start a rematch…
            </div>
          )}
          <button type="button" className="btn btn-outline-light btn-lg" onClick={onLeave}>
            Leave room
          </button>
        </div>
        <div className="finished-reactions">
          <span>Cheer for the champion:</span>
          <ReactionBar onReact={onReact} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function ReactionBar({ onReact }: { onReact: (emoji: string) => void }) {
  return (
    <div className="reaction-bar" role="group" aria-label="Quick reactions">
      {REACTION_EMOJIS.map((emoji) => (
        <button key={emoji} type="button" onClick={() => onReact(emoji)} aria-label={`React with ${emoji}`}>
          {emoji}
        </button>
      ))}
    </div>
  );
}

function ReactionRow({ onReact }: { onReact: (emoji: string) => void }) {
  return (
    <div className="online-reactions">
      <span>Quick react:</span>
      <ReactionBar onReact={onReact} />
    </div>
  );
}

function ReactionToast({ reaction }: { reaction: Reaction }) {
  return (
    <div key={reaction.id} className="reaction-toast" role="status">
      <span className="reaction-toast-emoji">{reaction.emoji}</span>
      <span>
        <b>{reaction.name}</b> reacted
      </span>
    </div>
  );
}

function LeaveRoomModal({
  open,
  isHost,
  onClose,
  onLeave,
}: {
  open: boolean;
  isHost: boolean;
  onClose: () => void;
  onLeave: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isHost ? 'Close this room?' : 'Leave this room?'}
      tone="dark"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline-light" onClick={onClose}>
            Stay
          </button>
          <button type="button" className="btn btn-coral" onClick={onLeave}>
            {isHost ? 'Close room' : 'Leave room'}
          </button>
        </>
      }
    >
      {isHost ? (
        <p>
          As the host, your device runs this room. Closing it disconnects everyone and ends the game for all players.
          It can’t be undone.
        </p>
      ) : (
        <p>
          You’ll drop out of the game. If the host is still in the lobby afterwards, you can rejoin with the room code.
          During a live game you’ll be marked offline and your remaining turns will be skipped.
        </p>
      )}
    </Modal>
  );
}
