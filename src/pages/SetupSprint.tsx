import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Users, Zap } from 'lucide-react';
import type { ClueStyle, DifficultyChoice, TimerConfig } from '../types';
import { useApp } from '../store/AppContext';
import { DEFAULT_PACK_IDS } from '../data/packs';
import { CLUE_STYLE_MAP, countPoolWords, describeDifficulty, describeTimer } from '../lib/words';
import { DEFAULT_TIMER, sprintLabel, startSprintSession } from '../lib/sessions';
import { saveLocalGame } from '../lib/storage';
import { CategoryPicker } from '../components/CategoryPicker';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { TimerPicker } from '../components/TimerPicker';
import { ClueStylePicker } from '../components/ClueStylePicker';
import { PlayerEditor } from '../components/PlayerEditor';
import { Toggle } from '../components/Toggle';
import { SetupPage, SetupPanel, StartCard, InlineNote } from './SetupLayout';

export function SetupSprint() {
  const navigate = useNavigate();
  const { allPacks, seenIds, toast } = useApp();
  const [variant, setVariant] = useState<'solo' | 'players'>('solo');
  const [soloName, setSoloName] = useState('');
  const [names, setNames] = useState<string[]>(['', '']);
  const [rounds, setRounds] = useState(1);
  const [packIds, setPackIds] = useState<string[]>(() =>
    DEFAULT_PACK_IDS.filter((id) => allPacks.some((p) => p.id === id)),
  );
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('mixed');
  const [timer, setTimer] = useState<TimerConfig>({ ...DEFAULT_TIMER });
  const [clueStyle, setClueStyle] = useState<ClueStyle>('classic');
  const [allowSkips, setAllowSkips] = useState(true);

  const poolCount = useMemo(() => countPoolWords(allPacks, packIds, difficulty), [allPacks, packIds, difficulty]);
  const packNames = useMemo(
    () =>
      allPacks
        .filter((p) => packIds.includes(p.id))
        .map((p) => p.name)
        .join(', '),
    [allPacks, packIds],
  );

  const start = () => {
    if (poolCount === 0) {
      toast('Pick at least one pack with playable words.', 'warn');
      return;
    }
    const playerNames =
      variant === 'solo' ? [soloName.trim() || 'You'] : names.map((n) => n.trim().slice(0, 18));
    const config = {
      variant,
      playerNames,
      roundsPerPlayer: variant === 'solo' ? 1 : rounds,
      timer,
      clueStyle,
      packIds,
      difficulty,
      allowSkips,
    };
    const state = startSprintSession(config, allPacks, seenIds);
    if (state.deck.length === 0) {
      toast('No words match those settings. Add a pack or change difficulty.', 'warn');
      return;
    }
    saveLocalGame('sprint', sprintLabel(state.config), { config: state.config, state });
    navigate('/game/sprint');
  };

  const rows = [
    {
      label: 'Mode',
      value: variant === 'solo' ? 'Solo sprint' : `Party · ${Math.max(2, names.length)} players`,
    },
    ...(variant === 'players' ? [{ label: 'Rounds each', value: `${rounds} ${rounds === 1 ? 'round' : 'rounds'}` }] : []),
    { label: 'Buzzer', value: describeTimer(timer) },
    {
      label: 'Deck',
      value: `${packIds.length} ${packIds.length === 1 ? 'pack' : 'packs'} · ${poolCount} words · ${describeDifficulty(difficulty)}`,
    },
    { label: 'Clues', value: `${CLUE_STYLE_MAP[clueStyle].emoji} ${CLUE_STYLE_MAP[clueStyle].name}` },
    { label: 'Skips', value: allowSkips ? 'Allowed' : 'No skips' },
  ];

  return (
    <SetupPage
      eyebrow="Mode 01 · Count as many as you can"
      title={
        <>
          Sprint <span className="marker marker-lime">against the buzzer</span>
        </>
      }
      description="One clue-giver, one timer, and as many words as your team can guess. Play solo to chase a personal best, or pass the phone around for a party sprint."
      accent="lime"
      icon={<Zap size={30} strokeWidth={2.5} />}
      aside={
        <StartCard
          title={variant === 'solo' ? 'Solo Sprint' : `Party Sprint · ${rounds} ${rounds === 1 ? 'round' : 'rounds'}`}
          rows={rows}
          ctaLabel={variant === 'solo' ? 'Start my sprint' : 'Start party sprint'}
          onStart={start}
          disabled={poolCount === 0 || packIds.length === 0}
          disabledReason="Pick at least one pack that has words at this difficulty."
        />
      }
    >
      <SetupPanel num={1} title="Who’s playing?" hint="Go alone or rotate clue-givers on one shared phone.">
        <div className="segmented segmented-lg" role="group" aria-label="Sprint variant">
          <button
            type="button"
            className={variant === 'solo' ? 'active' : ''}
            onClick={() => setVariant('solo')}
            aria-pressed={variant === 'solo'}
          >
            <User size={18} /> Just me
          </button>
          <button
            type="button"
            className={variant === 'players' ? 'active' : ''}
            onClick={() => setVariant('players')}
            aria-pressed={variant === 'players'}
          >
            <Users size={18} /> Pass &amp; play
          </button>
        </div>

        {variant === 'solo' ? (
          <div className="solo-editor">
            <label className="field-label" htmlFor="solo-name">
              Your name <span className="optional">optional</span>
            </label>
            <input
              id="solo-name"
              className="text-input"
              type="text"
              maxLength={18}
              placeholder="You"
              value={soloName}
              autoComplete="off"
              onChange={(e) => setSoloName(e.target.value)}
            />
            <InlineNote>
              You’re the clue-giver. Describe each word to your friends in the room (or to yourself!), and tap{' '}
              <b>Got it</b> only when someone says it. Every turn ends with a review screen where you can flip any
              right/wrong call.
            </InlineNote>
          </div>
        ) : (
          <div className="players-editor-wrap">
            <PlayerEditor names={names} onChange={setNames} min={2} max={8} prefix="Player" addLabel="Add player" />
            <div className="rounds-row">
              <div>
                <span className="field-label">Rounds per player</span>
                <p className="field-hint">Everyone clues once per round. Highest total after all rounds wins.</p>
              </div>
              <div className="segmented" role="group" aria-label="Rounds per player">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={rounds === n ? 'active' : ''}
                    onClick={() => setRounds(n)}
                    aria-pressed={rounds === n}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </SetupPanel>

      <SetupPanel
        num={2}
        title="Pick your word packs"
        hint="Mix as many categories as you like. Search by pack or by word."
      >
        <CategoryPicker selected={packIds} onChange={setPackIds} difficulty={difficulty} />
      </SetupPanel>

      <SetupPanel num={3} title="Choose difficulty" hint="Only affects built-in packs; custom words always play.">
        <DifficultyPicker value={difficulty} onChange={setDifficulty} />
      </SetupPanel>

      <SetupPanel num={4} title="Set the buzzer" hint="Use a fixed time, or let the buzzer strike anywhere in a range.">
        <TimerPicker timer={timer} onChange={setTimer} />
      </SetupPanel>

      <SetupPanel num={5} title="Clue style & house rules" hint="Add a twist, or keep it classic.">
        <ClueStylePicker value={clueStyle} onChange={setClueStyle} />
        <div className="rules-toggles">
          <Toggle
            checked={allowSkips}
            onChange={setAllowSkips}
            label="Allow skips"
            description="A separate Skip button deals a new word without passing the turn. Skipped words never score."
          />
        </div>
        {packNames ? <p className="selected-packs-line">Selected: {packNames}</p> : null}
      </SetupPanel>
    </SetupPage>
  );
}
