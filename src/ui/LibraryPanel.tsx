import { useMemo, useRef, useState } from 'react';
import type { CharacterConfig, Palette, PropId, SavedScene, Scene } from '../engine/types';
import { buildPalette } from '../engine/color';
import { SceneArt } from '../art/scene';
import { Character, DEFAULT_CHARACTER } from '../art/character';
import { Prop, PROP_DEFAULTS, PROP_LABELS } from '../art/props';
import { PRESETS, blankScene, type Preset } from '../library/scenes';
import { composeScene, matchPresets } from '../library/describe';
import { Icon } from './controls';

interface Props {
  p: Palette;
  saved: SavedScene[];
  currentSavedId: string | null;
  onOpen: (scene: Scene, savedId: string | null, colours?: string[]) => void;
  onAddPerson: (c: Partial<CharacterConfig>) => void;
  onAddProp: (id: PropId) => void;
  onDeleteSaved: (id: string) => void;
  onBackup: () => void;
  onRestore: (file: File) => void;
}

export const PEOPLE: { name: string; c: Partial<CharacterConfig> }[] = [
  { name: 'Adult', c: {} },
  { name: 'Woman', c: { hairStyle: 'long', skin: 's2', top: 'blouse', topColour: 'a1', bottom: 'skirt', expression: 'happy' } },
  { name: 'With hijab', c: { hijab: true, hijabColour: 'a2', skin: 's3', top: 'longsleeve', bottom: 'longskirt' } },
  { name: 'Older woman', c: { age: 'older', hairStyle: 'curlyshort', hairColour: 'grey', glasses: true, skin: 's1', top: 'blouse', topColour: 'a2', bottomColour: 'n3' } },
  { name: 'Older man', c: { age: 'older', hairStyle: 'balding', hairColour: 'white', skin: 's4', top: 'collar', topColour: 'beige', bottomColour: 'n4', stick: true } },
  { name: 'Child', c: { age: 'child', hairStyle: 'bun', skin: 's3', top: 'tee', topColour: 'a3', bottom: 'shorts', expression: 'happy' } },
  { name: 'Professional', c: { skin: 's5', hairStyle: 'side', top: 'blazer', topColour: 'n5', lanyard: true } },
  { name: 'Nurse', c: { skin: 's2', hairStyle: 'bun', top: 'tunic', topColour: 'a1', bottomColour: 'a1', lanyard: true } },
  { name: 'Wheelchair user', c: { skin: 's6', hairStyle: 'buzz', body: 'wheelchair', arms: 'lap', top: 'longsleeve', topColour: 'a2' } },
];

const PROP_ORDER: PropId[] = [
  'document', 'summary', 'speechWave', 'speech', 'mic', 'sparkle', 'certificate', 'signDoc', 'folder',
  'clipboard', 'shield', 'lock', 'calendar', 'chart', 'phoneBig', 'laptop', 'magnifier', 'clock',
  'heart', 'house', 'rocket', 'plant', 'table', 'chair', 'bush', 'cloud', 'arrow',
];

function Thumb({ scene, p }: { scene: Scene; p: Palette }) {
  return (
    <div className="thumb" style={{ aspectRatio: `${scene.width} / ${scene.height}` }}>
      <SceneArt scene={scene} p={p} />
    </div>
  );
}

function PersonThumb({ c, p }: { c: Partial<CharacterConfig>; p: Palette }) {
  const cfg = { ...DEFAULT_CHARACTER, ...c };
  return (
    <svg viewBox="-60 -330 140 340" className="mini" aria-hidden="true">
      <Character c={cfg} p={p} />
    </svg>
  );
}

function PropThumb({ id, p }: { id: PropId; p: Palette }) {
  const big = id === 'table' || id === 'phoneBig' || id === 'chair';
  return (
    <svg viewBox={big ? '-150 -245 300 260' : '-85 -175 170 185'} className="mini" aria-hidden="true">
      <Prop c={{ prop: id, ...PROP_DEFAULTS[id] }} p={p} />
    </svg>
  );
}

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

