import { useMemo, useState, type CSSProperties } from 'react';
import { Check, Dices, Lock, Search, Sparkles, Unlock, X } from 'lucide-react';
import type { DifficultyChoice, Pack } from '../types';
import { useApp } from '../store/AppContext';
import { COLOR_HEX, countPoolWords, describeDifficulty } from '../lib/words';
import { playSound } from '../lib/sound';

export function CategoryPicker({
  selected,
  onChange,
  difficulty,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
  difficulty: DifficultyChoice;
}) {
  const { allPacks, settings, updateSettings } = useApp();
  const [query, setQuery] = useState('');
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const adultIds = useMemo(() => new Set(allPacks.filter((p) => p.adult).map((p) => p.id)), [allPacks]);

  const visiblePacks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPacks.filter((p) => {
      if (p.adult && !settings.showAdult && !selectedSet.has(p.id)) return false;
      if (!q) return true;
      if (p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)) return true;
      return p.items.some((w) => w.text.toLowerCase().includes(q));
    });
  }, [allPacks, query, settings.showAdult, selectedSet]);

  const poolCount = countPoolWords(allPacks, selected, difficulty);
  const rawCount = allPacks
    .filter((p) => selectedSet.has(p.id))
    .reduce((sum, p) => sum + p.items.length, 0);

  const togglePack = (id: string) => {
    playSound('click');
    if (selectedSet.has(id)) onChange(selected.filter((x) => x !== id));
    else onChange([...selected, id]);
  };

  const toggleAdult = () => {
    const next = !settings.showAdult;
    updateSettings({ showAdult: next });
    if (!next) onChange(selected.filter((id) => !adultIds.has(id)));
  };

  const surpriseMe = () => {
    const eligible = allPacks.filter((p) => !p.adult);
    const pool = [...eligible];
    const picks: string[] = [];
    const count = Math.min(4, pool.length);
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0].id);
    }
    onChange(picks);
    playSound('toggle');
  };

  const selectAll = () => {
    const ids = visiblePacks.map((p) => p.id);
    onChange(Array.from(new Set([...selected, ...ids])));
  };

  return (
    <div className="category-picker">
      <div className="picker-toolbar">
        <div className="search-box">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search 34+ packs or any word…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search word packs"
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={15} />
            </button>
          ) : null}
        </div>
        <div className="picker-quick">
          <button type="button" className="mini-btn" onClick={surpriseMe}>
            <Dices size={15} /> Surprise me
          </button>
          <button type="button" className="mini-btn" onClick={selectAll}>
            Select all
          </button>
          <button type="button" className="mini-btn" onClick={() => onChange([])} disabled={selected.length === 0}>
            Clear
          </button>
        </div>
      </div>

      <div className="picker-meta">
        <div className="picker-summary">
          <strong>
            {selected.length} {selected.length === 1 ? 'pack' : 'packs'}
          </strong>{' '}
          · {poolCount} playable words at <b>{describeDifficulty(difficulty)}</b>
          {rawCount !== poolCount && rawCount > 0 ? <span className="muted"> (filtered from {rawCount})</span> : null}
        </div>
        <button
          type="button"
          className={`adult-toggle ${settings.showAdult ? 'on' : ''}`}
          onClick={toggleAdult}
          aria-pressed={settings.showAdult}
        >
          {settings.showAdult ? <Unlock size={14} /> : <Lock size={14} />}
          {settings.showAdult ? '18+ pack visible' : 'Show 18+ pack'}
        </button>
      </div>

      <div className="pack-grid" role="group" aria-label="Word packs">
        {visiblePacks.map((p) => (
          <PackChip
            key={p.id}
            pack={p}
            selected={selectedSet.has(p.id)}
            onToggle={() => togglePack(p.id)}
            matchQuery={query}
          />
        ))}
        {visiblePacks.length === 0 ? (
          <div className="picker-empty">
            <Sparkles size={20} />
            <p>No packs match “{query}”. Try a different word or clear the search.</p>
          </div>
        ) : null}
      </div>

      {allPacks.some((p) => p.custom) ? (
        <p className="field-hint picker-custom-hint">
          <Sparkles size={14} /> Your custom packs are always included in full, whatever difficulty you choose.
        </p>
      ) : null}
      {selected.length === 0 ? <p className="form-error">Pick at least one word pack to start playing.</p> : null}
    </div>
  );
}

function PackChip({
  pack,
  selected,
  onToggle,
  matchQuery,
}: {
  pack: Pack;
  selected: boolean;
  onToggle: () => void;
  matchQuery: string;
}) {
  const sample = pack.items.slice(0, 3).map((w) => w.text).join(' · ');
  const style = { '--pack-tone': COLOR_HEX[pack.tone] } as CSSProperties;
  const q = matchQuery.trim().toLowerCase();
  const matching = q ? pack.items.filter((w) => w.text.toLowerCase().includes(q)).slice(0, 4) : [];
  return (
    <button
      type="button"
      className={`pack-chip ${selected ? 'selected' : ''}`}
      style={style}
      onClick={onToggle}
      aria-pressed={selected}
    >
      <span className="pack-emoji" aria-hidden="true">
        {pack.emoji}
      </span>
      <span className="pack-copy">
        <span className="pack-name-row">
          <strong>{pack.name}</strong>
          {pack.adult ? <span className="pack-tag adult">18+</span> : null}
          {pack.custom ? <span className="pack-tag custom">Yours</span> : null}
        </span>
        <span className="pack-sample">
          {matching.length > 0 ? matching.map((w) => w.text).join(' · ') : sample}
        </span>
        <span className="pack-count">{pack.items.length} words</span>
      </span>
      <span className="pack-check" aria-hidden="true">
        {selected ? <Check size={17} strokeWidth={3.2} /> : null}
      </span>
    </button>
  );
}
