import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { BUILTIN_PACKS, TOTAL_BUILTIN_WORDS } from '../data/packs';
import type { Pack, PackTone } from '../types';
import { COLOR_HEX, normalizeWord } from '../lib/words';
import type { CustomPackDraft } from '../lib/storage';
import { Modal } from '../components/Modal';
import { playSound, unlockAudio } from '../lib/sound';

const EMOJI_CHOICES = ['✨', '🎉', '🔥', '🍕', '🐙', '✈️', '🎬', '💼', '🧠', '🦄', '❤️', '🏆', '🎮', '😂', '👽', '🎵'];
const TONES: PackTone[] = ['lime', 'coral', 'violet', 'sky', 'pink', 'yellow', 'mint'];
const LEVEL_LABEL: Record<number, string> = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

function packMatches(pack: Pack, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    pack.name.toLowerCase().includes(q) ||
    pack.description.toLowerCase().includes(q) ||
    pack.items.some((w) => w.text.toLowerCase().includes(q))
  );
}

function parseDraftWords(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of text.split(/[\n,]+/)) {
    const clean = line.trim().replace(/\s+/g, ' ').slice(0, 48);
    const key = normalizeWord(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 120) break;
  }
  return out;
}

export function CategoriesPage() {
  const { allPacks, customPacks, settings, updateSettings, saveCustomPackDraft, deleteCustomPack, toast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [openPacks, setOpenPacks] = useState<Set<string>>(() => {
    const pack = searchParams.get('pack');
    return new Set(pack ? [pack] : []);
  });
  const builderRef = useRef<HTMLDivElement>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [tone, setTone] = useState<PackTone>('lime');
  const [description, setDescription] = useState('');
  const [wordsText, setWordsText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Pack | null>(null);

  const builtin = useMemo(() => allPacks.filter((p) => !p.custom), [allPacks]);
  const previewWords = useMemo(() => parseDraftWords(wordsText), [wordsText]);
  const canSave = name.trim().length > 0 && previewWords.length >= 3;

  useEffect(() => {
    const pack = searchParams.get('pack');
    if (pack) setOpenPacks((prev) => new Set(prev).add(pack));
    if (searchParams.get('custom')) {
      window.setTimeout(() => builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
  }, [searchParams]);

  const visibleBuiltin = useMemo(
    () => builtin.filter((p) => (p.adult ? settings.showAdult : true) && packMatches(p, query)),
    [builtin, query, settings.showAdult],
  );

  const togglePackOpen = (id: string) => {
    setOpenPacks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAdult = () => {
    updateSettings({ showAdult: !settings.showAdult });
  };

  const resetForm = () => {
    setEditId(null);
    setName('');
    setEmoji('✨');
    setTone('lime');
    setDescription('');
    setWordsText('');
  };

  const openBuilder = () => {
    setSearchParams({ custom: '1' }, { replace: true });
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const savePack = () => {
    if (!name.trim()) {
      toast('Give your custom deck a name first.', 'warn');
      return;
    }
    if (previewWords.length < 3) {
      toast('Add at least 3 words or phrases so there’s something to clue.', 'warn');
      return;
    }
    const draft: CustomPackDraft = {
      id: editId ?? undefined,
      name,
      emoji,
      tone,
      description,
      text: wordsText,
    };
    const pack = saveCustomPackDraft(draft);
    const wasEditing = Boolean(editId);
    resetForm();
    unlockAudio();
    playSound('steal');
    toast(wasEditing ? `“${pack.name}” updated.` : `“${pack.name}” saved — find it in any word-pack picker!`, 'success');
  };

  const startEdit = (pack: Pack) => {
    setEditId(pack.id);
    setName(pack.name);
    setEmoji(pack.emoji);
    setTone(pack.tone);
    setDescription(pack.description);
    setWordsText(pack.items.map((w) => w.text).join('\n'));
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    deleteCustomPack(target.id);
    if (editId === target.id) resetForm();
    setDeleteTarget(null);
    toast(`“${target.name}” deleted.`, 'default');
  };

  return (
    <main className="vault-page">
      <section className="vault-hero">
        <span className="eyebrow">
          <Sparkles size={15} /> The word vault
        </span>
        <h1>
          {BUILTIN_PACKS.length} packs. <span className="marker marker-coral">{TOTAL_BUILTIN_WORDS.toLocaleString()}+ words.</span> Zero small talk.
        </h1>
        <p>
          Every pack mixes Easy, Medium, and Hard words. Search the vault by pack name or by any word inside it, peek at
          the full list, and build custom decks for your own people.
        </p>
        <div className="vault-stats">
          <div>
            <strong>{BUILTIN_PACKS.length}</strong>
            <span>built-in packs</span>
          </div>
          <div>
            <strong>{TOTAL_BUILTIN_WORDS.toLocaleString()}</strong>
            <span>built-in words</span>
          </div>
          <div>
            <strong>{customPacks.length}</strong>
            <span>custom decks</span>
          </div>
          <div>
            <strong>{customPacks.reduce((n, p) => n + p.items.length, 0)}</strong>
            <span>custom words</span>
          </div>
        </div>
      </section>

      <section className="vault-toolbar-section">
        <div className="vault-toolbar">
          <div className="search-box vault-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search packs or any word — try “pineapple”, “charades”, “space”…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search the word vault"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} />
              </button>
            ) : null}
          </div>
          <button type="button" className={`adult-toggle vault-adult ${settings.showAdult ? 'on' : ''}`} onClick={toggleAdult}>
            {settings.showAdult ? <Unlock size={15} /> : <Lock size={15} />}
            {settings.showAdult ? '18+ pack visible' : 'Show 18+ pack'}
          </button>
          <button type="button" className="btn btn-ink" onClick={openBuilder}>
            <Plus size={17} /> Build a custom deck
          </button>
        </div>
        {query ? (
          <p className="vault-search-note">
            {visibleBuiltin.length} {visibleBuiltin.length === 1 ? 'pack matches' : 'packs match'} “{query}”
          </p>
        ) : null}
      </section>

      <section className="vault-grid-section">
        <div className="vault-grid">
          {visibleBuiltin.map((pack) => (
            <PackVaultCard
              key={pack.id}
              pack={pack}
              open={openPacks.has(pack.id)}
              onToggle={() => togglePackOpen(pack.id)}
            />
          ))}
        </div>
        {visibleBuiltin.length === 0 ? (
          <div className="vault-empty">
            <span>🕵️</span>
            <h3>No pack contains “{query}”</h3>
            <p>Try a shorter word, or clear the search to browse all {BUILTIN_PACKS.length} packs.</p>
            <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        ) : null}
        {!settings.showAdult ? (
          <p className="vault-adult-hint">
            <Lock size={14} /> One cheeky 18+ pack (“After Hours”) is hidden. Toggle “Show 18+ pack” above if you want
            it in the mix. It’s never included in the Daily Zinger.
          </p>
        ) : null}
      </section>

      <section className="custom-builder-section" id="custom-builder" ref={builderRef}>
        <div className="custom-builder-head">
          <div>
            <span className="section-kicker">Make it yours</span>
            <h2>
              Custom deck <span className="marker marker-lime">builder</span>
            </h2>
            <p>
              Inside jokes, coworker names, niche obsessions — if your group will laugh at it, it belongs here. Custom
              decks save on this device and show up in every setup’s pack picker.
            </p>
          </div>
          {customPacks.length > 0 ? (
            <span className="saved-count">
              <Check size={15} /> {customPacks.length} saved {customPacks.length === 1 ? 'deck' : 'decks'}
            </span>
          ) : null}
        </div>

        <div className="custom-builder-grid">
          <div className="builder-form">
            <div className="builder-form-head">
              <h3>{editId ? 'Edit your deck' : 'New custom deck'}</h3>
              {editId ? (
                <button type="button" className="mini-btn" onClick={resetForm}>
                  <X size={14} /> Cancel edit
                </button>
              ) : null}
            </div>

            <div className="builder-row builder-row-two">
              <div className="field-group">
                <label className="field-label" htmlFor="deck-name">
                  Deck name
                </label>
                <input
                  id="deck-name"
                  className="text-input"
                  type="text"
                  maxLength={28}
                  placeholder="e.g. Office Chaos"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="deck-emoji">
                  Emoji
                </label>
                <input
                  id="deck-emoji"
                  className="text-input emoji-input"
                  type="text"
                  maxLength={4}
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                />
              </div>
            </div>

            <div className="emoji-quick-row" aria-label="Pick an emoji">
              {EMOJI_CHOICES.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={emoji === e ? 'active' : ''}
                  onClick={() => setEmoji(e)}
                  aria-label={`Use ${e} as deck emoji`}
                >
                  {e}
                </button>
              ))}
            </div>

            <div className="field-group">
              <span className="field-label">Accent color</span>
              <div className="tone-row" role="group" aria-label="Accent color">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`tone-swatch ${tone === t ? 'active' : ''}`}
                    style={{ background: COLOR_HEX[t] }}
                    onClick={() => setTone(t)}
                    aria-label={`${t} accent`}
                    aria-pressed={tone === t}
                  >
                    {tone === t ? <Check size={16} strokeWidth={3.2} /> : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="deck-desc">
                Short description <span className="optional">optional</span>
              </label>
              <input
                id="deck-desc"
                className="text-input"
                type="text"
                maxLength={80}
                placeholder="What kind of chaos is this?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field-group">
              <div className="field-label-row">
                <label className="field-label" htmlFor="deck-words">
                  Words &amp; phrases
                </label>
                <span className={`word-counter ${previewWords.length >= 3 ? 'ok' : ''}`}>{previewWords.length}/120 words</span>
              </div>
              <textarea
                id="deck-words"
                className="words-textarea"
                rows={7}
                placeholder={'One word or phrase per line (commas work too)\nMonday stand-up\nCoffee machine\nDave from accounting\n“Per my last email”\n…'}
                value={wordsText}
                onChange={(e) => setWordsText(e.target.value)}
              />
              <p className="field-hint">At least 3 entries. Duplicates are removed automatically. Custom words always play, whatever difficulty is chosen.</p>
            </div>

            {previewWords.length > 0 ? (
              <div className="draft-preview">
                <span className="field-label">Preview</span>
                <div className="draft-chips">
                  {previewWords.slice(0, 16).map((w) => (
                    <span key={w} className="draft-chip">
                      {w}
                    </span>
                  ))}
                  {previewWords.length > 16 ? <span className="draft-chip more">+{previewWords.length - 16} more</span> : null}
                </div>
              </div>
            ) : null}

            <button type="button" className="btn btn-lime btn-lg btn-block" onClick={savePack} disabled={!canSave}>
              {editId ? (
                <>
                  <Check size={19} /> Save changes
                </>
              ) : (
                <>
                  <Plus size={19} strokeWidth={2.8} /> Save custom deck
                </>
              )}
            </button>
            {!canSave ? (
              <p className="field-hint builder-help">
                {name.trim().length === 0 ? 'Add a deck name' : 'Add at least 3 words or phrases'} to enable saving.
              </p>
            ) : null}
          </div>

          <div className="custom-list-panel">
            <div className="builder-form-head">
              <h3>Your custom decks</h3>
              <span className="saved-count muted">{customPacks.length} saved</span>
            </div>
            {customPacks.length === 0 ? (
              <div className="custom-empty">
                <span className="custom-empty-emoji">📦</span>
                <h4>No custom decks yet</h4>
                <p>Your saved decks will appear here, ready to edit or drop into any sprint, Classic game, or online room.</p>
              </div>
            ) : (
              <ul className="custom-pack-list">
                {customPacks.map((pack) => (
                  <li key={pack.id} className="custom-pack-row" style={{ '--pack-tone': COLOR_HEX[pack.tone] } as CSSProperties}>
                    <span className="custom-pack-emoji">{pack.emoji}</span>
                    <div className="custom-pack-copy">
                      <strong>{pack.name}</strong>
                      <span>{pack.description}</span>
                      <div className="custom-pack-chips">
                        {pack.items.slice(0, 5).map((w) => (
                          <span key={w.id}>{w.text}</span>
                        ))}
                        {pack.items.length > 5 ? <span>+{pack.items.length - 5}</span> : null}
                      </div>
                    </div>
                    <div className="custom-pack-actions">
                      <button type="button" className="icon-btn icon-btn-sm" onClick={() => startEdit(pack)} aria-label={`Edit ${pack.name}`}>
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm danger"
                        onClick={() => setDeleteTarget(pack)}
                        aria-label={`Delete ${pack.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="custom-tip">
              <Sparkles size={17} />
              <p>
                <b>Good custom clues are concrete and specific.</b> Use words your group knows but can’t say outright —
                “the coffee machine that’s always broken” beats “stuff”.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete “${deleteTarget?.name ?? ''}”?`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setDeleteTarget(null)}>
              Keep it
            </button>
            <button type="button" className="btn btn-coral" onClick={confirmDelete}>
              <Trash2 size={16} /> Delete deck
            </button>
          </>
        }
      >
        <p>This removes the custom deck from this device. Built-in packs and your stats aren’t affected.</p>
      </Modal>
    </main>
  );
}

function PackVaultCard({ pack, open, onToggle }: { pack: Pack; open: boolean; onToggle: () => void }) {
  const style = { '--pack-tone': COLOR_HEX[pack.tone] } as CSSProperties;
  return (
    <article className={`vault-card ${open ? 'open' : ''} ${pack.adult ? 'adult' : ''}`} style={style}>
      <div className="vault-card-head">
        <span className="vault-emoji" aria-hidden="true">
          {pack.emoji}
        </span>
        <div className="vault-card-copy">
          <div className="vault-card-title-row">
            <h3>{pack.name}</h3>
            {pack.adult ? <span className="pack-tag adult">18+</span> : null}
          </div>
          <p>{pack.description}</p>
        </div>
      </div>
      <div className="vault-card-meta">
        <span>{pack.items.length} words</span>
        <span className="vault-level-dots" aria-hidden="true">
          {(['1', '2', '3'] as const).map((lv) => (
            <i key={lv} style={{ opacity: pack.items.some((w) => String(w.level) === lv) ? 1 : 0.2 }} data-level={lv} />
          ))}
        </span>
        <button type="button" className="vault-peek-btn" onClick={onToggle} aria-expanded={open}>
          {open ? (
            <>
              <EyeOff size={15} /> Hide words <ChevronUp size={15} />
            </>
          ) : (
            <>
              <Eye size={15} /> Peek at words <ChevronDown size={15} />
            </>
          )}
        </button>
      </div>
      {open ? (
        <div className="vault-words">
          {pack.items.map((w) => (
            <span key={w.id} className={`vault-word level-${w.level}`} title={`${LEVEL_LABEL[w.level]}`}>
              {w.text}
            </span>
          ))}
        </div>
      ) : (
        <div className="vault-word-sample">{pack.items.slice(0, 4).map((w) => w.text).join(' · ')} · …</div>
      )}
    </article>
  );
}
