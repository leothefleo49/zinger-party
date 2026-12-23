import { Link } from 'react-router-dom';
import { CalendarDays, Flame, Play, Share2, Sparkles, Timer } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { dailyNumber, localDateKey } from '../lib/words';
import { shareOrCopy } from '../lib/clipboard';

export function buildDailyShareText(dateKey: string, score: number, streak?: number): string {
  const lines = [
    `⚡ Zinger Daily #${dailyNumber(dateKey)}`,
    `I got ${score} ${score === 1 ? 'word' : 'words'} in 60 seconds.`,
    streak && streak > 0 ? `🔥 ${streak}-day streak` : '',
    'Think you can talk faster?',
  ].filter(Boolean);
  return lines.join('\n');
}

export function DailyCard() {
  const { daily, stats, toast } = useApp();
  const today = localDateKey();
  const rec = daily[today];
  const n = dailyNumber(today);
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  const share = async () => {
    if (!rec) return;
    const text = buildDailyShareText(today, rec.best, stats.dailyStreak);
    const result = await shareOrCopy(`Zinger Daily #${n}`, text, `${window.location.origin}/daily`);
    if (result === 'copied') toast('Daily result copied — go challenge a friend!', 'success');
    else if (result === 'failed') toast('Couldn’t open sharing on this device.', 'warn');
  };

  return (
    <div className="daily-card">
      <div className="daily-copy">
        <div className="daily-topline">
          <span className="daily-pill">
            <CalendarDays size={15} /> Daily Zinger #{n}
          </span>
          <span className="daily-date">{dateLabel}</span>
        </div>
        <h2>
          One minute. Same words for everyone.
          <br />
          <span className="daily-highlight">Can you beat your friends?</span>
        </h2>
        <p>
          A brand-new seeded 60-second sprint every day. No categories to pick, no settings to fiddle with — just
          open it and start clue-giving. Come back tomorrow for a fresh deck and keep that streak alive.
        </p>
        <div className="daily-facts">
          <span>
            <Timer size={15} /> 60 seconds, countdown visible
          </span>
          <span>
            <Sparkles size={15} /> Mixed packs, easy to hard
          </span>
          <span>
            <Flame size={15} /> Same deck worldwide
          </span>
        </div>
        <div className="daily-actions">
          <Link to="/daily" className="btn btn-lime btn-lg">
            <Play size={18} fill="currentColor" /> {rec ? `Play again · best ${rec.best}` : 'Play today’s challenge'}
          </Link>
          {rec ? (
            <button type="button" className="btn btn-ghost-light btn-lg" onClick={share}>
              <Share2 size={17} /> Share score
            </button>
          ) : null}
        </div>
      </div>
      <div className="daily-scoreboard" aria-label="Daily stats">
        <div className="daily-score-main">
          <span className="daily-score-label">Today’s best</span>
          <strong>{rec ? rec.best : '?'}</strong>
          <small>{rec ? `${rec.plays} ${rec.plays === 1 ? 'attempt' : 'attempts'} today` : 'No attempts yet today'}</small>
        </div>
        <div className="daily-score-row">
          <div>
            <span>Current streak</span>
            <b>
              {stats.dailyStreak} {stats.dailyStreak === 1 ? 'day' : 'days'} {stats.dailyStreak > 0 ? '🔥' : ''}
            </b>
          </div>
          <div>
            <span>All-time daily best</span>
            <b>{stats.bestDaily || '—'}</b>
          </div>
        </div>
        <div className="daily-scroll-deco" aria-hidden="true">
          <span>60s</span>
          <span>!!!</span>
          <span>GO</span>
        </div>
      </div>
    </div>
  );
}
