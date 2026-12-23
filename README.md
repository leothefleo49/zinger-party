# ⚡ Zinger — fast-talk party game

**Describe it. Guess it. Pass it before the buzzer.**

Zinger is a modern catch-phrase party game that runs in the browser and installs as a PWA. It has five ways to play, 34 word packs with **2,335 built-in words**, custom decks, a timer you can make fixed or secretly random, editable turn reviews for fixing mis-taps, a daily challenge, and real online rooms for playing with friends on their own phones.

No accounts. No sign-up. No backend to configure. Everything except online rooms works fully offline.

[![CI](https://github.com/leothefleo49/zinger-party/actions/workflows/ci.yml/badge.svg)](https://github.com/leothefleo49/zinger-party/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/leothefleo49/zinger-party)

![Zinger home page](docs/screenshots/home.webp)

## Screenshots

| Sprint | Classic Hot Potato — pass screen |
| --- | --- |
| ![Sprint gameplay](docs/screenshots/sprint.webp) | ![Classic handoff screen](docs/screenshots/classic-pass.webp) |
| **Referee table** | **Daily Zinger** |
| ![Referee mode](docs/screenshots/referee.webp) | ![Daily Zinger](docs/screenshots/daily.webp) |

![Online room lobby](docs/screenshots/online-lobby.webp)

## Modes

| Mode | Players | What it is |
| --- | --- | --- |
| **Sprint** | 1+ (solo or 2–8 pass & play) | One clue-giver, one timer, as many words as you can get. Solo chases a personal best; Party Sprint rotates clue-givers through 1–4 rounds and shows a leaderboard. Every turn ends with a tappable review where you can flip any Got it / Skipped verdict before locking in. |
| **Classic Hot Potato** | 2 teams (2+ people) | The party staple. Hidden random buzzer, accelerating ticks, separate Got it / Skip buttons, word hidden behind a handoff screen, mid-pass buzz rule, steal bonus, first to 5 / 7 / 10 / custom (3–30). |
| **3-Round Marathon** | 2 teams | Time's Up–style. The same bowl of words comes back three times: **talk it out → one word only → no words at all (charades)**. Round 1 correct words become the shared bowl for Rounds 2 & 3. |
| **Referee** | Any group, one phone | You control everything: countdown **or** stopwatch, start / pause / resume, +10 seconds, manual new word, editable live tally, optional save to stats. No automatic turns or scorekeeping — just a timer, a deck, and a judge panel. |
| **Online Rooms** | 2–8, each on their own phone | Host creates a room, friends join with a 4-letter code or invite link. Turn order is shuffled, the word and timer stay in sync, only the clue-giver marks and edits, and the host can rematch with a fresh deck. |
| **Daily Zinger** | Solo | A new seeded 60-second sprint every local day using all 33 all-ages packs. Same words for everyone; best score, attempts, and daily streak are tracked on your device. |

### Customization highlights

- **Timer:** fixed 5–600 seconds (presets + custom input) or a random whole-second range with min/max controls. Hide the countdown (hot-potato style, tick speeds accelerate in four stages) or show it.
- **Player names optional:** leave every name blank and Zinger falls back to `Player 1`, `Player 2`, `Team 1`, `Team 2`, etc.
- **Clue styles:** Free-for-all, One-Word Wonder, Charades, Accent Challenge, Sound Effects.
- **House rules:** allow/skip skips, steal bonus on/off, custom target score, rounds per player, difficulty (Easy / Medium / Hard / Mixed), bowl size.
- **Word packs:** mix any number of categories, search by pack or word, filter by difficulty, hide the 18+ pack. Custom decks are always played in full.
- **Mis-tap recovery:** Got it and Skip are separate, color-coded buttons with a ~240 ms guard against double taps. Sprint, Daily, Marathon, Online, and Referee all let you flip any verdict afterwards; scores update live.
- **Never lose a game:** local modes auto-save after every action. Leave mid-game and a **Resume** bar appears on the home page. Countdowns use absolute end times, so refreshing resumes the real clock.
- **Feels like a game:** synthesized Web Audio ticks, ding/skip/buzz/steal/win sounds (mute toggle in every header), subtle haptics on mobile, confetti, 3-2-1-GO pre-roll, reduced-motion support, and large high-contrast touch targets.

## Word vault

**34 built-in packs · 2,335 words and phrases** — each pack mixes Easy, Medium, and Hard entries.

Around the house & everyday: Everyday Objects, Food & Drink, Snacks & Sweets, Animal Kingdom, Action Words, Odd Jobs, Around the House, Fit Check, Body & Health, On the Move, School Days.

Entertainment & culture: Movie Night, Must-See TV, Music & Anthems, Video Games, Game Day, Book Club, Cartoon Club, Heroes & Villains, Internet Brain, Brands We Know, Toy Box.

World, nature & occasions: World Tour, Wild Nature, Space & Sci-Fi, Myths & Legends, Holidays & Parties, Tinsel Town, Spooky Season, Summer Vibes, Kids' Corner, Say What? (idioms), Night Out, and the 18+ **After Hours** pack (hidden behind a toggle and never included in the Daily).

**Custom decks:** build up to 24 local decks with 3–120 words each, pick an emoji/accent color, edit or delete them, and mix them into any mode. They save in `localStorage` and appear in every pack picker.

## PWA & offline

- Installable from Chrome/Edge (desktop & Android) and addable to the home screen on iOS Safari.
- Web app manifest with 192/512/maskable icons, wide/narrow screenshots, and app shortcuts for Sprint, Classic, and Online.
- Workbox service worker precaches the app shell, route chunks, fonts, icons, and manifest — **local modes, custom decks, word packs, and stats work offline** after the first load.
- Online Rooms need internet (they use WebRTC).
- The full offline check is part of our release verification.

## Online rooms — how it works

- **Peer-to-peer, host-authoritative.** The host's device is the game server. Guests connect directly through encrypted WebRTC data channels; [PeerJS](https://peerjs.com/)'s public broker is only used for signaling. No account, no database, no environment variables.
- Every host state update carries `hostNow`; guests align their countdowns to the host's clock while the host is the only device that finalizes a turn on time-up.
- Everyone on the call sees the same word and synced timer. Only the active clue-giver gets Got it / Skip and the editable review. Other players see a read-only tape and a waiting state.
- If a guest disconnects, their current judged results are banked and play moves on; offline players' future turns are skipped. The host can also skip a stalled handoff, end a turn early, or lock a review for an inactive guest.
- If the host closes the room, guests are notified that the connection was lost and can retry from the landing page.
- **Limits:** the host must keep the tab open; there is no host migration or account sync. Some strict office/school networks block peer-to-peer WebRTC — switch networks or play a local mode.
- **Voice chat is external:** hop on any call (Discord, FaceTime, WhatsApp, Zoom…) and use Zinger for words, turns, timer, and score.

## Tech stack

- **React 19 + TypeScript + Vite 8**
- **React Router 7** (lazy-loaded routes / code-splitting)
- **vite-plugin-pwa** (Workbox service worker + manifest)
- **PeerJS 1.5** (WebRTC online rooms)
- **lucide-react** icons, **canvas-confetti**
- Self-hosted **Bricolage Grotesque** + **DM Sans** variable fonts via `@fontsource-variable`
- Custom CSS design system (no UI framework), Vitest unit tests, Playwright end-to-end tests

## Run locally

Requires **Node 22+**.

```bash
npm install
npm run dev          # http://localhost:5173
# or a production preview:
npm run build
npm run preview      # http://localhost:4173
```

> The service worker is only active in production builds/preview (not `npm run dev`).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc -b`), bundle for production, generate the PWA service worker |
| `npm run preview` | Serve the production build (PWA works here) |
| `npm test` | Vitest unit tests (word integrity, timer logic, game engines, online helpers) |
| `npm run test:e2e` | Playwright local-mode E2E suite using a mocked clock (fast, no network) |
| `npm run test:e2e:online` | Two-browser real WebRTC online-room E2E test (needs internet + PeerJS broker) |
| `npm run lint` | oxlint |
| `npm run icons` | Regenerate PWA/app icons from the SVG mark |
| `npm run screenshots` | Recapture manifest screenshots (requires dev server on port 5173) |

### Test coverage

- **34 Vitest tests:** content integrity (≥30 packs, ≥1,800 words, three levels per pack, no placeholders), deck building (seeded, unseen-first, custom decks, dedupe, tiny-deck recycling), timer rolling/formatting/accelerating ticks, Sprint solo + party rotation, Classic got-it/pass/buzz-steal/mid-pass/target, Marathon bowl-building + three rounds + clearing the bowl + ties, online settings/name sanitization, daily streaks, custom packs.
- **13 Playwright E2E tests:** site shell, word vault search/18+ toggle, solo Sprint with double-tap guard + review flip + stats, party Sprint without names, resume-after-leave, Daily Zinger, full Classic game, full 3-round Marathon, Referee countdown + stopwatch, custom deck create/edit/play/delete, mobile layouts/overflow.
- **1 Playwright online test:** two real browser contexts host/join, invite link, synced word/timer, read-only passive review, live flip sync, lock-in, tie, rematch, reaction, close-room notification.

## Deploy to Vercel

Zinger is a static Vite SPA, so it deploys to Vercel's free Hobby tier with zero configuration and no environment variables.

### Option A — one click

Click the **Deploy with Vercel** button at the top of this README, or open:

```
https://vercel.com/new/clone?repository-url=https://github.com/leothefleo49/zinger-party
```

Sign in with GitHub, pick a project name, and click **Deploy**. Every push to `main` will redeploy automatically.

### Option B — Vercel dashboard

1. Go to [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → select `leothefleo49/zinger-party`.
2. Vercel detects **Vite** automatically; confirm:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
3. Click **Deploy**.

The included [`vercel.json`](vercel.json) adds:
- SPA fallback rewrite (`/(.*)` → `/index.html`) so deep links like `/play/classic` and `/online?room=ABCD` survive refreshes.
- No-cache headers for `sw.js` and `manifest.webmanifest` so PWA updates roll out immediately.
- One-year immutable caching for hashed `/assets/*`.
- Basic security headers (`nosniff`, referrer policy, no camera/mic/geolocation).

### Option C — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

### After deploying

1. Open your `https://<project>.vercel.app` URL in **Chrome** or **Edge**.
2. Click the **Install** icon in the address bar (or menu → **Install Zinger** / **Apps → Install this site as an app**).
3. Launch it from your dock/start menu/home screen. Airplane-mode a local mode to see it work offline.
4. On iPhone/iPad Safari: **Share → Add to Home Screen**.

HTTPS comes free on Vercel, which is required for service workers, installation, and WebRTC.

> **Custom domain?** Everything uses origin-relative URLs and the browser's own location for invite links, so it works on any domain with no rebuild.

## Project structure

```
zinger-party/
├─ public/
│  ├─ icons/                  PWA + favicon icons
│  ├─ screenshots/            Manifest screenshots (wide + narrow)
│  ├─ favicon.svg, robots.txt
├─ src/
│  ├─ components/             Header, Footer, GameChrome, TimerPicker, CategoryPicker, ReviewList, modals, confetti…
│  ├─ data/
│  │  ├─ packHelper.ts        "Word|level" parser + pack factory
│  │  ├─ packs-core.ts        11 everyday packs
│  │  ├─ packs-culture.ts     11 entertainment/culture packs
│  │  ├─ packs-world.ts       12 world/seasonal/specialty packs
│  │  └─ packs.ts             combined pack exports + defaults
│  ├─ hooks/
│  │  ├─ useGameClock.ts      wall-clock countdown + accelerating ticks
│  │  ├─ useCountdown.tsx     3-2-1-GO pre-roll overlay
│  │  ├─ useWakeLock.ts       screen wake lock during play
│  │  ├─ useInstallPrompt.ts  PWA install prompt handling
│  │  └─ useOnlineRoom.ts     full host/guest PeerJS room + state machine
│  ├─ lib/
│  │  ├─ engine.ts            pure Sprint / Classic / Marathon state transitions
│  │  ├─ words.ts             pools, decks, timer helpers, formatting, clues
│  │  ├─ rng.ts               seeded PRNG, shuffle, room codes
│  │  ├─ sessions.ts          session creation + saved-envelope helpers
│  │  ├─ storage.ts           localStorage, custom packs, stats, streaks
│  │  ├─ online.ts            online types + sanitizers
│  │  ├─ sound.ts             Web Audio synth effects + haptics
│  │  └─ clipboard.ts         copy / share helpers
│  ├─ pages/
│  │  ├─ Home.tsx, DailyPage.tsx, CategoriesPage.tsx, HowToPlay.tsx, StatsPage.tsx
│  │  ├─ SetupSprint/Classic/Marathon/Referee.tsx + SetupLayout.tsx
│  │  ├─ OnlinePage.tsx       landing + lobby + synced room play
│  │  └─ game/                SprintGame, ClassicGame, MarathonGame, RefereeGame
│  ├─ store/AppContext.tsx    settings, custom packs, history, daily, seen words, toasts
│  └─ styles/                 global.css, pages.css, game.css
├─ tests/                     Vitest unit tests
├─ e2e/                       Playwright local + online tests
├─ docs/RESEARCH.md           research notes, design decisions, sources
├─ vercel.json                SPA fallback + caching + security headers
└─ vite.config.ts             React + vite-plugin-pwa config
```

## Design research

We researched Hasbro's Catch Phrase rules, Time's Up/Fishbowl, modern catch-phrase apps (Phrase Party!, Hot Phrase, Catch Phrase Online, CardYard's Pass the Phrase), and pass-and-play UX case studies before building. The findings directly shaped:

- the hidden, accelerating buzzer and default 45–75 s Classic range,
- the "passer is still caught mid-pass, no steal" ruling,
- the hide-then-pass handoff screen requiring the receiver to reveal,
- separate Got it / Skip buttons with double-tap guards,
- editable review tapes so human mis-taps don't become scores,
- wall-clock timers + local auto-save + resume,
- the three-round shrinking-clue-allowance Marathon,
- and the host-authoritative, host-clock-synced online room design.

Read the full write-up with sources in [`docs/RESEARCH.md`](docs/RESEARCH.md), or the in-app version at `/how-to-play#sources`.

## Credits & disclaimer

Built with React, Vite, PeerJS, Workbox, lucide, canvas-confetti, and the open-source Bricolage Grotesque + DM Sans fonts.

Zinger is an original, independent party game. It is **not affiliated with, sponsored by, or endorsed by Hasbro** (Catch Phrase), R&R Games (Time's Up!), or any other game or app mentioned in the research notes. All third-party names and trademarks belong to their respective owners.

[MIT licensed](LICENSE) — have fun, remix it, and please don't get caught holding the phone.
