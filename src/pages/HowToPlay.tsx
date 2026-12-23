import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Download,
  Globe2,
  Hourglass,
  Keyboard,
  Lightbulb,
  Shield,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

const SECTION_LINKS = [
  { href: '#basics', label: 'The basics' },
  { href: '#modes', label: 'Every mode' },
  { href: '#online', label: 'Online rooms' },
  { href: '#install', label: 'Install as an app' },
  { href: '#tips', label: 'Tips & house rules' },
  { href: '#sources', label: 'Research & sources' },
];

export function HowToPlay() {
  const install = useInstallPrompt();
  return (
    <main className="howto-page">
      <section className="howto-hero">
        <span className="eyebrow">
          <BookOpen size={15} /> Rulebook · 2-minute read
        </span>
        <h1>
          Everything you need to <span className="marker marker-yellow">not get caught</span> holding the phone.
        </h1>
        <p>
          Zinger is a fast-talk guessing game. One person sees a secret word and describes it; everyone else shouts
          guesses. The rules are tiny, the twists are plentiful, and the buzzer has no mercy.
        </p>
        <nav className="howto-toc" aria-label="On this page">
          {SECTION_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="toc-pill">
              {l.label}
            </a>
          ))}
        </nav>
      </section>

      <section id="basics" className="howto-section">
        <div className="howto-section-head">
          <span className="section-kicker">Start here</span>
          <h2>The 60-second rulebook</h2>
        </div>
        <div className="basics-grid">
          <article className="basics-card">
            <span className="basics-num">1</span>
            <h3>Clue it — without saying it</h3>
            <p>The clue-giver sees the word and describes it out loud. Everyone else guesses as many times as they want. You may act, point, sing, or hum unless a twist says otherwise.</p>
            <div className="rule-yesno">
              <span className="yes">
                <Check size={15} strokeWidth={3} /> Describe what it does
              </span>
              <span className="yes">
                <Check size={15} strokeWidth={3} /> Use opposites &amp; examples
              </span>
              <span className="yes">
                <Check size={15} strokeWidth={3} /> Act it out
              </span>
              <span className="no">
                <X size={15} strokeWidth={3} /> The word itself
              </span>
              <span className="no">
                <X size={15} strokeWidth={3} /> Rhymes or “sounds like”
              </span>
              <span className="no">
                <X size={15} strokeWidth={3} /> First letters or syllables
              </span>
              <span className="no">
                <X size={15} strokeWidth={3} /> Any piece of the word
              </span>
            </div>
          </article>

          <article className="basics-card">
            <span className="basics-num">2</span>
            <h3>Two buttons. No guessing which is which.</h3>
            <p>
              <b>Got it!</b> is the big green button — tap it only when someone actually says the word (or a totally
              fair equivalent). <b>Skip</b> is the separate coral button — it deals a new word, scores nothing, and
              never passes the phone. Both have a short guard so a double-tap can’t skip the next word by accident.
            </p>
            <div className="button-demo">
              <span className="demo-btn demo-correct">
                <Check size={20} strokeWidth={3.2} /> Got it!
              </span>
              <span className="demo-btn demo-skip">Skip</span>
            </div>
            <p className="basics-small">
              On a laptop or desktop you can press <kbd>G</kbd> for Got it and <kbd>S</kbd> for Skip.
            </p>
          </article>

          <article className="basics-card">
            <span className="basics-num">3</span>
            <h3>Check the tape after every turn</h3>
            <p>
              When the buzzer hits (or the bowl runs out), the turn ends with a review. Every word judged that turn is
              listed. Did a <b>Skip</b> turn out to be a correct guess? Tap the row to flip it to <b>Got it</b>. Did
              you celebrate too early on a near-miss? Flip it back. The score updates live, and only then do you lock
              it in.
            </p>
            <div className="review-demo">
              <div className="review-demo-row correct">
                <span>Pineapple</span>
                <b>✓ Got it · tap to flip</b>
              </div>
              <div className="review-demo-row skip">
                <span>Sourdough starter</span>
                <b>↷ Skipped · tap to flip</b>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="modes" className="howto-section">
        <div className="howto-section-head">
          <span className="section-kicker">Pick your game</span>
          <h2>Every mode explained</h2>
          <p>All five modes live in the same app. Every local mode works offline and saves your progress on the device.</p>
        </div>

        <div className="mode-rules-list">
          <article className="mode-rule-card">
            <div className="mode-rule-icon tone-lime">
              <Zap size={24} />
            </div>
            <div>
              <h3>Sprint — “How many can you get?”</h3>
              <p className="mode-rule-tag">Solo or pass &amp; play · 1–8 players · Fixed or random timer</p>
              <p>
                One clue-giver works through as many words as possible before the buzzer. In <b>Solo</b>, chase your
                personal best. In <b>Pass &amp; play</b>, players take turns as clue-giver in a set number of rounds and
                the highest total wins. After every turn, review and flip any mis-taps.
              </p>
              <p className="mode-rule-tip">
                <b>Best for:</b> two friends on a couch, testing a new custom deck, or a personal warm-up.
              </p>
            </div>
          </article>

          <article className="mode-rule-card">
            <div className="mode-rule-icon tone-coral">
              <Clock size={24} />
            </div>
            <div>
              <h3>Classic Hot Potato — the party staple</h3>
              <p className="mode-rule-tag">2 teams · Hidden random buzzer · First to 5, 7, 10, or custom</p>
              <ol className="mode-steps">
                <li>Two teams sit alternating around the room. The starting team holds the phone and clues a word for their own team.</li>
                <li>When their team says the word, tap <b>Got it — Pass!</b> The word hides. Hand the phone to the other team.</li>
                <li>The receiving team taps <b>Reveal word</b> to start clueing. Until they do, the pass isn’t complete.</li>
                <li>If the hidden buzzer sounds while a team is clueing (or still passing), that team is caught. The other team gets <b>+1</b>.</li>
                <li>Then the scoring team gets one guess at the last word for a <b>+1 steal bonus</b>. No steal if the buzz landed mid-pass, because the next word was never revealed.</li>
                <li>First team to the target score wins.</li>
              </ol>
              <p className="mode-rule-tip">
                <b>Why hidden?</b> A visible countdown lets people pace themselves. A hidden timer that ticks faster in
                stages creates the hot-potato panic the original game is famous for. You can still pick a fixed or
                visible timer if you prefer.
              </p>
            </div>
          </article>

          <article className="mode-rule-card">
            <div className="mode-rule-icon tone-violet">
              <Trophy size={24} />
            </div>
            <div>
              <h3>3-Round Marathon — Time’s Up style</h3>
              <p className="mode-rule-tag">2 teams · Same words all three rounds · 1 turn per team per round</p>
              <ol className="mode-steps">
                <li><b>Round 1 — Talk it out:</b> describe words normally. Every word guessed correctly goes into the shared bowl.</li>
                <li><b>Round 2 — One word only:</b> the same bowl returns, but the clue-giver gets one single word per card.</li>
                <li><b>Round 3 — No words at all:</b> same bowl again. Mime, point, hum, and sound-effect it out.</li>
                <li>Teams alternate who leads each round. The highest combined score after Round 3 wins.</li>
              </ol>
              <p className="mode-rule-tip">
                <b>Why it works:</b> by Round 3, “the thing Dave said” becomes a legitimate clue. Blink and the word is
                gone.
              </p>
            </div>
          </article>

          <article className="mode-rule-card">
            <div className="mode-rule-icon tone-sky">
              <Hourglass size={24} />
            </div>
            <div>
              <h3>Referee — you control everything</h3>
              <p className="mode-rule-tag">Any group · Countdown or stopwatch · Fully manual</p>
              <p>
                No turns, no automatic passes. You get a big timer, a deck, and complete authority. Choose a fixed
                countdown or random range, or switch to a stopwatch that counts up. Start, pause, resume, add 10
                seconds, draw a new word without judging, or end the round early. Tap <b>Got it</b> or <b>Skip</b> as
                you see fit; the turn tally updates live and every row can be flipped. Hit <b>Save tally</b> to log the
                round in your stats.
              </p>
              <p className="mode-rule-tip">
                <b>Best for:</b> two friends with one phone, a quizmaster running a living-room tournament, or playing
                with your own house rules.
              </p>
            </div>
          </article>

          <article className="mode-rule-card">
            <div className="mode-rule-icon tone-yellow">
              <Globe2 size={24} />
            </div>
            <div>
              <h3>Online Rooms — play across the internet</h3>
              <p className="mode-rule-tag">2–8 players · Each on their own phone · Voice call required</p>
              <p>
                One player hosts and shares a 4-letter room code. Everyone joins, then the host starts the game. Turn
                order is shuffled automatically. On each turn, everyone sees the same word and synced timer; only the
                clue-giver taps <b>Got it</b> or <b>Skip</b>. After the buzzer, the clue-giver flips any mis-taps and
                locks in. Highest score wins, and the host can fire off a rematch with a fresh deck.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section id="online" className="howto-section">
        <div className="howto-section-head">
          <span className="section-kicker">Across the internet</span>
          <h2>Online rooms: the fine print</h2>
        </div>
        <div className="howto-two-col">
          <div className="howto-info-card">
            <h3>
              <Globe2 size={19} /> Before you start
            </h3>
            <ul>
              <li>Start a voice or video call first — clues happen out loud, the app handles words, turns, and score.</li>
              <li>The host picks word packs, difficulty, clue style, timer, rounds per player, and whether skips are allowed.</li>
              <li>At least 2 and at most 8 players. Blank or duplicate names get cleaned up automatically.</li>
              <li>The host should keep the tab open and awake during play. If the host leaves, the room closes.</li>
            </ul>
          </div>
          <div className="howto-info-card">
            <h3>
              <Shield size={19} /> Connection &amp; fairness
            </h3>
            <ul>
              <li>Rooms are peer-to-peer WebRTC connections brokered by PeerJS. No account and no game server store your play.</li>
              <li>The host’s clock is the source of truth. Every state update carries a timestamp, so countdowns line up across screens.</li>
              <li>If a player drops mid-turn, whatever they’d already judged is banked and the room moves on. Offline players’ future turns are skipped.</li>
              <li>Strict office, school, or hotel Wi-Fi can block peer-to-peer connections. Switch to mobile data or Wi-Fi, or use a local mode on one phone.</li>
              <li>If the room is mid-game, new players can’t join until the host returns everyone to the lobby after the game.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="install" className="howto-section">
        <div className="howto-install-card">
          <div className="howto-install-copy">
            <span className="section-kicker kicker-light">
              <Download size={14} /> Progressive Web App
            </span>
            <h2>Install Zinger like a real app</h2>
            <p>
              Zinger is a PWA: once it’s hosted (for example on Vercel) and opened over HTTPS, Chrome can install it in
              one tap. It opens full screen, shows up in your dock or home screen, and every local mode keeps working
              with no connection.
            </p>
            <div className="howto-install-steps">
              <div>
                <span className="step-num">1</span>
                <p>
                  <b>Chrome / Edge on computer:</b> click the install icon in the address bar, or open the menu (⋮) and
                  choose <b>Install Zinger</b> / <b>Apps → Install this site as an app</b>.
                </p>
              </div>
              <div>
                <span className="step-num">2</span>
                <p>
                  <b>Android:</b> tap the menu (⋮) and choose <b>Add to Home screen</b> or <b>Install app</b>.
                </p>
              </div>
              <div>
                <span className="step-num">3</span>
                <p>
                  <b>iPhone / iPad (Safari):</b> tap <b>Share</b> → <b>Add to Home Screen</b>.
                </p>
              </div>
              <div>
                <span className="step-num">4</span>
                <p>
                  <b>Offline:</b> after the first full load, the app shell, fonts, word packs, and saved data are
                  available without a signal. Online rooms still need internet.
                </p>
              </div>
            </div>
            {!install.isStandalone && install.canInstall ? (
              <button
                type="button"
                className="btn btn-lime btn-lg"
                onClick={() => {
                  void install.promptInstall();
                }}
              >
                <Download size={18} /> Install Zinger now
              </button>
            ) : (
              <span className="installed-note">
                {install.isStandalone ? '✓ You’re running the installed app right now.' : 'Use your browser’s install option to add Zinger to your device.'}
              </span>
            )}
          </div>
          <div className="howto-install-graphic" aria-hidden="true">
            <div className="install-graphic-card">
              <span className="install-graphic-icon">⚡</span>
              <strong>zinger.</strong>
              <small>Fast-talk party game</small>
              <span className="install-graphic-btn">
                <Download size={15} /> Install app
              </span>
              <span className="install-graphic-badges">Offline ✓ · Free ✓ · 34 packs ✓</span>
            </div>
          </div>
        </div>
      </section>

      <section id="tips" className="howto-section">
        <div className="howto-section-head">
          <span className="section-kicker">Play better</span>
          <h2>Clue-giving tips &amp; house rules</h2>
        </div>
        <div className="tips-grid">
          <div className="tip-card">
            <span className="tip-emoji">🎬</span>
            <h3>Start with the category</h3>
            <p>“Movie. Sharks. Beach town.” Three words and they’re already thinking of Jaws. Context beats definitions.</p>
          </div>
          <div className="tip-card">
            <span className="tip-emoji">🏃</span>
            <h3>Pass before you celebrate</h3>
            <p>In Classic, every second after a correct guess is a second closer to the buzz. Tap Got it, hand it over, then high-five.</p>
          </div>
          <div className="tip-card">
            <span className="tip-emoji">🤫</span>
            <h3>Listen even when it’s not your turn</h3>
            <p>In Classic, the opposing team can steal after the buzz. The clues you overhear are your sneaky advantage.</p>
          </div>
          <div className="tip-card">
            <span className="tip-emoji">🧠</span>
            <h3>Reuse callbacks in the Marathon</h3>
            <p>If “Batman” was “the guy with the ears” in Round 1, point at your ears in Round 3. Same bowl, same private language.</p>
          </div>
          <div className="tip-card">
            <span className="tip-emoji">🎭</span>
            <h3>Try a clue twist</h3>
            <p>One-Word Wonder, Charades, Accent Challenge, or Sound Effects only. Twist modes are in Sprint, Classic, Referee, and Online.</p>
          </div>
          <div className="tip-card">
            <span className="tip-emoji">⚖️</span>
            <h3>House rules worth trying</h3>
            <p>No gestures (words only). No skips. Speed timer (15–20s). Play to 11. Teams can’t pass back to the same clue-giver twice. Odd players? One person referees or rotates in as a “spoiler”.</p>
          </div>
        </div>

        <div className="shortcut-card">
          <h3>
            <Keyboard size={19} /> Keyboard shortcuts
          </h3>
          <div className="shortcut-grid">
            <div><kbd>G</kbd><span>Got it! (during clue-giving)</span></div>
            <div><kbd>S</kbd><span>Skip (when skips are allowed)</span></div>
            <div><kbd>Esc</kbd><span>Close a dialog</span></div>
            <div><kbd>Tab</kbd><span>Move between buttons</span></div>
          </div>
        </div>
      </section>

      <section id="sources" className="howto-section">
        <div className="howto-section-head">
          <span className="section-kicker">
            <Lightbulb size={14} /> How this game was designed
          </span>
          <h2>Research notes &amp; sources</h2>
          <p>
            Zinger is an original, independent party game — not affiliated with Hasbro’s Catch Phrase. Its modes are a
            love letter to classic guessing games, refined with modern pass-and-play UX research.
          </p>
        </div>
        <div className="sources-card">
          <ul>
            <li>
              <b>Catch Phrase rules &amp; culture</b> —{' '}
              <a href="https://en.wikipedia.org/wiki/Catch_Phrase_(game)" target="_blank" rel="noreferrer">
                Wikipedia: Catch Phrase
              </a>
              ,{' '}
              <a href="https://catchphrasegame.org/how-to-play/" target="_blank" rel="noreferrer">
                CatchPhraseGame.org: How to play
              </a>{' '}
              and{' '}
              <a href="https://instructions.hasbro.com/en-us/instruction/ultimate-catch-phrase-game-for-ages-12-and-up" target="_blank" rel="noreferrer">
                Hasbro Ultimate Catch Phrase
              </a>
              . Informed our hidden timer, no-rhyme/no-first-letter/no-word-parts clue rules, alternating teams, the
              mid-pass “passer still holds it” ruling, steal bonus, first-to-7 target, and elimination/odd-player
              variants.
            </li>
            <li>
              <b>Three-round word-game format</b> —{' '}
              <a href="https://rnrgames.com/times-up" target="_blank" rel="noreferrer">
                R&amp;R Games: Time’s Up!
              </a>{' '}
              and{' '}
              <a href="https://en.wikipedia.org/wiki/Time%27s_Up!_(game)" target="_blank" rel="noreferrer">
                Wikipedia
              </a>
              . Informed our Marathon mode: the same pool of words across three rounds, with clues shrinking from
              anything → one word → no words at all.
            </li>
            <li>
              <b>Pass-and-play &amp; party-game UX</b> —{' '}
              <a href="https://www.krdesign.it/2026/work/word-panic/" target="_blank" rel="noreferrer">
                Word Panic case study
              </a>
              ,{' '}
              <a href="https://dev.to/ruslanower/unplugging-the-living-room-engineering-a-pass-and-play-offline-word-game-4jnn" target="_blank" rel="noreferrer">
                “Unplugging the Living Room”
              </a>
              ,{' '}
              <a href="https://vanzalabs.tech/blog/architecting-zero-friction-pass-and-play-party-game-ux/" target="_blank" rel="noreferrer">
                VanzaLabs: Zero-Friction Pass-and-Play UX
              </a>{' '}
              and{' '}
              <a href="https://dev.to/dhaval109/designing-games-for-one-shared-phone-7-ux-patterns-from-30-pass-and-play-games-34hp" target="_blank" rel="noreferrer">
                “7 UX Patterns From 30+ Pass-and-Play Games”
              </a>
              . Informed wall-clock timers, hidden-info pass screens, tap locks, separate color-coded verdict buttons,
              editable reviews, local auto-save, and generous touch targets.
            </li>
            <li>
              <b>Competitive landscape</b> — App Store listings for{' '}
              <a href="https://apps.apple.com/us/app/hot-phrase-catch-the-word/id1569036439" target="_blank" rel="noreferrer">
                Hot Phrase
              </a>{' '}
              and{' '}
              <a href="https://apps.apple.com/us/app/phrase-party-catch-the-word/id306629966" target="_blank" rel="noreferrer">
                Phrase Party!
              </a>
              , plus{' '}
              <a href="https://www.cardyard.ai/catch-phrase-online" target="_blank" rel="noreferrer">
                CardYard’s Pass the Phrase
              </a>
              . Confirmed the features party groups expect: lots of categories, custom decks, varied timers, several
              modes, solo practice, online rooms, and a hidden-buzzer option.
            </li>
          </ul>
        </div>
      </section>

      <section className="howto-cta">
        <h2>Rules absorbed. Voice warmed up.</h2>
        <p>Pick a mode and get the first game going.</p>
        <div className="howto-cta-buttons">
          <Link to="/play/sprint" className="btn btn-lime btn-lg">
            <Zap size={18} /> Start a Sprint
          </Link>
          <Link to="/play/classic" className="btn btn-outline-light btn-lg">
            <Users size={18} /> Set up Classic
          </Link>
          <Link to="/online" className="btn btn-outline-light btn-lg">
            <Globe2 size={18} /> Open an online room <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
