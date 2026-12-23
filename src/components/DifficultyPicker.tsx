import type { DifficultyChoice } from '../types';

const OPTIONS: { value: DifficultyChoice; label: string; emoji: string; hint: string }[] = [
  { value: 1, label: 'Easy', emoji: '🌱', hint: 'Everyday words' },
  { value: 2, label: 'Medium', emoji: '🔥', hint: 'A little brainwork' },
  { value: 3, label: 'Hard', emoji: '🧠', hint: 'Big-brain clues' },
  { value: 'mixed', label: 'Mixed', emoji: '🎲', hint: 'Best all-round' },
];

export function DifficultyPicker({
  value,
  onChange,
}: {
  value: DifficultyChoice;
  onChange: (next: DifficultyChoice) => void;
}) {
  return (
    <div className="difficulty-grid" role="radiogroup" aria-label="Difficulty">
      {OPTIONS.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`difficulty-option ${value === o.value ? 'active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          <span className="difficulty-emoji">{o.emoji}</span>
          <span className="difficulty-name">{o.label}</span>
          <span className="difficulty-hint">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}
