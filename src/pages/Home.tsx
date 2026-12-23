import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Download,
  Flame,
  Globe2,
  Hourglass,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { BUILTIN_PACKS, TOTAL_BUILTIN_WORDS } from '../data/packs';
import { COLOR_HEX, dailyNumber, localDateKey } from '../lib/words';
import { clearLocalGame, listSavedGames } from '../lib/storage';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { DailyCard } from '../components/DailyCard';

const MODES = [
  {
    id: 'sprint',
    path: '/play/sprint',
    name: 'Sprint',
    badge: 'Solo or party',
    desc: 'One timer, one clue-giver, as many words as you can. Fix any mis-taps in the review screen.',
    meta: '1+ players · Count as many as you can',
    icon: Zap,
    tone: 'lime',
    className: 'mode-sprint',
  },
  {
    id: 'classic',
    path: '/play/classic',
    name: 'Classic Hot Potato',
    badge: 'The party staple',
    desc: 'Guess it, pass it, don’t get caught holding the phone. Hidden buzzer, steal bonus, first to 7.',
    meta: '2 teams · Hidden random timer',
    icon: Flame,
    tone: 'coral',
    className: 'mode-classic',
  },
  {
    id: 'marathon',
    path: '/play/marathon',
    name: '3-Round Marathon',
    badge: 'Time’s Up style',
    desc: 'Same bowl of words, three rounds: talk it out → one word only → full charades.',
    meta: '2 teams · The jokes compound',
    icon: Trophy,
    tone: 'violet',
    className: 'mode-marathon',
  },
  {
    id: 'referee',
    path: '/play/referee',
    name: 'Referee',
    badge: 'Full manual',
    desc: 'Just a timer and a deck. Pause, add time, skip words, flip verdicts — you run the whole show.',
    meta: 'Any group · Countdown or stopwatch',
    icon: Hourglass,
    tone: 'sky',
    className: 'mode-referee',
  },
  {
    id: 'online',
    path: '/online',
    name: 'Online Rooms',
    badge: 'Live',
    desc: 'Faraway friends, one shared deck. Create a room, send the code, take turns clueing on a call.',
    meta: '2–8 players · Everyone on their own phone',
    icon: Globe2,
    tone: 'yellow',
    className: 'mode-online',
  },
] as const;

