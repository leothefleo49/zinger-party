import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import type { Outcome, PlayerColor, Word } from '../types';
import { useApp } from '../store/AppContext';
import {
  MAX_ONLINE_PLAYERS,
  MIN_ONLINE_PLAYERS,
  REACTION_EMOJIS,
  hostPeerId,
  isOutcome,
  nextPlayerColor,
  normalizeRoomCode,
  sanitizeOnlineName,
  sanitizeOnlineSettings,
  uniqueOnlineName,
  type OnlinePlayer,
  type OnlineSettings,
  type OnlineState,
  type OnlineTurn,
  type Reaction,
} from '../lib/online';
import {
  appendResult,
  countCorrect,
  toggleResultOutcome,
} from '../lib/engine';
import { buildDeck, drawNext, rollDurationMs } from '../lib/words';
import { makeRoomCode, randomId, shuffle } from '../lib/rng';

export type OnlineStatus = 'idle' | 'connecting-host' | 'joining' | 'in-room' | 'error';

type Role = 'none' | 'host' | 'guest';

type ClientAction =
  | { type: 'turn:ready' }
  | { type: 'mark'; outcome: Outcome }
  | { type: 'toggle'; index: number }
  | { type: 'lock' }
  | { type: 'reaction'; emoji: string };

export interface OnlineRoomApi {
  status: OnlineStatus;
  error: string | null;
  room: OnlineState | null;
  myId: string | null;
  isHost: boolean;
  serverOffset: number;
  reaction: Reaction | null;
  clearReaction: () => void;
  createRoom: (name: string, settings: OnlineSettings) => void;
  joinRoom: (name: string, code: string) => void;
  leaveRoom: () => void;
  updateSettings: (patch: Partial<OnlineSettings>) => void;
  startGame: () => void;
  rematch: () => void;
  backToLobby: () => void;
  readyTurn: () => void;
  mark: (outcome: Outcome) => void;
  toggleResult: (index: number) => void;
  lockTurn: () => void;
  hostEndTurn: () => void;
  hostTimeUp: () => void;
  hostForceLock: () => void;
  hostSkipTurn: () => void;
  sendReaction: (emoji: string) => void;
}

function mapPeerError(type: string | undefined, role: 'host' | 'guest'): string {
  if (type === 'peer-unavailable' || type === 'invalid-id') {
    return 'Room not found. Double-check the code — or ask the host to reopen the room.';
  }
  if (type === 'browser-incompatible') return 'This browser doesn’t support WebRTC, which online rooms need.';
  if (type === 'network' || type === 'server-error' || type === 'socket-error' || type === 'socket-closed') {
    return role === 'host'
      ? 'Couldn’t reach the online room service. Check your connection and try again.'
      : 'Couldn’t reach the online room. Check your connection and try again.';
  }
  if (type === 'webrtc') return 'Couldn’t open a direct connection. Try another network or Wi-Fi.';
  return role === 'host' ? 'Couldn’t open the room. Please try again.' : 'Couldn’t join the room. Please try again.';
}

function isReactionEmoji(value: unknown): value is string {
  return typeof value === 'string' && (REACTION_EMOJIS as readonly string[]).includes(value);
}

