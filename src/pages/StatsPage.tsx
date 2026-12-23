import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Flame,
  Gamepad2,
  Globe2,
  Hourglass,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { GameModeId, HistoryEntry } from '../types';
import { Modal } from '../components/Modal';
import { formatClock } from '../lib/words';

const MODE_META: Record<GameModeId, { label: string; icon: typeof Zap; tone: string }> = {
  sprint: { label: 'Sprint', icon: Zap, tone: 'lime' },
  daily: { label: 'Daily Zinger', icon: CalendarDays, tone: 'yellow' },
  classic: { label: 'Classic', icon: Flame, tone: 'coral' },
  marathon: { label: 'Marathon', icon: Trophy, tone: 'violet' },
  referee: { label: 'Referee', icon: Hourglass, tone: 'sky' },
  online: { label: 'Online room', icon: Globe2, tone: 'yellow' },
};

function formatWhen(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (sameDay) return `Today · ${time}`;
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' })} · ${time}`;
}

export function StatsPage() {
  const { stats, history, daily, customPacks, resetAllData, toast } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const totalJudged = stats.wordsCorrect + stats.wordsSkipped;
  const accuracy = totalJudged > 0 ? Math.round((stats.wordsCorrect / totalJudged) * 100) : 0;
  const dailyEntries = Object.entries(daily).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 10);
  const maxDaily = dailyEntries.reduce((m, [, r]) => Math.max(m, r.best), 0);

  const statCards = [
    { label: 'Words got right', value: stats.wordsCorrect, icon: Target, tone: 'lime', sub: `${totalJudged} judged all-time` },
    { label: 'Games logged', value: stats.games, icon: Gamepad2, tone: 'violet', sub: `${customPacks.length} custom ${customPacks.length === 1 ? 'deck' : 'decks'} built` },
    { label: 'Solo sprint best', value: stats.bestSprint || '—', icon: TrendingUp, tone: 'coral', sub: stats.bestSprint > 0 ? 'correct words in one sprint' : 'Play a solo sprint to set it' },
    { label: 'Daily best', value: stats.bestDaily || '—', icon: Sparkles, tone: 'yellow', sub: stats.dailyStreak > 0 ? `${stats.dailyStreak}-day streak 🔥` : 'Play today’s Daily Zinger' },
  ];

  return (
    <main className="stats-page">
      <section className="stats-hero">
        <span className="eyebrow">
          <TrendingUp size={15} /> Local stats &amp; history
        </span>
        <h1>
          The scoreboard <span className="marker marker-lime">of you.</span>
        </h1>
        <p>
          Everything here lives in this browser on this device — no account, no cloud sync. Play a Sprint, Classic,
          Marathon, Referee round, or Daily, and it’ll show up below.
        </p>
      </section>

      <section className="stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`stat-card tone-${card.tone}`}>
              <span className="stat-icon">
                <Icon size={20} />
              </span>
              <span className="stat-label">{card.label}</span>
              <strong className="stat-value">{card.value}</strong>
              <span className="stat-sub">{card.sub}</span>
            </div>
          );
        })}
      </section>

      <section className="stats-detail-row">
        <div className="stats-panel">
          <div className="stats-panel-head">
            <h2>
              <Target size={19} /> Accuracy &amp; habits
            </h2>
          </div>
          <div className="accuracy-block">
            <div className="accuracy-ring" style={{ '--pct': `${accuracy}%` } as React.CSSProperties}>
              <strong>{accuracy}%</strong>
              <span>got it</span>
            </div>
            <div className="accuracy-copy">
              <p>
                Out of <b>{totalJudged}</b> judged words, you marked <b>{stats.wordsCorrect}</b> correct and skipped{' '}
                <b>{stats.wordsSkipped}</b>.
              </p>
              <div className="accuracy-bar">
                <span style={{ width: `${accuracy}%` }} />
              </div>
              <p className="field-hint">
                {totalJudged === 0
                  ? 'No words judged yet — your first game is one tap away.'
                  : accuracy >= 80
                    ? 'Sharper than a piranha. Your clue-giving is elite.'
                    : accuracy >= 55
                      ? 'Solid! A few more custom words and you’ll be unstoppable.'
                      : 'The buzzer is winning right now. A rematch is clearly in order.'}
              </p>
            </div>
          </div>
        </div>

        <div className="stats-panel">
          <div className="stats-panel-head">
            <h2>
              <CalendarDays size={19} /> Daily history
            </h2>
            {stats.dailyStreak > 0 ? (
              <span className="streak-badge">
                <Flame size={14} /> {stats.dailyStreak}-day streak
              </span>
            ) : null}
          </div>
          {dailyEntries.length === 0 ? (
            <div className="stats-empty small">
              <p>No Daily Zinger results yet.</p>
              <Link to="/daily" className="btn btn-ink btn-sm">
                Play today’s daily
              </Link>
            </div>
          ) : (
            <ul className="daily-bars">
              {dailyEntries.map(([date, rec]) => (
                <li key={date}>
                  <span className="daily-bar-date">{date === new Date().toLocaleDateString('en-CA') ? 'Today' : new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <span className="daily-bar-track">
                    <span style={{ width: `${Math.max(6, (rec.best / Math.max(1, maxDaily)) * 100)}%` }} />
                  </span>
                  <span className="daily-bar-value">
                    {rec.best} <small>· {formatClock(rec.plays * 60)} played</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="stats-history">
        <div className="stats-panel-head">
          <h2>
            <RotateCcw size={19} /> Recent games
          </h2>
          {history.length > 0 ? <span className="saved-count muted">Last {Math.min(history.length, 60)} games</span> : null}
        </div>
        {history.length === 0 ? (
          <div className="stats-empty">
            <span className="stats-empty-emoji">🎙️</span>
            <h3>No games logged yet</h3>
            <p>Your finished Sprints, Classics, Marathons, Dailies, and saved Referee tallies will collect here.</p>
            <div className="stats-empty-actions">
              <Link to="/play/sprint" className="btn btn-ink">
                <Zap size={17} /> Start a Sprint
              </Link>
              <Link to="/play/classic" className="btn btn-outline">
                <Users size={17} /> Play Classic
              </Link>
              <Link to="/" className="btn btn-outline">
                See all modes
              </Link>
            </div>
          </div>
        ) : (
          <ul className="history-list">
            {history.map((entry) => (
              <HistoryRow
                key={entry.id}
                entry={entry}
                open={openId === entry.id}
                onToggle={() => setOpenId(openId === entry.id ? null : entry.id)}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="stats-danger">
        <div>
          <h3>Local data &amp; privacy</h3>
          <p>
            Zinger stores settings, stats, custom decks, and saved games in this browser only. Clearing site data or
            resetting below removes everything on this device.
          </p>
        </div>
        <button type="button" className="btn btn-outline danger-outline" onClick={() => setResetOpen(true)}>
          <Trash2 size={16} /> Reset all local data
        </button>
      </section>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all local data?"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setResetOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-coral"
              onClick={() => {
                resetAllData();
                setResetOpen(false);
                toast('Local data cleared. Fresh start!', 'default');
              }}
            >
              <Trash2 size={16} /> Reset everything
            </button>
          </>
        }
      >
        <p>
          This erases your stats, game history, daily records, custom decks, word history, and any saved local games on
          this device. It can’t be undone.
        </p>
      </Modal>
    </main>
  );
}

function HistoryRow({ entry, open, onToggle }: { entry: HistoryEntry; open: boolean; onToggle: () => void }) {
  const meta = MODE_META[entry.mode] ?? MODE_META.sprint;
  const Icon = meta.icon;
  return (
    <li className={`history-item ${open ? 'open' : ''}`}>
      <button type="button" className="history-summary" onClick={onToggle} aria-expanded={open}>
        <span className={`history-mode tone-${meta.tone}`}>
          <Icon size={16} />
        </span>
        <span className="history-main">
          <strong>{entry.title}</strong>
          <span>{entry.summary}</span>
        </span>
        <span className="history-metrics">
          <span className="h-correct">✓ {entry.correctWords}</span>
          <span className="h-skip">↷ {entry.skippedWords}</span>
        </span>
        <span className="history-time">{formatWhen(entry.playedAt)}</span>
        <span className="history-chevron">{open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</span>
      </button>
      {open ? (
        <div className="history-details">
          <div className="history-meta-row">
            <span className="mode-tag">{meta.label}</span>
            {entry.winners && entry.winners.length > 0 ? <span className="winner-tag">🏆 {entry.winners.join(' & ')}</span> : null}
          </div>
          {entry.details && entry.details.length > 0 ? (
            <div className="history-words">
              {entry.details.map((d, i) => (
                <span key={`${d.text}-${i}`} className={`history-word ${d.outcome === 'correct' ? 'correct' : d.outcome === 'skip' ? 'skip' : 'unused'}`}>
                  {d.outcome === 'correct' ? '✓' : d.outcome === 'skip' ? '↷' : '·'} {d.text}
                </span>
              ))}
            </div>
          ) : (
            <p className="field-hint">No word-by-word tape was saved for this game.</p>
          )}
        </div>
      ) : null}
    </li>
  );
}