export function LibraryPanel({ p, saved, currentSavedId, onOpen, onAddPerson, onAddProp, onDeleteSaved, onBackup, onRestore }: Props) {
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const presetScenes = useMemo(() => new Map(PRESETS.map((pr) => [pr.id, pr.build()])), []);
  const q = query.trim();
  const composed = useMemo(() => (q.length >= 3 ? composeScene(q) : null), [q]);
  const matches: Preset[] = q ? matchPresets(q) : PRESETS;

  return (
    <div className="panel-scroll">
      <div className="search">
        <Icon name="search" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && composed) onOpen(composed, null);
            if (e.key === 'Escape') setQuery('');
          }}
          placeholder="Describe a scene or search"
          aria-label="Describe a scene or search the library"
        />
        {query && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
            <Icon name="close" size={14} />
          </button>
        )}
      </div>

      {q ? (
        <>
          <section className="section">
            <div className="section-head"><h2>From your words</h2></div>
            {composed ? (
              <button type="button" className="tile tile-wide" onClick={() => onOpen(composed, null)}>
                <Thumb scene={composed} p={p} />
                <span className="tile-name"><Icon name="wand" size={14} /> Build this scene</span>
              </button>
            ) : (
              <p className="hint">
                {q.length < 3 ? 'Keep typing…' : 'No people or objects matched. Try words like “nurse”, “older man”, “laptop”, “sitting at a table”.'}
              </p>
            )}
          </section>
          <section className="section">
            <div className="section-head"><h2>Matching scenes</h2></div>
            {matches.length ? (
              <div className="grid-2">
                {matches.map((pr) => (
                  <button key={pr.id} type="button" className="tile" onClick={() => onOpen(pr.build(), null)}>
                    <Thumb scene={presetScenes.get(pr.id)!} p={p} />
                    <span className="tile-name">{pr.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="hint">No ready-made scenes match. Build it from your words above, then adjust.</p>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="section">
            <div className="section-head">
              <h2>My scenes</h2>
              <div className="head-actions">
                {saved.length > 0 && (
                  <button type="button" className="text-btn" onClick={onBackup} title="Download all saved scenes as a file">Back up</button>
                )}
                <button type="button" className="text-btn" onClick={() => fileRef.current?.click()} title="Load scenes from a backup file">Restore</button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onRestore(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>
            {saved.length === 0 ? (
              <p className="hint">Scenes you save appear here. Unsaved work is lost when you close the tab.</p>
            ) : (
              <ul className="saved-list">
                {saved.map((s) => {
                  const sp = buildPalette(s.colours);
                  const isCurrent = s.scene.id === currentSavedId;
                  return (
                    <li key={s.scene.id} className={isCurrent ? 'saved current' : 'saved'}>
                      <button type="button" className="saved-open" onClick={() => onOpen(s.scene, s.scene.id, s.colours)}>
                        <div className="saved-thumb"><SceneArt scene={s.scene} p={sp} /></div>
                        <span className="saved-text">
                          <span className="saved-name">{s.scene.name}</span>
                          <span className="saved-meta">{isCurrent ? 'Open now' : ago(s.savedAt)}</span>
                        </span>
                      </button>
                      {confirmDelete === s.scene.id ? (
                        <span className="confirm">
                          <button type="button" className="text-btn danger" onClick={() => { onDeleteSaved(s.scene.id); setConfirmDelete(null); }}>Delete</button>
                          <button type="button" className="text-btn" onClick={() => setConfirmDelete(null)}>Keep</button>
                        </span>
                      ) : (
                        <button type="button" className="icon-btn saved-del" aria-label={`Delete ${s.scene.name}`} title="Delete" onClick={() => setConfirmDelete(s.scene.id)}>
                          <Icon name="trash" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="section">
            <div className="section-head"><h2>Scenes</h2></div>
            <div className="grid-2">
              <button type="button" className="tile" onClick={() => onOpen(blankScene(), null)}>
                <div className="thumb thumb-blank" style={{ aspectRatio: '4 / 3' }}><Icon name="plus" size={18} /></div>
                <span className="tile-name">Blank canvas</span>
              </button>
              {PRESETS.map((pr) => (
                <button key={pr.id} type="button" className="tile" onClick={() => onOpen(pr.build(), null)}>
                  <Thumb scene={presetScenes.get(pr.id)!} p={p} />
                  <span className="tile-name">{pr.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head"><h2>People</h2></div>
            <div className="grid-3">
              {PEOPLE.map((pp) => (
                <button key={pp.name} type="button" className="tile tile-small" onClick={() => onAddPerson(pp.c)} title={`Add ${pp.name.toLowerCase()}`}>
                  <PersonThumb c={pp.c} p={p} />
                  <span className="tile-name">{pp.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head"><h2>Objects</h2></div>
            <div className="grid-3">
              {PROP_ORDER.map((id) => (
                <button key={id} type="button" className="tile tile-small" onClick={() => onAddProp(id)} title={`Add ${PROP_LABELS[id].toLowerCase()}`}>
                  <PropThumb id={id} p={p} />
                  <span className="tile-name">{PROP_LABELS[id]}</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
