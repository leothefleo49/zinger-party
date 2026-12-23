import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, MicOff, Trophy } from 'lucide-react';
import type { DifficultyChoice, TimerConfig } from '../types';
import { useApp } from '../store/AppContext';
import { DEFAULT_PACK_IDS } from '../data/packs';
import { countPoolWords, describeDifficulty, describeTimer } from '../lib/words';
import { MARATHON_TIMER, marathonLabel, startMarathonSession } from '../lib/sessions';
import { saveLocalGame } from '../lib/storage';
import { CategoryPicker } from '../components/CategoryPicker';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { TimerPicker } from '../components/TimerPicker';
import { TeamNamesEditor } from '../components/PlayerEditor';
import { SetupPage, SetupPanel, StartCard, InlineNote } from './SetupLayout';

const BOWL_PRESETS = [16, 20, 30];

const ROUND_PREVIEW = [
  {
    n: 1,
    emoji: '💬',
    name: 'Talk it out',
    desc: 'Say anything except the word, rhymes, and first letters. Build your team’s pile and laugh at the clues.',
    icon: MessageCircle,
  },
  {
    n: 2,
    emoji: '1️⃣',
    name: 'One word only',
    desc: 'The same words come back. This time your voice gets a single word per card — gestures still welcome.',
    icon: Trophy,
  },
  {
    n: 3,
    emoji: '🤐',
    name: 'No words at all',
    desc: 'Same bowl again. Lips sealed: mime, point, hum, and sound-effect your way to the buzzer.',
    icon: MicOff,
  },
];

export function SetupMarathon() {
  const navigate = useNavigate();
  const { allPacks, seenIds, toast } = useApp();
  const [teamNames, setTeamNames] = useState<[string, string]>(['', '']);
  const [timer, setTimer] = useState<TimerConfig>({ ...MARATHON_TIMER });
  const [packIds, setPackIds] = useState<string[]>(() =>
    DEFAULT_PACK_IDS.filter((id) => allPacks.some((p) => p.id === id)),
  );
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('mixed');
  const [bowlSize, setBowlSize] = useState(20);

  const poolCount = useMemo(() => countPoolWords(allPacks, packIds, difficulty), [allPacks, packIds, difficulty]);
  const teamA = teamNames[0].trim() || 'Team 1';
  const teamB = teamNames[1].trim() || 'Team 2';

  const start = () => {
    if (poolCount === 0) {
      toast('Pick at least one pack with playable words.', 'warn');
      return;
    }
    const config = { teamNames, timer, packIds, difficulty, bowlSize };
    const state = startMarathonSession(config, allPacks, seenIds);
    if (state.pool.length === 0) {
      toast('No words match those settings. Add a pack or change difficulty.', 'warn');
      return;
    }
    saveLocalGame('marathon', marathonLabel(state.config), { config: state.config, state });
    navigate('/game/marathon');
  };

  const rows = [
    { label: 'Teams', value: `${teamA} vs ${teamB}` },
    { label: 'Format', value: '3 rounds · talk → one word → charades' },
    { label: 'Timer', value: `${describeTimer(timer)} per turn` },
    { label: 'Round 1 bowl', value: `${Math.min(bowlSize, poolCount || bowlSize)} words, then reused` },
    { label: 'Deck', value: `${packIds.length} packs · ${poolCount} words · ${describeDifficulty(difficulty)}` },
  ];

  return (
    <SetupPage
      eyebrow="Mode 03 · Time’s Up style"
      title={
        <>
          3-Round <span className="marker marker-violet">Marathon</span>
        </>
      }
      description="The same bowl of words comes back three times, and the rules get tighter each round. Round 1 is a breeze. By round 3, you’ll be miming “sourdough starter” for your life."
      accent="violet"
      icon={<Trophy size={30} strokeWidth={2.5} />}
      aside={
        <StartCard
          title={`${teamA} vs ${teamB}`}
          rows={rows}
          ctaLabel="Start Marathon"
          onStart={start}
          disabled={poolCount === 0 || packIds.length === 0}
          disabledReason="Pick at least one pack that has words at this difficulty."
          note="Each team turn ends with an editable review, so a mis-tap never costs you the round."
        />
      }
    >
      <SetupPanel num={1} title="Name your teams" hint="Optional — blank names become Team 1 and Team 2.">
        <TeamNamesEditor names={teamNames} onChange={setTeamNames} labels={['Team 1', 'Team 2']} prefix="Team" />
      </SetupPanel>

      <SetupPanel num={2} title="How the three rounds work" hint="Same words. Shrinking clue allowance. Rising chaos.">
        <div className="round-preview-grid">
          {ROUND_PREVIEW.map((r) => {
            const Icon = r.icon;
            return (
              <article key={r.n} className={`round-preview round-preview-${r.n}`}>
                <div className="round-preview-top">
                  <span className="round-number">Round {r.n}</span>
                  <span className="round-emoji">{r.emoji}</span>
                </div>
                <h3>
                  <Icon size={17} /> {r.name}
                </h3>
                <p>{r.desc}</p>
              </article>
            );
          })}
        </div>
        <InlineNote>
          Round 1 starts with a {bowlSize}-word bowl. Every word your teams get right goes into a shared bowl for
          Rounds 2 and 3 (we pad it to at least 8 words if it’s a rough start). Teams alternate who starts each round,
          and every team gets one turn per round.
        </InlineNote>
      </SetupPanel>

      <SetupPanel num={3} title="Pick a bowl of words" hint="Choose categories and difficulty for the initial bowl.">
        <CategoryPicker selected={packIds} onChange={setPackIds} difficulty={difficulty} />
        <div className="spaced-top">
          <DifficultyPicker value={difficulty} onChange={setDifficulty} />
        </div>
        <div className="bowl-row spaced-top">
          <div>
            <span className="field-label">Starting bowl size</span>
            <p className="field-hint">A bigger bowl means more words survive into Rounds 2 and 3.</p>
          </div>
          <div className="segmented" role="group" aria-label="Starting bowl size">
            {BOWL_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className={bowlSize === n ? 'active' : ''}
                onClick={() => setBowlSize(n)}
                aria-pressed={bowlSize === n}
              >
                {n} cards
              </button>
            ))}
          </div>
        </div>
      </SetupPanel>

      <SetupPanel num={4} title="Set the turn timer" hint="Every team turn in every round gets the same timer plan.">
        <TimerPicker
          timer={timer}
          onChange={setTimer}
          fixedPresets={[30, 45, 60, 90]}
          hiddenLabel="Hide the countdown"
          hiddenDescription="Works great for brave teams. The timer runs the same length each turn (or random range), but the screen only ticks."
        />
      </SetupPanel>
    </SetupPage>
  );
}
