import type { CSSProperties, ReactNode } from 'react';
import { X } from 'lucide-react';
import type { ClueStyle, PlayerColor } from '../types';
import { CLUE_STYLE_MAP, COLOR_HEX, formatClock, formatMs } from '../lib/words';
import { SoundToggle } from './Header';

export function GameTopBar({
  label,
  onExit,
  center,
}: {
  label: string;
  onExit: () => void;
  center?: ReactNode;
}) {
  return (
    <header className="game-top">
      <button type="button" className="game-exit" onClick={onExit}>
        <X size={18} strokeWidth={3} />
        <span>Exit</span>
      </button>
      <div className="game-top-center">
        <span className="game-mode-label">{label}</span>
        {center}
      </div>
      <SoundToggle className="game-sound-btn" />
    </header>
  );
}

interface TimerDisplayProps {
  remainingMs: number;
  totalMs: number;
  hidden: boolean;
  size?: 'md' | 'lg';
  caption?: string;
}

export function TimerDisplay({ remainingMs, totalMs, hidden, size = 'md', caption }: TimerDisplayProps) {
  const total = Math.max(1, totalMs);
  const remaining = Math.max(0, Math.min(remainingMs, total));
  const progress = remaining / total;
  if (hidden) {
    return (
      <div className={`hidden-timer hidden-timer-${size}`} role="timer" aria-label="Hidden timer running">
        <div className="eq-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="hidden-timer-text">
          <strong>Hidden timer</strong>
          <span>{caption ?? 'Listen for the ticks speeding up'}</span>
        </div>
      </div>
    );
  }
  const hot = remaining <= Math.min(10000, total * 0.25);
  const c = 2 * Math.PI * 52;
  const offset = c * (1 - progress);
  return (
    <div className={`ring-timer ring-timer-${size} ${hot ? 'hot' : ''}`} role="timer" aria-label={`Time remaining ${formatMs(remaining)}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" className="ring-track" />
        <circle
          cx="60"
          cy="60"
          r="52"
          className="ring-progress"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="ring-center">
        <span className="ring-time">{formatMs(remaining)}</span>
        {caption ? <span className="ring-caption">{caption}</span> : null}
      </div>
    </div>
  );
}

export function ClueBanner({ style, compact = false }: { style: ClueStyle; compact?: boolean }) {
  const info = CLUE_STYLE_MAP[style];
  if (style === 'classic') {
    return (
      <div className={`clue-banner ${compact ? 'compact' : ''}`}>
        <span className="clue-emoji">{info.emoji}</span>
        <div>
          <strong>{info.name}</strong>
          {!compact ? <span>No rhymes, no first letters, no parts of the word.</span> : null}
        </div>
      </div>
    );
  }
  return (
    <div className={`clue-banner clue-special ${compact ? 'compact' : ''}`}>
      <span className="clue-emoji">{info.emoji}</span>
      <div>
        <strong>{info.name}</strong>
        {!compact ? <span>{info.description}</span> : null}
      </div>
    </div>
  );
}

export function PlayerBadge({
  name,
  color,
  size = 'md',
  active = false,
}: {
  name: string;
  color: PlayerColor;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const style = { '--badge-color': COLOR_HEX[color] } as CSSProperties;
  return (
    <span className={`player-badge player-badge-${size} ${active ? 'active' : ''}`} style={style} aria-hidden="true">
      {initial}
    </span>
  );
}

export interface ScoreEntry {
  name: string;
  color: PlayerColor;
  score: number;
}

export function ScoreStrip({
  entries,
  activeIndex,
  target,
  label,
}: {
  entries: ScoreEntry[];
  activeIndex?: number | null;
  target?: number;
  label?: string;
}) {
  return (
    <div className="score-strip" aria-label={label ?? 'Scoreboard'}>
      {entries.map((e, i) => (
        <div
          key={`${e.name}-${i}`}
          className={`score-pill ${activeIndex === i ? 'active' : ''}`}
          style={{ '--pill-color': COLOR_HEX[e.color] } as CSSProperties}
        >
          <span className="score-dot" aria-hidden="true" />
          <span className="score-name">{e.name}</span>
          <span className="score-num">{e.score}</span>
          {target ? <span className="score-target">/{target}</span> : null}
        </div>
      ))}
    </div>
  );
}

export function BigWordCard({
  word,
  packHint,
  kicker,
  tone = 'paper',
}: {
  word: string;
  packHint?: string;
  kicker?: string;
  tone?: 'paper' | 'lime' | 'violet' | 'coral';
}) {
  const long = word.length > 22;
  const mid = word.length > 13;
  return (
    <div className={`word-card word-card-${tone}`}>
      {kicker ? <span className="word-kicker">{kicker}</span> : null}
      <div className={`word-text ${long ? 'long' : mid ? 'mid' : ''}`}>{word}</div>
      {packHint ? <span className="word-pack-hint">{packHint}</span> : null}
    </div>
  );
}

export function GameStage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`game-screen ${className}`}>
      <div className="game-glow game-glow-a" aria-hidden="true" />
      <div className="game-glow game-glow-b" aria-hidden="true" />
      <div className="game-wrap">{children}</div>
    </div>
  );
}

export function ReviewList({
  results,
  onToggle,
  compact = false,
  emptyText = 'No words judged yet.',
  title,
  readOnlyHint = 'Final — locked in',
}: {
  results: { wordId: string; text: string; outcome: 'correct' | 'skip' }[];
  onToggle?: (index: number) => void;
  compact?: boolean;
  emptyText?: string;
  title?: string;
  readOnlyHint?: string;
}) {
  if (results.length === 0) {
    return (
      <div className={`review-empty ${compact ? 'compact' : ''}`}>
        {title ? <h3>{title}</h3> : null}
        <p>{emptyText}</p>
      </div>
    );
  }
  return (
    <div className={`review-list ${compact ? 'compact' : ''}`}>
      {title ? (
        <div className="review-head">
          <h3>{title}</h3>
          <span>{onToggle ? 'Tap a card to flip correct ⇄ skipped' : readOnlyHint}</span>
        </div>
      ) : null}
      <ul>
        {results.map((r, i) => {
          const correct = r.outcome === 'correct';
          return (
            <li key={`${r.wordId}-${i}`}>
              {onToggle ? (
                <button
                  type="button"
                  className={`review-row ${correct ? 'correct' : 'skip'}`}
                  onClick={() => onToggle(i)}
                  aria-label={`${r.text}: marked ${correct ? 'got it' : 'skipped'}. Flip to ${correct ? 'skipped' : 'got it'}.`}
                >
                  <span className="review-index">{i + 1}</span>
                  <span className="review-word">{r.text}</span>
                  <span className="review-status">
                    {correct ? '✓ Got it' : '↷ Skipped'}
                    <span className="review-flip">tap to flip</span>
                  </span>
                </button>
              ) : (
                <div className={`review-row static ${correct ? 'correct' : 'skip'}`}>
                  <span className="review-index">{i + 1}</span>
                  <span className="review-word">{r.text}</span>
                  <span className="review-status">{correct ? '✓ Got it' : '↷ Skipped'}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ScoreSummaryHero({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="summary-hero">
      <span className="summary-kicker">{kicker}</span>
      <h1>{title}</h1>
      {subtitle ? <p className="summary-sub">{subtitle}</p> : null}
      {children}
    </div>
  );
}

export function TimeBadge({ seconds }: { seconds: number }) {
  return <span className="time-badge">{formatClock(seconds)}</span>;
}