function timeAgo(ts: number): string {
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export function Home() {
  const navigate = useNavigate();
  const { stats, daily } = useApp();
  const install = useInstallPrompt();
  const [saved, setSaved] = useState(() => listSavedGames());
  const today = localDateKey();
  const dailyRec = daily[today];
  const featuredPacks = useMemo(() => BUILTIN_PACKS.slice(0, 14), []);

  const discardSaved = (mode: string) => {
    clearLocalGame(mode);
    setSaved(listSavedGames());
  };

  return (
    <main className="home">
      {saved.length > 0 ? (
        <div className="resume-bar">
          <div className="resume-bar-inner">
            <div className="resume-copy">
              <RotateCcw size={17} />
              <span>
                Pick up where you left off: <b>{saved[0].label}</b> · {timeAgo(saved[0].savedAt)}
              </span>
            </div>
            <div className="resume-actions">
              <button type="button" className="btn btn-sm btn-lime" onClick={() => navigate(`/game/${saved[0].mode}`)}>
                Resume
              </button>
              <button type="button" className="btn btn-sm btn-ghost-dark" onClick={() => discardSaved(saved[0].mode)}>
                Discard
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={15} /> {BUILTIN_PACKS.length} word packs · {TOTAL_BUILTIN_WORDS.toLocaleString()}+ words · no sign-up
            </span>
            <h1>
              Talk fast.
              <br />
              <span className="highlight-wrap">
                Pass faster.
                <svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true" className="headline-scribble">
                  <path d="M4 15 C 60 2, 120 22, 170 10 S 260 4, 296 13" fill="none" stroke="#FF6B3D" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="hero-sub">
              The catch-phrase party game that lives in your browser. Describe it, guess it, pass it before the buzzer —
              on one phone or across the internet. No app store, no account, no leftovers.
            </p>
            <div className="hero-cta">
              <Link to="/play/sprint" className="btn btn-lg btn-ink">
                <Play size={19} fill="currentColor" /> Quick solo sprint
              </Link>
              <Link to="/online" className="btn btn-lg btn-outline">
                <Globe2 size={19} /> Play with friends online
              </Link>
            </div>
            <div className="hero-proof">
              <span>
                <Check size={15} strokeWidth={3} /> Works offline
              </span>
              <span>
                <Check size={15} strokeWidth={3} /> Installs on Chrome
              </span>
              <span>
                <Check size={15} strokeWidth={3} /> 1 phone or 8
              </span>
            </div>
          </div>

          <div className="hero-stage" aria-label="Preview of Zinger gameplay">
            <div className="hero-blob hero-blob-a" aria-hidden="true" />
            <div className="hero-blob hero-blob-b" aria-hidden="true" />
            <div className="hero-card">
              <div className="mock-top">
                <span className="mock-mode">
                  <Zap size={14} fill="currentColor" /> Sprint · Solo
                </span>
                <span className="mock-timer">
                  <Clock size={14} /> 0:42
                </span>
              </div>
              <div className="mock-clue">Clue: say anything except the word!</div>
              <div className="mock-word-card">
                <span className="mock-kicker">Your word</span>
                <strong>Pineapple</strong>
                <span className="mock-pack">Food &amp; Drink</span>
              </div>
              <div className="mock-actions">
                <span className="mock-btn mock-correct">
                  <Check size={20} strokeWidth={3.2} /> Got it!
                </span>
                <span className="mock-btn mock-skip">Skip</span>
              </div>
              <div className="mock-foot">
                <span>✓ 6 correct</span>
                <span>1 skipped</span>
              </div>
            </div>
            <div className="float-sticker sticker-a" aria-hidden="true">
              <span className="sticker-emoji">🫨</span>
              <div>
                <b>“It’s yellow and… spiky?”</b>
                <span>every clue, eventually</span>
              </div>
            </div>
            <div className="float-sticker sticker-b" aria-hidden="true">
              <span className="sticker-big">+1</span>
              <div>
                <b>Mis-tap fixed!</b>
                <span>Skipped → Got it</span>
              </div>
            </div>
            <div className="float-sticker sticker-c" aria-hidden="true">
              <span className="sticker-emoji">⏱️</span>
              <div>
                <b>Buzzer hidden</b>
                <span>45–75 seconds of panic</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <div className="ticker-group" key={k}>
              <span>DESCRIBE IT</span>
              <b>✦</b>
              <span>GUESS IT</span>
              <b>✦</b>
              <span>PASS IT</span>
              <b>✦</b>
              <span>DON’T GET CAUGHT</span>
              <b>✦</b>
              <span>NO RHYMES</span>
              <b>✦</b>
              <span>NO FIRST LETTERS</span>
              <b>✦</b>
              <span>FIX MIS-TAPS</span>
              <b>✦</b>
            </div>
          ))}
        </div>
      </div>

      {/* Modes */}
      <section className="section modes-section" id="modes">
        <div className="section-heading">
          <span className="section-kicker">Pick your chaos</span>
          <h2>
            Five ways to <span className="marker marker-lime">lose your voice</span>
          </h2>
          <p>Choose a named roster or skip the names entirely. Every mode runs offline, straight from your home screen.</p>
        </div>

        <div className="mode-grid">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            return (
              <Link key={mode.id} to={mode.path} className={`mode-card ${mode.className}`}>
                <div className="mode-card-top">
                  <span className="mode-badge">{mode.badge}</span>
                  <span className="mode-icon">
                    <Icon size={24} strokeWidth={2.4} />
                  </span>
                </div>
                <h3>{mode.name}</h3>
                <p>{mode.desc}</p>
                <div className="mode-card-foot">
                  <span className="mode-meta">{mode.meta}</span>
                  <span className="mode-go">
                    Play <ArrowUpRight size={18} strokeWidth={2.8} />
                  </span>
                </div>
                <span className="mode-watermark" aria-hidden="true">
                  <Icon size={140} strokeWidth={1.4} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Daily */}
      <section className="section daily-section">
        <DailyCard />
      </section>

      {/* Packs */}
      <section className="section packs-section">
        <div className="section-heading split-heading">
          <div>
            <span className="section-kicker">The word vault</span>
            <h2>
              {BUILTIN_PACKS.length} packs. <span className="marker marker-coral">Zero small talk.</span>
            </h2>
            <p>
              From Toothbrush to Tardigrade, Bratz to beef wellington — mix any packs you like and filter by difficulty.
              Words you’ve already seen get dealt last.
            </p>
          </div>
          <Link to="/categories" className="btn btn-outline">
            Browse all packs <ArrowRight size={17} />
          </Link>
        </div>
        <div className="pack-cloud">
          {featuredPacks.map((p) => (
            <Link
              key={p.id}
              to={`/categories?pack=${p.id}`}
              className="cloud-chip"
              style={{ '--pack-tone': COLOR_HEX[p.tone] } as React.CSSProperties}
            >
              <span className="cloud-emoji">{p.emoji}</span>
              <span>
                <b>{p.name}</b>
                <small>{p.items.length} words</small>
              </span>
            </Link>
          ))}
          <Link to="/categories" className="cloud-chip cloud-more">
            <span className="cloud-emoji">＋</span>
            <span>
              <b>{BUILTIN_PACKS.length - featuredPacks.length} more packs</b>
              <small>plus your own custom decks</small>
            </span>
          </Link>
        </div>
        <div className="custom-pack-banner">
          <div>
            <span className="eyebrow eyebrow-ink">
              <Sparkles size={14} /> Make it personal
            </span>
            <h3>Inside jokes deserve their own deck.</h3>
            <p>Type in names, running gags, or your group’s weirdest stories. Custom packs save on your device and mix with any built-in pack.</p>
          </div>
          <Link to="/categories?custom=1" className="btn btn-ink">
            Build a custom pack <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="section steps-section">
        <div className="section-heading">
          <span className="section-kicker">60-second rules</span>
          <h2>
            Easy to learn. <span className="marker marker-yellow">Brutal at the buzzer.</span>
          </h2>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-index">01</span>
            <span className="step-emoji">🎯</span>
            <h3>Pick a pack &amp; timer</h3>
            <p>Mix categories, choose a difficulty, and set a fixed clock or a secret random range. Make a turn 15 seconds or 4 minutes.</p>
          </article>
          <article className="step-card">
            <span className="step-index">02</span>
            <span className="step-emoji">🗣️</span>
            <h3>Clue it. Don’t say it.</h3>
            <p>No rhymes, no first letters, no pieces of the word. In Classic, tap <b>Got it</b> only when they truly say it — then hand the phone over before revealing the next word.</p>
          </article>
          <article className="step-card">
            <span className="step-index">03</span>
            <span className="step-emoji">🧾</span>
            <h3>Check the tape after</h3>
            <p>Every turn ends with a review. If “Got it” was really a skip (or the other way round), tap the card to flip it. Scores update instantly.</p>
          </article>
        </div>
        <div className="trust-row">
          <div className="trust-pill">
            <Clock size={18} /> <span><b>A timer that can’t drift</b>Wall-clock countdowns keep running in background tabs.</span>
          </div>
          <div className="trust-pill">
            <Users size={18} /> <span><b>No names required</b>Leave every name blank and play as Player 1, Player 2…</span>
          </div>
          <div className="trust-pill">
            <Check size={18} /> <span><b>Two buttons, zero accidents</b>Got it and Skip are separate, color-coded, and guarded against double-taps.</span>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="final-cta">
        <div className="final-cta-inner">
          <div>
            <span className="section-kicker kicker-light">Ready when you are</span>
            <h2>
              Your next road trip, dinner party, or 11 p.m. group chat needs this.
            </h2>
            <p>
              {stats.games > 0
                ? `You’ve judged ${stats.wordsCorrect} correct words so far${stats.bestSprint > 0 ? ` — your solo sprint best is ${stats.bestSprint}` : ''}.`
                : 'Start with a 60-second solo sprint to warm up, then grab a friend and try Classic.'}
            </p>
            <div className="hero-cta">
              <Link to={`/daily`} className="btn btn-lg btn-lime">
                <Sparkles size={18} /> Play Daily Zinger #{dailyNumber(today)}
              </Link>
              <Link to="/how-to-play" className="btn btn-lg btn-ghost-light">
                Read the rules
              </Link>
            </div>
          </div>
          <div className="final-cta-badge" aria-hidden="true">
            <div className="cta-badge-inner">
              <span>Today’s best</span>
              <strong>{dailyRec?.best ?? '?'}</strong>
              <small>{dailyRec ? `${dailyRec.plays} ${dailyRec.plays === 1 ? 'run' : 'runs'}` : 'No run yet'}</small>
            </div>
          </div>
        </div>
      </section>

      {!install.isStandalone ? (
        <section className="section install-strip">
          <div className="install-strip-inner">
            <div className="install-strip-icon">
              <Download size={24} />
            </div>
            <div>
              <h3>Take Zinger offline</h3>
              <p>
                Install it as a PWA from Chrome or Edge, pin it to your dock or home screen, and play without a signal.
                Local modes, word packs, and your stats all work offline.
              </p>
            </div>
            {install.canInstall ? (
              <button
                type="button"
                className="btn btn-ink"
                onClick={() => {
                  void install.promptInstall();
                }}
              >
                Install app <Download size={16} />
              </button>
            ) : (
              <Link to="/how-to-play#install" className="btn btn-outline">
                How to install <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </section>
      ) : null}
    </main>
  );
}
