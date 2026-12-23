import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, Clock, Flame, Play, Share2, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { buildDailyShareText } from '../components/DailyCard';
import { dailyNumber, localDateKey } from '../lib/words';
import { makeDailyConfig, sprintLabel, startSprintSession } from '../lib/sessions';
import { loadLocalGame, saveLocalGame } from '../lib/storage';
import { shareOrCopy } from '../lib/clipboard';
import { playSound, unlockAudio } from '../lib/sound';
import type { SprintConfig, SprintState } from '../lib/engine';

export function DailyPage() {
  const navigate = useNavigate();
  const { allPacks, seenIds, daily, stats, toast } = useApp();
  const today = localDateKey();
  const n = dailyNumber(today);
  const rec = daily[today];
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const [saved] = useState(() => loadLocalGame<{ config?: SprintConfig; state?: SprintState }>('sprint'));
  const hasSavedToday = Boolean(
    saved?.data?.state && saved.data.config?.isDaily && saved.data.config.dailyKey === today,
  );

  const config = useMemo(() => makeDailyConfig(allPacks, today), [allPacks, today]);
  const pastDays = useMemo(
    () =>
      Object.entries(daily)
        .sort((a, b) => (a[0] < b[0] ? 1 : -1))
        .slice(0, 7),
    [daily],
  );

  const start = () => {
    unlockAudio();
    playSound('start');
    const state = startSprintSession(config, allPacks, seenIds);
    if (state.deck.length === 0) {
      toast('No daily words available — pick a custom setup instead.', 'warn');
      return;
    }
    saveLocalGame('sprint', sprintLabel(state.config), { config: state.config, state });
    navigate('/game/sprint');
  };

  const share = async () => {
    if (!rec) return;
    const text = buildDailyShareText(today, rec.best, stats.dailyStreak);
    const res = await shareOrCopy(`Zinger Daily #${n}`, text, `${window.location.origin}/daily`);
    if (res === 'copied') toast('Daily result copied — go challenge a friend!', 'success');
    else if (res === 'failed') toast('Couldn’t share on this device.', 'warn');
  };

  return (
    <main className="daily-page">
      <div className="daily-hero">
        <div className="daily-hero-copy">
          <span className="eyebrow eyebrow-light">
            <CalendarDays size={15} /> Daily Zinger #{n} · {dateLabel}
          </span>
          <h1>
            Sixty seconds. <span className="marker marker-lime">One shared deck.</span>
          </h1>
          <p>
            Every day brings a fresh seeded sprint. Everyone gets the same mixed-pack deck and the same 60-second clock.
            Describe the words, tap <b>Got it</b> when someone says them, and fix any slips in the review before your
            score is final.
          </p>
          <div className="daily-hero-actions">
            {hasSavedToday ? (
              <button type="button" className="btn btn-lime btn-lg" onClick={() => navigate('/game/sprint')}>
                <Play size={18} fill="currentColor" /> Resume today’s run
              </button>
            ) : (
              <button type="button" className="btn btn-lime btn-lg" onClick={start}>
                <Play size={18} fill="currentColor" /> {rec ? 'Play again' : 'Start today’s sprint'}
              </button>
            )}
            {rec ? (
              <button type="button" className="btn btn-outline-light btn-lg" onClick={share}>
                <Share2 size={18} /> Share my score
              </button>
            ) : null}
            <Link to="/play/sprint" className="btn btn-outline-light btn-lg">
              Custom sprint instead
            </Link>
          </div>
          <div className="daily-rules">
            <span>
              <Check size={15} strokeWidth={3} /> 60 seconds, visible countdown
            </span>
            <span>
              <Check size={15} strokeWidth={3} /> All {allPacks.filter((p) => !p.adult).length} all-ages packs in the mix
            </span>
            <span>
              <Check size={15} strokeWidth={3} /> Skips allowed, only correct words score
            </span>
          </div>
        </div>

        <div className="daily-hero-board">
          <div className="daily-ticket">
            <span className="daily-ticket-top">TODAY’S SCORE</span>
            <strong className="daily-ticket-score">{rec ? rec.best : '?'}</strong>
            <span className="daily-ticket-sub">{rec ? `${rec.plays} ${rec.plays === 1 ? 'attempt' : 'attempts'} today` : 'Be the first to set the bar'}</span>
            <div className="daily-ticket-row">
              <div>
                <Flame size={16} /> Streak
                <b>
                  {stats.dailyStreak} {stats.dailyStreak === 1 ? 'day' : 'days'}
                </b>
              </div>
              <div>
                <Trophy size={16} /> All-time
                <b>{stats.bestDaily || '—'}</b>
              </div>
            </div>
            <span className="daily-ticket-serial">ZINGER · DAILY #{String(n).padStart(4, '0')} · 60s</span>
          </div>
          <div className="daily-board-deco" aria-hidden="true">
            <span>⚡</span>
            <span>SAY IT!</span>
          </div>
        </div>
      </div>

      <div className="daily-info-grid">
        <section className="daily-info-card">
          <h2>
            <Clock size={20} /> How the daily works
          </h2>
          <ol className="daily-steps">
            <li>
              <b>One run, one deck.</b> The deck is generated from today’s date, so every player gets the same words in
              the same order. Pack preferences don’t change it.
            </li>
            <li>
              <b>Clue out loud.</b> You’re the clue-giver. Describe each word to whoever is around — no rhymes, first
              letters, or pieces of the word.
            </li>
            <li>
              <b>Tap honestly, then fix it.</b> Use the two separate buttons while the clock runs. After the buzzer,
              flip any word that was mis-tagged before locking in your score.
            </li>
            <li>
              <b>Come back tomorrow.</b> Your best score and play count are saved on this device. Play daily to build a
              streak.
            </li>
          </ol>
        </section>

        <section className="daily-info-card">
          <h2>
            <Sparkles size={20} /> Recent dailies
          </h2>
          {pastDays.length === 0 ? (
            <div className="daily-empty">
              <span className="daily-empty-emoji">🗓️</span>
              <p>No daily results on this device yet. Today’s puzzle is waiting.</p>
              <button type="button" className="btn btn-ink btn-sm" onClick={start}>
                Play Daily #{n} <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <ul className="daily-past-list">
              {pastDays.map(([date, r]) => {
                const isToday = date === today;
                return (
                  <li key={date}>
                    <span className="daily-past-date">
                      <b>{isToday ? 'Today' : new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b>
                      <small>Daily #{dailyNumber(date)}</small>
                    </span>
                    <span className="daily-past-bar" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, Math.max(8, (r.best / 25) * 100))}%` }} />
                    </span>
                    <span className="daily-past-score">
                      <b>{r.best}</b>
                      <small>{r.plays} {r.plays === 1 ? 'try' : 'tries'}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="field-hint daily-reset-hint">
            Dailies reset at local midnight. “Play again” replays the same deck — only your best score counts on the
            board, but every run is logged in your stats.
          </p>
        </section>
      </div>
    </main>
  );
}