export function useOnlineRoom(): OnlineRoomApi {
  const { allPacks, seenIds } = useApp();
  const allPacksRef = useRef(allPacks);
  allPacksRef.current = allPacks;
  const seenRef = useRef(seenIds);
  seenRef.current = seenIds;

  const [status, setStatusState] = useState<OnlineStatus>('idle');
  const statusRef = useRef<OnlineStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [room, setRoomState] = useState<OnlineState | null>(null);
  const stateRef = useRef<OnlineState | null>(null);
  const [myId, setMyIdState] = useState<string | null>(null);
  const myIdRef = useRef<string | null>(null);
  const [reaction, setReactionState] = useState<Reaction | null>(null);
  const [serverOffsetView, setServerOffsetView] = useState(0);
  const offsetRef = useRef(0);
  const roleRef = useRef<Role>('none');

  const peerRef = useRef<Peer | null>(null);
  const connsRef = useRef<Map<string, DataConnection>>(new Map());
  const guestConnRef = useRef<DataConnection | null>(null);
  const connectTimerRef = useRef<number | null>(null);

  const deckRef = useRef<Word[]>([]);
  const cursorRef = useRef(0);
  const lastTextRef = useRef<string | undefined>(undefined);
  const orderRef = useRef<string[]>([]);

  const setStatus = useCallback((next: OnlineStatus) => {
    statusRef.current = next;
    setStatusState(next);
  }, []);

  const setMyId = useCallback((next: string | null) => {
    myIdRef.current = next;
    setMyIdState(next);
  }, []);

  const applyRoom = useCallback((next: OnlineState | null) => {
    stateRef.current = next;
    setRoomState(next);
  }, []);

  const clearConnectTimer = useCallback(() => {
    if (connectTimerRef.current != null) {
      window.clearTimeout(connectTimerRef.current);
      connectTimerRef.current = null;
    }
  }, []);

  const cleanupConnection = useCallback(() => {
    clearConnectTimer();
    for (const conn of connsRef.current.values()) {
      try {
        conn.close();
      } catch {
        // ignore
      }
    }
    connsRef.current.clear();
    if (guestConnRef.current) {
      try {
        guestConnRef.current.close();
      } catch {
        // ignore
      }
      guestConnRef.current = null;
    }
    if (peerRef.current) {
      try {
        peerRef.current.destroy();
      } catch {
        // ignore
      }
      peerRef.current = null;
    }
    offsetRef.current = 0;
    setServerOffsetView(0);
  }, [clearConnectTimer]);

  useEffect(() => {
    return () => {
      roleRef.current = 'none';
      cleanupConnection();
    };
  }, [cleanupConnection]);

  const sendTo = useCallback((conn: DataConnection, message: unknown) => {
    try {
      if (conn.open) conn.send(message);
    } catch {
      // Connection already closing; close handler deals with it.
    }
  }, []);

  const broadcast = useCallback((message: unknown) => {
    for (const conn of connsRef.current.values()) sendTo(conn, message);
  }, [sendTo]);

  const commitState = useCallback(
    (next: OnlineState) => {
      const stamped: OnlineState = {
        ...next,
        hostNow: Date.now(),
        revision: (stateRef.current?.revision ?? 0) + 1,
      };
      stateRef.current = stamped;
      setRoomState(stamped);
      broadcast({ type: 'state', state: stamped });
    },
    [broadcast],
  );

  /* ------------------------------------------------------------------ */
  /* Host-only game logic                                                */
  /* ------------------------------------------------------------------ */

  function advanceAfterTurn(base: OnlineState, players: OnlinePlayer[], completedTurnNumber: number): OnlineState {
    const order = orderRef.current;
    let n = completedTurnNumber + 1;
    while (n < base.totalTurns && order.length > 0) {
      const pid = order[n % order.length];
      const player = players.find((p) => p.id === pid);
      if (player?.online) {
        const turn: OnlineTurn = {
          playerId: pid,
          playerIndex: n % order.length,
          round: Math.floor(n / order.length) + 1,
          turnNumber: n,
          startedAt: null,
          endsAt: null,
          durationMs: 0,
          card: null,
          results: [],
        };
        return { ...base, players, phase: 'handoff', turn, winnerIds: undefined };
      }
      n++;
    }
    const top = players.reduce((m, p) => Math.max(m, p.score), 0);
    const winnerIds = top > 0 ? players.filter((p) => p.score === top).map((p) => p.id) : [];
    return { ...base, players, phase: 'finished', turn: null, winnerIds };
  }

  function hostStartTurn() {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'handoff' || !s.turn) return;
    const player = s.players.find((p) => p.id === s.turn!.playerId);
    if (!player || !player.online) {
      commitState(advanceAfterTurn(s, s.players, s.turn.turnNumber));
      return;
    }
    const draw = drawNext(deckRef.current, cursorRef.current, lastTextRef.current);
    if (!draw.card) {
      commitState(advanceAfterTurn(s, s.players, s.turn.turnNumber));
      return;
    }
    deckRef.current = draw.deck;
    cursorRef.current = draw.cursor;
    lastTextRef.current = draw.card.text;
    const durationMs = rollDurationMs(s.settings.timer);
    const now = Date.now();
    commitState({
      ...s,
      phase: 'playing',
      turn: { ...s.turn, startedAt: now, endsAt: now + durationMs, durationMs, card: draw.card, results: [], endedReason: undefined },
    });
  }

  function hostFinalizePlaying(reason: 'time' | 'host') {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'playing' || !s.turn) return;
    commitState({ ...s, phase: 'review', turn: { ...s.turn, endsAt: null, endedReason: reason } });
  }

  function hostMark(outcome: Outcome) {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'playing' || !s.turn?.card) return;
    if (outcome === 'skip' && !s.settings.allowSkips) return;
    const card = s.turn.card;
    const results = appendResult(s.turn.results, card, outcome);
    const draw = drawNext(deckRef.current, cursorRef.current, card.text);
    deckRef.current = draw.deck;
    cursorRef.current = draw.cursor;
    lastTextRef.current = card.text;
    if (!draw.card) {
      commitState({
        ...s,
        phase: 'review',
        turn: { ...s.turn, results, card: null, endsAt: null, endedReason: 'time' },
      });
      return;
    }
    commitState({ ...s, turn: { ...s.turn, results, card: draw.card } });
  }

  function hostToggle(index: number) {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'review' || !s.turn) return;
    if (!Number.isInteger(index) || index < 0 || index >= s.turn.results.length) return;
    commitState({ ...s, turn: { ...s.turn, results: toggleResultOutcome(s.turn.results, index) } });
  }

  /** Score the active turn, advance to the next online player, or finish. Also used for forced locks. */
  function hostLockCurrent() {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'review' || !s.turn) return;
    const correct = countCorrect(s.turn.results);
    const players = s.players.map((p) => (p.id === s.turn!.playerId ? { ...p, score: p.score + correct } : p));
    commitState(advanceAfterTurn(s, players, s.turn.turnNumber));
  }

  function hostBeginGame(from: 'lobby' | 'finished') {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== from) return;
    const online = s.players.filter((p) => p.online).map((p) => ({ ...p, score: 0 }));
    if (online.length < MIN_ONLINE_PLAYERS) return;
    const deck = buildDeck({
      packs: allPacksRef.current,
      packIds: s.settings.packIds,
      difficulty: s.settings.difficulty,
      seenIds: seenRef.current,
      limit: 180,
    });
    if (deck.length === 0) return;
    deckRef.current = deck;
    cursorRef.current = 0;
    lastTextRef.current = undefined;
    const order = shuffle(online.map((p) => p.id), Math.random);
    orderRef.current = order;
    const totalTurns = order.length * s.settings.roundsPerPlayer;
    const firstId = order[0];
    commitState({
      ...s,
      players: online,
      phase: 'handoff',
      totalTurns,
      winnerIds: undefined,
      note: undefined,
      turn: {
        playerId: firstId,
        playerIndex: 0,
        round: 1,
        turnNumber: 0,
        startedAt: null,
        endsAt: null,
        durationMs: 0,
        card: null,
        results: [],
      },
    });
  }

  function relayReaction(playerId: string, emoji: string) {
    if (!isReactionEmoji(emoji)) return;
    const name = stateRef.current?.players.find((p) => p.id === playerId)?.name ?? 'Someone';
    const rec: Reaction = { id: randomId('react'), emoji, name };
    setReactionState(rec);
    broadcast({ type: 'reaction', ...rec });
  }

  function hostDisconnect(conn: DataConnection) {
    if (roleRef.current !== 'host') return;
    const id = conn.peer;
    if (!connsRef.current.has(id)) return;
    connsRef.current.delete(id);
    const s = stateRef.current;
    if (!s) return;
    const player = s.players.find((p) => p.id === id);
    if (!player) return;

    if (s.phase === 'lobby') {
      commitState({ ...s, players: s.players.filter((p) => p.id !== id) });
      return;
    }

    const marked = { ...s, players: s.players.map((p) => (p.id === id ? { ...p, online: false } : p)) };
    if (s.phase === 'finished') {
      commitState(marked);
      return;
    }
    if (s.phase === 'handoff' && s.turn?.playerId === id) {
      commitState(advanceAfterTurn(marked, marked.players, s.turn.turnNumber));
      return;
    }
    if ((s.phase === 'playing' || s.phase === 'review') && s.turn?.playerId === id) {
      // The active player dropped: bank what they'd already judged and move on.
      const correct = countCorrect(s.turn.results);
      const players = marked.players.map((p) => (p.id === id ? { ...p, score: p.score + correct } : p));
      commitState(advanceAfterTurn({ ...marked, players }, players, s.turn.turnNumber));
      return;
    }
    commitState(marked);
  }

  function handleHostData(conn: DataConnection, raw: unknown) {
    if (roleRef.current !== 'host') return;
    if (!raw || typeof raw !== 'object') return;
    const msg = raw as Record<string, unknown>;
    const s = stateRef.current;
    if (!s) return;

    if (msg.type === 'hello') {
      if (connsRef.current.has(conn.peer)) return;
      if (s.phase !== 'lobby') {
        sendTo(conn, {
          type: 'rejected',
          reason:
            s.phase === 'finished'
              ? 'That game just finished. Ask the host to head back to the lobby.'
              : 'That room is mid-game. Ask the host to finish and return to the lobby.',
        });
        window.setTimeout(() => {
          try {
            conn.close();
          } catch {
            // ignore
          }
        }, 300);
        return;
      }
      if (s.players.length >= MAX_ONLINE_PLAYERS) {
        sendTo(conn, { type: 'rejected', reason: 'This room is full (8 players max).' });
        window.setTimeout(() => {
          try {
            conn.close();
          } catch {
            // ignore
          }
        }, 300);
        return;
      }
      const base = sanitizeOnlineName(msg.name, `Player ${s.players.length + 1}`);
      const name = uniqueOnlineName(base, s.players);
      const color: PlayerColor = nextPlayerColor(s.players);
      const player: OnlinePlayer = {
        id: conn.peer,
        name,
        color,
        score: 0,
        isHost: false,
        online: true,
      };
      connsRef.current.set(conn.peer, conn);
      commitState({ ...s, players: [...s.players, player] });
      return;
    }

    if (msg.type === 'action') {
      if (!connsRef.current.has(conn.peer)) return;
      const action = msg.action as Record<string, unknown> | undefined;
      if (!action || typeof action !== 'object') return;
      const playerId = conn.peer;
      switch (action.type) {
        case 'turn:ready':
          if (s.phase === 'handoff' && s.turn?.playerId === playerId) hostStartTurn();
          break;
        case 'mark':
          if (s.phase === 'playing' && s.turn?.playerId === playerId && isOutcome(action.outcome)) {
            hostMark(action.outcome);
          }
          break;
        case 'toggle':
          if (s.phase === 'review' && s.turn?.playerId === playerId && typeof action.index === 'number') {
            hostToggle(action.index);
          }
          break;
        case 'lock':
          if (s.phase === 'review' && s.turn?.playerId === playerId) hostLockCurrent();
          break;
        case 'reaction':
          if (isReactionEmoji(action.emoji)) relayReaction(playerId, action.emoji);
          break;
        default:
          break;
      }
    }
  }

  function attachHostConnection(conn: DataConnection) {
    conn.on('data', (data: unknown) => handleHostData(conn, data));
    conn.on('close', () => hostDisconnect(conn));
    conn.on('error', () => hostDisconnect(conn));
  }

  /* ------------------------------------------------------------------ */
  /* Guest-side logic                                                    */
  /* ------------------------------------------------------------------ */

  const sendAction = useCallback((action: ClientAction) => {
    const conn = guestConnRef.current;
    if (!conn?.open) return;
    try {
      conn.send({ type: 'action', action });
    } catch {
      // close handler will surface the disconnect
    }
  }, []);

  function failGuest(message: string) {
    clearConnectTimer();
    roleRef.current = 'none';
    cleanupConnection();
    stateRef.current = null;
    setRoomState(null);
    setMyId(null);
    setError(message);
    setStatus('error');
  }

  function handleGuestData(raw: unknown) {
    if (roleRef.current !== 'guest') return;
    if (!raw || typeof raw !== 'object') return;
    const msg = raw as Record<string, unknown>;
    if (msg.type === 'state') {
      const st = msg.state as OnlineState | undefined;
      if (!st || typeof st.code !== 'string' || !Array.isArray(st.players)) return;
      const now = Date.now();
      clearConnectTimer();
      const newOffset = (typeof st.hostNow === 'number' ? st.hostNow : now) - now;
      offsetRef.current = newOffset;
      setServerOffsetView(newOffset);
      stateRef.current = st;
      setRoomState(st);
      setError(null);
      if (!myIdRef.current) setMyId(peerRef.current?.id ?? null);
      setStatus('in-room');
      return;
    }
    if (msg.type === 'rejected') {
      failGuest(typeof msg.reason === 'string' ? msg.reason : 'Could not join that room.');
      return;
    }
    if (msg.type === 'reaction') {
      if (isReactionEmoji(msg.emoji) && typeof msg.name === 'string') {
        setReactionState({
          id: typeof msg.id === 'string' ? msg.id : randomId('react'),
          emoji: msg.emoji,
          name: msg.name,
        });
      }
    }
  }

  function handleGuestDisconnect() {
    if (roleRef.current !== 'guest') return;
    if (statusRef.current === 'in-room') {
      failGuest('The connection to the room was lost. The host may have closed it.');
    } else if (statusRef.current === 'joining') {
      failGuest('Could not connect to that room. Check the code and try again.');
    }
  }

  function failHost(message: string) {
    roleRef.current = 'none';
    cleanupConnection();
    stateRef.current = null;
    setRoomState(null);
    setMyId(null);
    setError(message);
    setStatus('error');
  }

  /* ------------------------------------------------------------------ */
  /* Public actions                                                      */
  /* ------------------------------------------------------------------ */

  const createRoom = useCallback(
    (name: string, settings: OnlineSettings) => {
      cleanupConnection();
      setError(null);
      applyRoom(null);
      setMyId(null);
      setReactionState(null);
      roleRef.current = 'host';
      setStatus('connecting-host');
      const cleanName = sanitizeOnlineName(name, 'Host');
      const initialSettings = sanitizeOnlineSettings(settings);
      let attempts = 0;

      const tryCreate = () => {
        const code = makeRoomCode(4);
        const peerId = hostPeerId(code);
        let peer: Peer;
        try {
          peer = new Peer(peerId);
        } catch {
          failHost('Online play isn’t available in this browser.');
          return;
        }
        peerRef.current = peer;
        let opened = false;
        clearConnectTimer();
        connectTimerRef.current = window.setTimeout(() => {
          if (peerRef.current === peer && !opened) {
            failHost('Couldn’t reach the online room service. Check your connection and try again.');
          }
        }, 11000);

        peer.on('open', () => {
          if (peerRef.current !== peer) return;
          opened = true;
          clearConnectTimer();
          const hostPlayer: OnlinePlayer = {
            id: 'host',
            name: cleanName,
            color: 'lime',
            score: 0,
            isHost: true,
            online: true,
          };
          const initial: OnlineState = {
            code,
            phase: 'lobby',
            hostId: 'host',
            hostNow: Date.now(),
            players: [hostPlayer],
            settings: initialSettings,
            turn: null,
            totalTurns: 0,
            revision: 0,
          };
          setMyId('host');
          applyRoom(initial);
          setStatus('in-room');
        });
        peer.on('connection', (conn) => {
          if (peerRef.current === peer) attachHostConnection(conn);
        });
        peer.on('error', (err: unknown) => {
          if (peerRef.current !== peer) return;
          const type = (err as { type?: string } | null)?.type;
          if (!opened) {
            if (type === 'unavailable-id' && attempts < 5) {
              attempts++;
              clearConnectTimer();
              try {
                peer.destroy();
              } catch {
                // ignore
              }
              tryCreate();
              return;
            }
            failHost(mapPeerError(type, 'host'));
          }
          // Once the room is open, existing WebRTC data channels survive a signaling blip.
        });
        peer.on('disconnected', () => {
          if (peerRef.current === peer) {
            try {
              peer.reconnect();
            } catch {
              // ignore
            }
          }
        });
      };

      tryCreate();
    },
    [applyRoom, cleanupConnection, clearConnectTimer, setMyId, setStatus],
  );

  const joinRoom = useCallback(
    (name: string, codeInput: string) => {
      cleanupConnection();
      setError(null);
      applyRoom(null);
      setMyId(null);
      setReactionState(null);
      const code = normalizeRoomCode(codeInput);
      if (code.length !== 4) {
        roleRef.current = 'none';
        setError('Enter the 4-character room code.');
        setStatus('error');
        return;
      }
      roleRef.current = 'guest';
      setStatus('joining');
      const cleanName = sanitizeOnlineName(name, 'Player');
      let peer: Peer;
      try {
        peer = new Peer();
      } catch {
        failGuest('Online play isn’t available in this browser.');
        return;
      }
      peerRef.current = peer;
      let opened = false;
      clearConnectTimer();
      connectTimerRef.current = window.setTimeout(() => {
        if (peerRef.current === peer && statusRef.current === 'joining') {
          failGuest('Could not reach that room. Check the code, or ask the host to reopen it.');
        }
      }, 12000);

      peer.on('open', () => {
        if (peerRef.current !== peer) return;
        opened = true;
        try {
          const conn = peer.connect(hostPeerId(code), { reliable: true });
          guestConnRef.current = conn;
          conn.on('open', () => {
            if (peerRef.current !== peer) return;
            sendTo(conn, { type: 'hello', name: cleanName });
          });
          conn.on('data', (data: unknown) => {
            if (peerRef.current === peer) handleGuestData(data);
          });
          conn.on('close', () => {
            if (peerRef.current === peer) handleGuestDisconnect();
          });
          conn.on('error', () => {
            if (peerRef.current === peer) handleGuestDisconnect();
          });
        } catch {
          failGuest('Could not connect to that room. Check the code and try again.');
        }
      });
      peer.on('error', (err: unknown) => {
        if (peerRef.current !== peer) return;
        const type = (err as { type?: string } | null)?.type;
        if (!opened || statusRef.current === 'joining') {
          failGuest(mapPeerError(type, 'guest'));
        }
      });
      peer.on('disconnected', () => {
        if (peerRef.current === peer) {
          try {
            peer.reconnect();
          } catch {
            // ignore
          }
        }
      });
    },
    [applyRoom, cleanupConnection, clearConnectTimer, sendTo, setMyId, setStatus],
  );

  const leaveRoom = useCallback(() => {
    cleanupConnection();
    roleRef.current = 'none';
    stateRef.current = null;
    setRoomState(null);
    setMyId(null);
    setError(null);
    setReactionState(null);
    setStatus('idle');
    orderRef.current = [];
    deckRef.current = [];
    cursorRef.current = 0;
    lastTextRef.current = undefined;
  }, [cleanupConnection, setMyId, setStatus]);

  const updateSettings = useCallback(
    (patch: Partial<OnlineSettings>) => {
      if (roleRef.current !== 'host') return;
      const s = stateRef.current;
      if (!s || s.phase !== 'lobby') return;
      commitState({ ...s, settings: sanitizeOnlineSettings({ ...s.settings, ...patch }) });
    },
    [commitState],
  );

  const startGame = useCallback(() => hostBeginGame('lobby'), []); // eslint-disable-line react-hooks/exhaustive-deps

  const rematch = useCallback(() => hostBeginGame('finished'), []); // eslint-disable-line react-hooks/exhaustive-deps

  const backToLobby = useCallback(() => {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || s.phase !== 'finished') return;
    const online = s.players.filter((p) => p.online).map((p) => ({ ...p, score: 0 }));
    orderRef.current = [];
    commitState({ ...s, players: online, phase: 'lobby', turn: null, totalTurns: 0, winnerIds: undefined });
  }, [commitState]);

  const readyTurn = useCallback(() => {
    if (roleRef.current === 'host') hostStartTurn();
    else if (roleRef.current === 'guest') sendAction({ type: 'turn:ready' });
  }, [sendAction]); // eslint-disable-line react-hooks/exhaustive-deps

  const mark = useCallback(
    (outcome: Outcome) => {
      if (roleRef.current === 'host') hostMark(outcome);
      else if (roleRef.current === 'guest') sendAction({ type: 'mark', outcome });
    },
    [sendAction], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const toggleResult = useCallback(
    (index: number) => {
      if (roleRef.current === 'host') hostToggle(index);
      else if (roleRef.current === 'guest') sendAction({ type: 'toggle', index });
    },
    [sendAction], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const lockTurn = useCallback(() => {
    if (roleRef.current === 'host') hostLockCurrent();
    else if (roleRef.current === 'guest') sendAction({ type: 'lock' });
  }, [sendAction]); // eslint-disable-line react-hooks/exhaustive-deps

  const hostEndTurn = useCallback(() => {
    hostFinalizePlaying('host');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hostTimeUp = useCallback(() => {
    hostFinalizePlaying('time');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hostForceLock = useCallback(() => {
    hostLockCurrent();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hostSkipTurn = useCallback(() => {
    if (roleRef.current !== 'host') return;
    const s = stateRef.current;
    if (!s || !s.turn) return;
    if (s.phase === 'handoff') {
      commitState(advanceAfterTurn(s, s.players, s.turn.turnNumber));
    } else if (s.phase === 'review') {
      hostLockCurrent();
    }
  }, [commitState]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendReaction = useCallback(
    (emoji: string) => {
      if (!isReactionEmoji(emoji)) return;
      if (roleRef.current === 'host') relayReaction('host', emoji);
      else if (roleRef.current === 'guest') sendAction({ type: 'reaction', emoji });
    },
    [sendAction], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const clearReaction = useCallback(() => setReactionState(null), []);

  return {
    status,
    error,
    room,
    myId,
    isHost: roleRef.current === 'host' && status === 'in-room',
    serverOffset: serverOffsetView,
    reaction,
    clearReaction,
    createRoom,
    joinRoom,
    leaveRoom,
    updateSettings,
    startGame,
    rematch,
    backToLobby,
    readyTurn,
    mark,
    toggleResult,
    lockTurn,
    hostEndTurn,
    hostTimeUp,
    hostForceLock,
    hostSkipTurn,
    sendReaction,
  };
}
