import type { ClueStyle } from '../types';
import { CLUE_STYLES } from '../lib/words';

export function ClueStylePicker({
  value,
  onChange,
}: {
  value: ClueStyle;
  onChange: (next: ClueStyle) => void;
}) {
  return (
    <div className="clue-grid" role="radiogroup" aria-label="Clue style">
      {CLUE_STYLES.map((s) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={value === s.id}
          className={`clue-option ${value === s.id ? 'active' : ''} ${s.id !== 'classic' ? 'twist' : ''}`}
          onClick={() => onChange(s.id)}
        >
          <span className="clue-option-emoji">{s.emoji}</span>
          <span className="clue-option-copy">
            <strong>{s.name}</strong>
            <span>{s.description}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
