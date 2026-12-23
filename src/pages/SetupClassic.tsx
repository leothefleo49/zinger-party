import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import type { ClueStyle, DifficultyChoice, TimerConfig } from '../types';
import { useApp } from '../store/AppContext';
import { DEFAULT_PACK_IDS } from '../data/packs';
import { CLUE_STYLE_MAP, countPoolWords, describeDifficulty, describeTimer } from '../lib/words';
import { CLASSIC_TIMER, classicLabel, startClassicSession } from '../lib/sessions';
import { saveLocalGame } from '../lib/storage';
import { CategoryPicker } from '../components/CategoryPicker';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { TimerPicker, NumberStepper } from '../components/TimerPicker';
import { ClueStylePicker } from '../components/ClueStylePicker';
import { TeamNamesEditor } from '../components/PlayerEditor';
import { Toggle } from '../components/Toggle';
import { SetupPage, SetupPanel, StartCard, InlineNote } from './SetupLayout';

const TARGET_PRESETS = [5, 7, 10, 15];

export function SetupClassic() {
  const navigate = useNavigate();
  const { allPacks, seenIds, toast } = useApp();
  const [sideNames, setSideNames] = useState<[string, string]>(['', '']);
  const [targetScore, setTargetScore] = useState(7);
  const [packIds, setPackIds] = useState<string[]>(() =>
    DEFAULT_PACK_IDS.filter((id) => allPacks.some((p) => p.id === id)),
  );
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('mixed');
  const [timer, setTimer] = useState<TimerConfig>({ ...CLASSIC_TIMER });
  const [clueStyle, setClueStyle] = useState<ClueStyle>('classic');
  const [allowSkips, setAllowSkips] = useState(true);
  const [stealEnabled, setStealEnabled] = useState(true);

  const poolCount = useMemo(() => countPoolWords(allPacks, packIds, difficulty), [allPacks, packIds, difficulty]);
  const teamA = sideNames[0].trim() || 'Team 1';
  const teamB = sideNames[1].trim() || 'Team 2';

  const start = () => {
    if (poolCount === 0) {
      toast('Pick at least one pack with playable words.', 'warn');
      return;
    }
    const config = {
      sideNames,
      targetScore,
      timer,
      clueStyle,
      packIds,
      difficulty,
      allowSkips,
      stealEnabled,
    };
    const state = startClassicSession(config, allPacks, seenIds);
    if (state.deck.length === 0) {
      toast('No words match those settings. Add a pack or change difficulty.', 'warn');
      return;
    }
    saveLocalGame('classic', classicLabel(state.config), { config: state.config, state });
    navigate('/game/classic');
  };

  const rows = [
    { label: 'Teams', value: `${teamA} vs ${teamB}` },
    { label: 'First to', value: `${targetScore} points` },
    { label: 'Buzzer', value: describeTimer(timer) },
    { label: 'Deck', value: `${packIds.length} packs · ${poolCount} words · ${describeDifficulty(difficulty)}` },
    { label: 'Clues', value: `${CLUE_STYLE_MAP[clueStyle].emoji} ${CLUE_STYLE_MAP[clueStyle].name}` },
    { label: 'Steal bonus', value: stealEnabled ? 'On (+1)' : 'Off' },
    { label: 'Skips', value: allowSkips ? 'Allowed' : 'No skips' },
  ];

  return (
    <SetupPage
      eyebrow="Mode 02 · The hot-potato classic"
      title={
        <>
          Classic <span className="marker marker-coral">Hot Potato</span>
        </>
      }
      description="Two teams, one phone, and a buzzer nobody can predict. Clue it, pass it, and don't be holding the phone when time runs out. The other team scores — and can steal one more point."
      accent="coral"
      icon={<Flame size={30} strokeWidth={2.5} />}
      aside={
        <StartCard
          title={`${teamA} vs ${teamB}`}
          rows={rows}
          ctaLabel="Start Classic"
          onStart={start}
          disabled={poolCount === 0 || packIds.length === 0}
          disabledReason="Pick at least one pack that has words at this difficulty."
          note="At the buzz, the other team gets a steal chance and you can see who scored before the next round."
        />
      }
    >
      <SetupPanel num={1} title="Name your teams" hint="Optional — blank names become Team 1 and Team 2.">
        <TeamNamesEditor names={sideNames} onChange={setSideNames} labels={['Team 1', 'Team 2']} prefix="Team" />
        <div className="quick-explain">
          <div>
            <span className="explain-num">1</span>
            <p>
              <b>The holder clues.</b> Their team shouts guesses. Tap <b>Got it</b> to lock the word and hand the phone
              across.
            </p>
          </div>
          <div>
            <span className="explain-num">2</span>
            <p>
              <b>Don’t get caught.</b> If the buzzer hits — even mid-pass — the holder’s team loses the round. The
              other team gets +1.
            </p>
          </div>
          <div>
            <span className="explain-num">3</span>
            <p>
              <b>Steal if you can.</b> The scoring team gets one guess at the last word for a bonus point. First to the
              target wins.
            </p>
          </div>
        </div>
      </SetupPanel>

      <SetupPanel num={2} title="How many points to win?" hint="First team to reach the target takes the game.">
        <div className="target-row">
          <div className="preset-row" aria-label="Target score presets">
            {TARGET_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className={`preset-pill ${targetScore === n ? 'active' : ''}`}
                onClick={() => setTargetScore(n)}
              >
                {n} pts
              </button>
            ))}
          </div>
          <NumberStepper label="Custom target" value={targetScore} min={3} max={30} suffix="pts" onChange={setTargetScore} />
        </div>
        <InlineNote>A typical game to 7 takes roughly 4–6 rounds. Each round is worth 1 or 2 points.</InlineNote>
      </SetupPanel>

      <SetupPanel num={3} title="Pick your word packs & difficulty">
        <CategoryPicker selected={packIds} onChange={setPackIds} difficulty={difficulty} />
        <div className="spaced-top">
          <DifficultyPicker value={difficulty} onChange={setDifficulty} />
        </div>
      </SetupPanel>

      <SetupPanel
        num={4}
        title="Set the hidden buzzer"
        hint="Classic uses a random hidden timer: nobody knows if the buzz is 3 seconds or 30 seconds away."
      >
        <TimerPicker
          timer={timer}
          onChange={setTimer}
          hiddenLabel="Hide the countdown (recommended)"
          hiddenDescription="Ticks speed up in four stages. Keep passing — the screen never tells you how much time is left."
        />
      </SetupPanel>

      <SetupPanel num={5} title="Clues & house rules" hint="Twists are optional. Classic rules are the default.">
        <ClueStylePicker value={clueStyle} onChange={setClueStyle} />
        <div className="rules-toggles">
          <Toggle
            checked={stealEnabled}
            onChange={setStealEnabled}
            label="Steal bonus (+1)"
            description="After the buzz, the scoring team gets one guess at the word that was being clued. If the buzz landed mid-pass, there is no steal."
          />
          <Toggle
            checked={allowSkips}
            onChange={setAllowSkips}
            label="Allow skips"
            description="A skip deals a new word to the same holder and keeps the clock running — it never passes the phone."
          />
        </div>
      </SetupPanel>
    </SetupPage>
  );
}
