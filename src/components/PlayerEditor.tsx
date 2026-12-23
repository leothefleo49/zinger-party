import { Plus, Trash2 } from 'lucide-react';
import type { PlayerColor } from '../types';
import { COLOR_HEX, PLAYER_COLORS } from '../lib/words';

export function PlayerEditor({
  names,
  onChange,
  min = 2,
  max = 8,
  prefix = 'Player',
  addLabel = 'Add player',
}: {
  names: string[];
  onChange: (names: string[]) => void;
  min?: number;
  max?: number;
  prefix?: 'Player' | 'Team';
  addLabel?: string;
}) {
  const setAt = (index: number, value: string) => {
    onChange(names.map((n, i) => (i === index ? value : n)));
  };
  const removeAt = (index: number) => {
    if (names.length <= min) return;
    onChange(names.filter((_, i) => i !== index));
  };
  const add = () => {
    if (names.length >= max) return;
    onChange([...names, '']);
  };
  const colors = PLAYER_COLORS as PlayerColor[];
  return (
    <div className="player-editor">
      <div className="player-rows">
        {names.map((name, i) => (
          <div className="player-row" key={i} style={{ '--row-color': COLOR_HEX[colors[i % colors.length]] } as React.CSSProperties}>
            <span className="player-row-dot" aria-hidden="true">
              {name.trim().charAt(0).toUpperCase() || i + 1}
            </span>
            <label className="sr-only" htmlFor={`player-name-${i}`}>
              {prefix} {i + 1} name
            </label>
            <input
              id={`player-name-${i}`}
              type="text"
              value={name}
              maxLength={18}
              placeholder={`${prefix} ${i + 1}`}
              autoComplete="off"
              onChange={(e) => setAt(i, e.target.value)}
            />
            <button
              type="button"
              className="player-remove"
              onClick={() => removeAt(i)}
              disabled={names.length <= min}
              aria-label={`Remove ${prefix.toLowerCase()} ${i + 1}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="player-editor-foot">
        <button type="button" className="btn btn-sm btn-outline" onClick={add} disabled={names.length >= max}>
          <Plus size={16} strokeWidth={2.6} /> {addLabel}
        </button>
        <span className="field-hint">Leave names blank to play without names — we’ll number everyone for you.</span>
      </div>
    </div>
  );
}

export function TeamNamesEditor({
  names,
  onChange,
  labels = ['Team 1', 'Team 2'],
  prefix = 'Team',
}: {
  names: [string, string];
  onChange: (names: [string, string]) => void;
  labels?: [string, string];
  prefix?: string;
}) {
  const colors = ['lime', 'coral'] as const;
  return (
    <div className="team-editor">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="team-name-field"
          style={{ '--row-color': COLOR_HEX[colors[i]] } as React.CSSProperties}
        >
          <span className="team-name-tag">
            <span className="player-row-dot" aria-hidden="true">
              {i + 1}
            </span>
            {labels[i]}
          </span>
          <input
            type="text"
            value={names[i]}
            maxLength={18}
            placeholder={`${prefix} ${i + 1}`}
            autoComplete="off"
            aria-label={`${labels[i]} name`}
            onChange={(e) => {
              const next: [string, string] = [names[0], names[1]];
              next[i] = e.target.value;
              onChange(next);
            }}
          />
        </div>
      ))}
      <p className="field-hint">Team names are optional. Leave either blank and we’ll use {prefix} 1 / {prefix} 2.</p>
    </div>
  );
}
