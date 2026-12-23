import { AlertCircle, Shuffle, Timer } from 'lucide-react';
import type { TimerConfig } from '../types';
import { clampNumber, describeTimer } from '../lib/words';
import { Toggle } from './Toggle';

const FIXED_PRESETS = [15, 30, 45, 60, 90, 120];
const RANGE_PRESETS: [number, number][] = [
  [20, 40],
  [30, 60],
  [45, 75],
  [60, 90],
];

export function NumberStepper({
  value,
  onChange,
  min = 5,
  max = 600,
  step = 1,
  label,
  suffix = 's',
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  suffix?: string;
}) {
  const clamp = (v: number) => clampNumber(v, min, max);
  return (
    <div className="stepper">
      {label ? <span className="stepper-label">{label}</span> : null}
      <div className="stepper-controls">
        <button type="button" onClick={() => onChange(clamp(value - step))} aria-label={`Decrease ${label ?? 'value'}`}>
          −
        </button>
        <div className="stepper-value">
          <input
            type="number"
            inputMode="numeric"
            value={value}
            min={min}
            max={max}
            aria-label={label ?? 'Value'}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') return;
              onChange(clamp(Number(raw)));
            }}
          />
          <span>{suffix}</span>
        </div>
        <button type="button" onClick={() => onChange(clamp(value + step))} aria-label={`Increase ${label ?? 'value'}`}>
          +
        </button>
      </div>
    </div>
  );
}

export function TimerPicker({
  timer,
  onChange,
  hiddenLabel = 'Hide the countdown',
  hiddenDescription = 'The screen won’t show a number. Ticks get faster as the buzzer gets closer, hot-potato style.',
  allowHidden = true,
  fixedPresets = FIXED_PRESETS,
}: {
  timer: TimerConfig;
  onChange: (next: TimerConfig) => void;
  hiddenLabel?: string;
  hiddenDescription?: string;
  allowHidden?: boolean;
  fixedPresets?: number[];
}) {
  const setMode = (mode: TimerConfig['mode']) => onChange({ ...timer, mode });
  const valid = timer.mode === 'fixed' ? timer.seconds >= 5 : timer.min >= 5 && timer.max >= timer.min;

  return (
    <div className="timer-picker">
      <div className="segmented" role="group" aria-label="Timer type">
        <button
          type="button"
          className={timer.mode === 'fixed' ? 'active' : ''}
          onClick={() => setMode('fixed')}
          aria-pressed={timer.mode === 'fixed'}
        >
          <Timer size={16} /> Fixed time
        </button>
        <button
          type="button"
          className={timer.mode === 'range' ? 'active' : ''}
          onClick={() => setMode('range')}
          aria-pressed={timer.mode === 'range'}
        >
          <Shuffle size={16} /> Random range
        </button>
      </div>

      {timer.mode === 'fixed' ? (
        <div className="timer-block">
          <div className="preset-row" aria-label="Timer presets">
            {fixedPresets.map((s) => (
              <button
                key={s}
                type="button"
                className={`preset-pill ${timer.seconds === s ? 'active' : ''}`}
                onClick={() => onChange({ ...timer, seconds: s })}
              >
                {s}s
              </button>
            ))}
          </div>
          <div className="timer-custom-row">
            <NumberStepper
              label="Custom seconds"
              value={timer.seconds}
              min={5}
              max={600}
              onChange={(seconds) => onChange({ ...timer, seconds })}
            />
            <p className="field-hint">
              Type any length from 5 seconds to 10 minutes. <b>{describeTimer({ ...timer, hidden: false })}</b> is a
              {timer.seconds <= 20 ? ' lightning-fast' : timer.seconds <= 40 ? ' quick' : timer.seconds <= 80 ? ' classic' : ' marathon'} turn.
            </p>
          </div>
        </div>
      ) : (
        <div className="timer-block">
          <div className="preset-row" aria-label="Random timer ranges">
            {RANGE_PRESETS.map(([lo, hi]) => (
              <button
                key={`${lo}-${hi}`}
                type="button"
                className={`preset-pill ${timer.min === lo && timer.max === hi ? 'active' : ''}`}
                onClick={() => onChange({ ...timer, min: lo, max: hi })}
              >
                {lo}–{hi}s
              </button>
            ))}
          </div>
          <div className="range-row">
            <NumberStepper
              label="Minimum"
              value={timer.min}
              min={5}
              max={600}
              onChange={(min) => onChange({ ...timer, min, max: Math.max(min, timer.max) })}
            />
            <span className="range-dash" aria-hidden="true">
              to
            </span>
            <NumberStepper
              label="Maximum"
              value={timer.max}
              min={5}
              max={600}
              onChange={(max) => onChange({ ...timer, max, min: Math.min(max, timer.min) })}
            />
          </div>
          <p className="field-hint">
            Each turn secretly lands on a random whole number from <b>{timer.min}s</b> to <b>{timer.max}s</b>. Nobody
            knows when the buzzer will hit — that’s the fun part.
          </p>
        </div>
      )}

      {allowHidden ? (
        <div className="timer-hidden-toggle">
          <Toggle
            checked={timer.hidden}
            onChange={(hidden) => onChange({ ...timer, hidden })}
            label={hiddenLabel}
            description={hiddenDescription}
          />
        </div>
      ) : null}

      <div className={`timer-preview ${valid ? '' : 'invalid'}`}>
        {valid ? (
          <>
            <span className="timer-preview-dot" aria-hidden="true" />
            Buzzer plan: <b>{describeTimer(timer)}</b>
          </>
        ) : (
          <>
            <AlertCircle size={15} /> Check your timer values.
          </>
        )}
      </div>
    </div>
  );
}
