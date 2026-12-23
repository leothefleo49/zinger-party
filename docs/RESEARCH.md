# Zinger research notes

Zinger is an original, independent party game. It is **not affiliated with, sponsored by, or endorsed by Hasbro** (Catch Phrase), R&R Games (Time's Up!), or any app mentioned below. This document records what we learned from existing games and UX writing, and how each finding shaped Zinger.

---

## 1. What makes Catch Phrase work

**Sources**

- [Catch Phrase (game) — Wikipedia](https://en.wikipedia.org/wiki/Catch_Phrase_(game))
- [Catch Phrase Game Rules (2026 Guide) — CatchPhraseGame.org](https://catchphrasegame.org/how-to-play/)
- [Catch Phrase Rules — Play Party Game](https://playpartygame.com/guessing-and-mystery-games/catch-phrase-rules/)
- [Ultimate Catch Phrase official rules — Hasbro](https://instructions.hasbro.com/en-us/instruction/ultimate-catch-phrase-game-for-ages-12-and-up)
- [Catch Phrase Rules for 2 Players — paired.games](https://paired.games/games/catch-phrase)
- [How to Play Catch Phrase — wikiHow](https://www.wikihow.com/Play-Catch-Phrase)
- [The Hot Potato — a describing game with a timer nobody can see](https://kmay89.com/catchphrase/)

**Findings**

| Mechanic | What the sources say | What Zinger does |
| --- | --- | --- |
| Clue rules | No word, rhyme, "sounds like", first letter, syllable count, or part of the word. Gestures, singing, and pointing are usually allowed. | Classic rules are shown on every clue screen. Optional twists: One-Word Wonder, Charades, Accent Challenge, Sound Effects. |
| Alternating teams | Players sit so teams alternate. The holder clues their own team; after a correct guess the unit goes to the other team. | **Classic Hot Potato** is built for exactly two sides. `Got it — Pass!` hides the word, shows a pass screen, and only the receiving team can reveal the next word. |
| Hidden timer | The electronic unit runs a secret random duration. Ticking accelerates in stages and then buzzes; nobody can pace themselves. | Classic defaults to a hidden random timer (45–75s). Ticks accelerate in four stages. Players can still choose fixed times (5–600s), visible countdowns, or random ranges. |
| Passing etiquette | A pass is not complete until the next player has control and advances. Many sources treat the passer as still holding the unit if the buzzer lands mid-pass. Receivers win ties. | If the buzzer lands on the handoff screen, the **passer is caught**, the other side gets +1, and there is **no steal** because the next word was never revealed. |
| Scoring | The team not holding the unit scores +1 at the buzz. They then get one shared guess at the current word for a +1 bonus. | Automatic +1, then a hidden-answer steal screen with `They got it! +1` / `No steal`. Target score is configurable (3–30, default 7). |
| Skips | Not in the original written rules. Groups usually allow unlimited skips (time is the punishment), one per turn, or none. A skip never passes the phone. | Separate **Skip** button, optional, unlimited; it draws a new word for the same holder and the clock never stops. It logs as skipped, never scores, and can be flipped in review modes. |
| Two-player play | The box says 4+, but two works: clue-giver and guesser are opponents; whoever holds the unit at the buzz loses the point. | Classic needs only two "sides" (people or teams) and the pass screen works across the table. |
| Groups / variants | Elimination for large groups; Speed Catch Phrase (15–30s); One-Word Wonder; Cooperative; Spoiler; Team Captain; No Pass-Back. | Referee mode and custom timer/score/skip controls support these house rules. Online rooms support 2–8 players on individual devices. |

**Key design conclusion:** the magic is not just "words + timer". It is the **unknown buzz** plus the **physical handoff** — and the rules must be crystal clear about who is holding the device when time runs out.

---

## 2. Time's Up! / Fishbowl and the three-round format

**Sources**

- [Time's Up! — R&R Games](https://rnrgames.com/times-up)
- [Time's Up! rules PDF — R&R Games](https://rnrgames.com/Content/RRGames/images/ProductRules/TU_rules.pdf)
- [Time's Up! — Wikipedia](https://en.wikipedia.org/wiki/Time%27s_Up!_(game))
- [Time's Up! — BoardGameGeek](https://boardgamegeek.com/boardgame/1353/times-up)
- [Time's Up! Party rules — Asmodee](https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/times-up-party/tup-party-rules-en-uk-1631177413p06DF.pdf)

**Findings**

- The same pool of names/cards is reused across three rounds with shrinking clue allowances: Round 1 — say almost anything; Round 2 — one word only; Round 3 — gestures/sounds only.
- Guessers can make unlimited guesses in Round 1, but only one guess per card in later rounds; passing is allowed in later rounds.
- The familiar version ends a round when the bowl/deck is empty. Turn timing varies between editions (30s sand timer in the classic game; 60s in some editions).

**How Zinger adapts it ("3-Round Marathon")**

- Two teams; one timed turn per team per round; the starting team alternates each round.
- Round 1 starts from a shuffled bowl (default 20 fresh words). Every **reviewed correct** word from Round 1 becomes part of the shared bowl for Rounds 2 and 3. We pad to at least 8 words so a rough start can't break the later rounds.
- Each team starts its turn from a fresh shuffle of that bowl, which is fairer for small custom decks than splitting a single deque.
- Every turn ends with an editable review, and Round 1 flips affect what enters the bowl.
- Clue rules are displayed in large text on the handoff, play, and review screens: **Talk it out → One word only → No words at all**.

---

## 3. What the competitive landscape offers

| Product | Notable features | What we took / improved |
| --- | --- | --- |
| [Phrase Party! (App Store)](https://apps.apple.com/us/app/phrase-party-catch-the-word/id306629966) · [ipartymobile](https://ipartymobile.com/app/phrase-party-2/) | 160+ categories, Classic / Party Heads / Hint Sprint / Solo, online turn-based play, custom phrase packs, video recap, weekly categories. | Large mix-and-match category library, solo and party turn modes, custom packs, online rooms. |
| [Hot Phrase (App Store)](https://apps.apple.com/us/app/hot-phrase-catch-the-word/id1569036439) | Pass-the-phone hot potato, hidden buzzer, multiple clue styles (charades, accents, taboo-style), solo, online, 25+ decks, custom decks, 100% offline. | Clue twists, unseen-words-first dealing, offline-first PWA, separate verdict buttons, review & flip. |
| [Catch Phrase Online](https://www.catchphraseonline.com/) | Pass & Play + room name online play, Correct/Skip, timer, team switch. | Room codes + invite links, synced timers, turn ownership rules, host fallback controls, reactions. |
| [Pass the Phrase — CardYard](https://www.cardyard.ai/catch-phrase-online) | Hidden timer with three accelerating tick speeds, random 30–50/45–75/60–90s ranges or fixed 60s, "Got it → pass → Reveal" handoff, steal for +1, skips, first to 7. | Confirmed our hidden timer, handoff privacy pattern, mid-pass rule, and steal flow. Added visible timers for accessibility and casual play. |
| [Catch Phrase rules & variants — EditionCards](https://editioncards.com/games-like-taboo/) · [Games like Catchphrase](https://catchphrasegame.org/games-like-catchphrase/) | Comparisons with Taboo (forbidden words), Password (one-word clues), Heads Up (forehead guessing), Fishbowl. | Clue twists inspired by one-word clues, charades, and Taboo-style constraints. |

**Gaps we chose to fill**

1. **A true do-anything Referee mode** with countdown *or* stopwatch, pause/resume, +10 seconds, manual new word, live editable tally, and optional saving to stats.
2. **A non-team count mode** that works solo or as pass-and-play with named or unnamed players.
3. **Fixing human mis-taps after the fact** in every counting mode, not just auto-scoring.
4. **A shared daily challenge** — same seeded 60-second deck for everyone each local day.
5. **Zero backend setup** — online rooms work through peer-to-peer WebRTC with no account, keys, or database to configure.

---

## 4. Pass-and-play UX research

**Sources**

- [Word Panic — Stefano Fois](https://www.krdesign.it/2026/work/word-panic/) — hidden timer, accelerating ticks, judge undo away from tap area, background-tab behavior.
- [Unplugging the Living Room — DEV](https://dev.to/ruslanower/unplugging-the-living-room-engineering-a-pass-and-play-offline-word-game-4jnn) — huge touch targets, double-tap debounce, 30-second onboarding.
- [Architecting Zero-Friction Pass-and-Play UX — VanzaLabs](https://vanzalabs.tech/blog/architecting-zero-friction-pass-and-play-party-game-ux/) — input locking, masking inputs, explicit state machines, large high-contrast type, dynamic text sizing.
- [Designing Games for One Shared Phone — DEV](https://dev.to/dhaval109/designing-games-for-one-shared-phone-7-ux-patterns-from-30-pass-and-play-games-34hp) — hide-then-pass, handover screens, undo that can't be abused, auto-save, offline.
- [Lessons from building 24 pass-and-play browser games — DEV](https://dev.to/dhaval109/lessons-from-building-24-pass-and-play-browser-games-3n7d) — pass screens, save after every move, rematches.
- [Alias case study — WebSolutionsLab](https://websolutionslab.dev/en/apps/alias) — hold/timer ritual, pre-turn countdown, wider primary button, delayed verdict buttons after reveal.
- [Nobody Loses Their Word in a Test Runner — Rico Ordonio](https://ricoordonio.com/blog/2026-06-22-nobody-loses-their-word-in-a-test-runner/) — tap recovery matters more than any single test.
- [Chalko — Ahmet Kadir Çiçek](https://ahmetkadircicek.com.tr/projects/chalko) — end-date timers, answer-button cooldowns, reviewable mis-taps, self-pausing when backgrounded.

**Findings → Zinger implementation**

| UX insight | Implementation in Zinger |
| --- | --- |
| Timers must not drift | `useGameClock` always computes `remaining = endsAt − Date.now()`. It never decrements a counter. Background tabs and slow frames cannot stretch a turn. |
| Hidden information needs a handover screen | Classic hides the next word behind a dedicated **Pass to Team X** screen. The receiving team must tap **Reveal word**. Sprints also have per-player handoff cards. |
| Avoid accidental taps | Got it and Skip are **separate, color-coded buttons** with different shapes/positions and labels. A ~240 ms guard ignores rapid repeat taps. In Classic the guard also reduces accidental reveals right after a pass. |
| Starting should be deliberate | Local turns start behind a 3… 2… 1… GO! pre-roll after the clue-giver presses the start button. |
| Human judgment is noisy | Every Sprint, Daily, Marathon, and Referee turn ends/continues with a **tappable review list**: flip any word between Got it and Skipped, with the score updating live before locking in. |
| Never lose a game to a refresh | Local game state is saved to `localStorage` after every change. Home shows a **Resume** bar. Timers store an absolute end time, so reloading resumes the same clock. |
| The handoff must be unambiguous | Player names, colors, and "X has the phone" / "X is up next" labels are repeated in top bars, score strips, and handoff screens. Blank names fall back cleanly to Player 1 / Team 1. |
| Work offline and install | Vite PWA precaches the full app shell, code-split routes, fonts, icons, and generated data. Chrome/Edge install is supported via manifest + service worker. |
| Big type, high contrast, big targets | Word cards use fluid display type with long/mid/short size tiers; buttons are 66–76 px tall on mobile; dark play surfaces use cream text and bright accent colors. |
| Respect the room | Sound effects are synthesized with Web Audio (no external assets), accelerating ticks convey urgency, and reduced-motion users skip confetti and floaty animations. |

---

## 5. Online play design

Online catch-phrase apps generally choose between a server-authoritative room and a pass-the-phone experience. Zinger's online room is **host-authoritative peer-to-peer**:

- The host's browser holds the canonical state and deck. Guests connect directly over encrypted WebRTC data channels; PeerJS's public broker is used only for signaling.
- Every state message includes the host's timestamp. Guests estimate `hostNow` and render countdowns against the host's clock, while the host is the only device that finalizes a turn on time-up.
- Only the clue-giver sees the Got it / Skip buttons and can edit the review. Everyone sees the same word and synced timer on a voice/video call, like a shared screen that happens to be in every pocket.
- Turn order is shuffled at game start. Offline players' upcoming turns are skipped; if the active clue-giver disconnects, whatever they already judged is banked and play moves on.
- The host can end a stalled turn early, lock an inactive player's review, or skip a stuck handoff — so one bad connection doesn't kill game night.
- If the host closes the tab/room, guests are told the connection was lost and can retry from the landing page.

Trade-off: no backend means no accounts, no persistence, and no host migration. That keeps the app free to host as a static Vercel deployment and requires no API keys. Strict networks that block peer-to-peer WebRTC may prevent rooms from connecting; local modes are always available.

---

## 6. Word-pack curation

- 34 built-in packs, 2,335 words and phrases, each pack mixing Easy / Medium / Hard levels.
- Packs cover objects, food, snacks, animals, actions, jobs, home, clothes, body, transport, school, movies, TV, music, video games, sports, books, cartoons, heroes & villains, internet culture, brands, toys, travel, nature, space & sci-fi, myths, holidays, Christmas, Halloween, summer, kids, idioms, nightlife, and one 18+ pack (hidden behind a toggle, excluded from Daily).
- Concrete, clueable words dominate; abstract "hard" entries are included where they are fun to describe or mime.
- Duplicate terms across packs are normalized (case- and accent-insensitive) when a deck is built.
- Unseen words on the device are dealt before previously seen words, so repeat sessions stay fresh.
- Optional custom decks: up to 24 saved locally, 3–120 words each, mixed into any mode and never filtered by the built-in difficulty dial.

---

## 7. Sources & disclaimers

All links above were consulted in December 2026. Rules summaries are paraphrased for design research; consult official rulebooks for full legal text. CATCH PHRASE is a trademark of Hasbro, Inc. Time's Up! is a product of R&R Games. All other product names are property of their respective owners. Zinger is an original implementation and is not affiliated with or endorsed by any of them.
