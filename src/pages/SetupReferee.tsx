import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Hourglass } from 'lucide-react';
import type { ClueStyle, DifficultyChoice, TimerConfig } from '../types';
import { useApp } from '../store/AppContext';
import { DEFAULT_PACK_IDS } from '../data/packs';
import { CLUE_STYLE_MAP, countPoolWords, describeDifficulty, describeTimer } from '../lib/words';
import { DEFAULT_TIMER, type RefereeConfig } from '../lib/sessions';
import { saveLocalGame } from '../lib/storage';
import { CategoryPicker } from '../components/CategoryPicker';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { TimerPicker } from '../components/TimerPicker';
import { ClueStylePicker } from '../components/ClueStylePicker';
import { Toggle } from '../components/Toggle';
import { SetupPage, SetupPanel, StartCard, InlineNote } from './SetupLayout';

export function SetupReferee() {
  const navigate = useNavigate();
  const { allPacks, toast } = useApp();
  const [timerBehavior, setTimerBehavior] = useState<'countdown' | 'stopwatch'>('countdown');
  const [timer, setTimer] = useState<TimerConfig>({ ...DEFAULT_TIMER });
  const [packIds, setPackIds] = useState<string[]>(() =>
    DEFAULT_PACK_IDS.filter((id) => allPacks.some((p) => p.id === id)),
  );
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('mixed');
  const [clueStyle, setClueStyle] = useState<ClueStyle>('classic');
  const [allowSkips, setAllowSkips] = useState(true);

  const poolCount = useMemo(() => countPoolWords(allPacks, packIds, difficulty), [allPacks, packIds, difficulty]);

  const start = () => {
    if (poolCount === 0) {
      toast('Pick at least one pack with playable words.', 'warn');
      return;
    }
    const config: RefereeConfig = {
      timer,
      timerBehavior,
      clueStyle,
      packIds,
      difficulty,
      allowSkips,
    };
    saveLocalGame('referee', 'Referee table', { config });
    navigate('/game/referee');
  };

  const rows = [
    { label: 'Timer', value: timerBehavior === 'stopwatch' ? `Stopwatch (counts up)` : describeTimer(timer) },
    { label: 'Control', value: 'Fully manual — start, pause, +10s, next word' },
    { label: 'Deck', value: `${packIds.length} packs · ${poolCount} words · ${describeDifficulty(difficulty)}` },
    { label: 'Clues', value: `${CLUE_STYLE_MAP[clueStyle].emoji} ${CLUE_STYLE_MAP[clueStyle].name}` },
    { label: 'Skips', value: allowSkips ? 'Allowed' : 'No skips' },
  ];

  return (
    <SetupPage
      eyebrow="Mode 04 · You’re in charge"
      title={
        <>
          Referee <span className="marker marker-sky">mode</span>
        </>
      }
      description="No turns, no auto-passes, no rules lawyer. Just a big timer, a deck of words, and buttons for you. Perfect for playing one-on-one with a friend or running a game your own way."
      accent="sky"
      icon={<Hourglass size={30} strokeWidth={2.5} />}
      aside={
        <StartCard
          title="Referee table"
          rows={rows}
          ctaLabel="Open the table"
          onStart={start}
          disabled={poolCount === 0 || packIds.length === 0}
          disabledReason="Pick at least one pack that has words at this difficulty."
          note="Every Got it / Skip is logged live; tap any row to flip a mis-tap. Save a tally to your stats whenever you like."
        />
      }
    >
      <SetupPanel num={1} title="Choose your timer style" hint="Countdown to zero, or count up until you say stop.">
        <div className="segmented segmented-lg" role="group" aria-label="Timer behavior">
          <button
            type="button"
            className={timerBehavior === 'countdown' ? 'active' : ''}
            onClick={() => setTimerBehavior('countdown')}
            aria-pressed={timerBehavior === 'countdown'}
          >
            ⏳ Countdown
          </button>
          <button
            type="button"
            className={timerBehavior === 'stopwatch' ? 'active' : ''}
            onClick={() => setTimerBehavior('stopwatch')}
            aria-pressed={timerBehavior === 'stopwatch'}
          >
            ⏱️ Stopwatch
          </button>
        </div>
        {timerBehavior === 'countdown' ? (
          <div className="spaced-top">
            <TimerPicker
              timer={timer}
              onChange={setTimer}
              hiddenLabel="Hide the countdown from players"
              hiddenDescription="Only you need to see the time. If hidden, players just hear the accelerating ticks."
            />
          </div>
        ) : (
          <InlineNote>
            Stopwatch mode counts up from zero. Start it, pause it, add words, and hit <b>Stop &amp; check</b> when the
            round is done. No automatic buzzer — you’re the boss.
          </InlineNote>
        )}
      </SetupPanel>

      <SetupPanel num={2} title="Pick your word packs & difficulty">
        <CategoryPicker selected={packIds} onChange={setPackIds} difficulty={difficulty} />
        <div className="spaced-top">
          <DifficultyPicker value={difficulty} onChange={setDifficulty} />
        </div>
      </SetupPanel>

      <SetupPanel num={3} title="Clue style & controls" hint="Set the vibe and what the judge buttons let you do.">
        <ClueStylePicker value={clueStyle} onChange={setClueStyle} />
        <div className="rules-toggles">
          <Toggle
            checked={allowSkips}
            onChange={setAllowSkips}
            label="Allow Skip"
            description="When off, the Skip button disappears and words only advance after Got it or New word."
          />
        </div>
      </SetupPanel>
    </SetupPage>
  );
}
