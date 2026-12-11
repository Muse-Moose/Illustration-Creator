import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CharacterConfig, Item, PropId, SavedScene, Scene } from './engine/types';
import { buildPalette } from './engine/color';
import { PRESETS, cloneScene, person, thing, uid } from './library/scenes';
import { isSavedSceneList, readSaved, updateItem, useEditor, writeSaved } from './state/store';
import { download } from './state/export';
import { Canvas } from './ui/Canvas';
import { LibraryPanel } from './ui/LibraryPanel';
import { OptionsPanel } from './ui/OptionsPanel';
import { ExportMenu } from './ui/ExportMenu';
import { Icon, IconButton } from './ui/controls';

type Toast = { id: number; msg: string; tone?: 'error' };

export default function App() {
  const { state, setScene, setColours, checkpoint, load, select, markSaved, undo, redo } = useEditor(PRESETS[0].build());
  const { scene, colours, selectedId, dirty, savedId } = state;
  const p = useMemo(() => buildPalette(colours), [colours]);
  const [saved, setSaved] = useState<SavedScene[]>(() => readSaved());
  const wide = () => window.innerWidth > 960;
  const [leftOpen, setLeftOpen] = useState(wide);
  const [rightOpen, setRightOpen] = useState(wide);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number>(0);
  const selected = scene.items.find((i) => i.id === selectedId) ?? null;

  const notify = useCallback((msg: string, tone?: 'error') => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), tone === 'error' ? 6000 : 3200);
  }, []);

  // Warn before closing with unsaved changes.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // ---- Actions ------------------------------------------------------------------

  const save = useCallback(() => {
    const entry: SavedScene = { scene, colours, savedAt: Date.now() };
    const next = [entry, ...saved.filter((s) => s.scene.id !== scene.id)];
    try {
      writeSaved(next);
      setSaved(next);
      markSaved();
      notify(`Saved “${scene.name}” to My scenes.`);
    } catch {
      notify('Couldn’t save: browser storage is full or blocked. Use Back up to keep a file copy.', 'error');
    }
  }, [scene, colours, saved, markSaved, notify]);

  const open = useCallback((s: Scene, fromSavedId: string | null, cols?: string[]) => {
    const wasDirty = dirty;
    load(fromSavedId ? s : cloneScene(s), fromSavedId, cols);
    notify(wasDirty ? `Opened “${s.name}”. Press ⌘Z to get your unsaved scene back.` : `Opened “${s.name}”.`);
  }, [dirty, load, notify]);

  const addItem = useCallback((it: Item) => {
    setScene({ ...scene, items: [...scene.items, it] });
    select(it.id);
  }, [scene, setScene, select]);

  const centre = (): [number, number] => [scene.width / 2 + (Math.random() - 0.5) * 60, scene.height * 0.92];

  const addPerson = (c: Partial<CharacterConfig>) => {
    const [x, y] = centre();
    addItem(person(Math.round(x), Math.round(y), c, Math.min(1, scene.height / 640)));
  };
  const addProp = (id: PropId) => {
    const [x, y] = centre();
    const floating = ['sparkle', 'heart', 'speech', 'speechWave', 'cloud', 'arrow'].includes(id);
    addItem(thing(id, Math.round(x), Math.round(floating ? scene.height * 0.4 : y), 1));
  };

  const changeItem = (it: Item) => setScene(updateItem(scene, it.id, () => it));

  const withSelected = useCallback((fn: (items: Item[], index: number) => Item[] | null) => {
    if (!selectedId) return;
    const i = scene.items.findIndex((it) => it.id === selectedId);
    if (i < 0) return;
    const items = fn([...scene.items], i);
    if (items) setScene({ ...scene, items });
  }, [scene, selectedId, setScene]);

  const flip = useCallback(() => withSelected((items, i) => { items[i] = { ...items[i], flip: !items[i].flip }; return items; }), [withSelected]);
  const forward = useCallback(() => withSelected((items, i) => { if (i === items.length - 1) return null; [items[i], items[i + 1]] = [items[i + 1], items[i]]; return items; }), [withSelected]);
  const backward = useCallback(() => withSelected((items, i) => { if (i === 0) return null; [items[i], items[i - 1]] = [items[i - 1], items[i]]; return items; }), [withSelected]);
  const remove = useCallback(() => { withSelected((items, i) => { items.splice(i, 1); return items; }); select(null); }, [withSelected, select]);
  const duplicate = useCallback(() => {
    if (!selected) return;
    const copy = { ...selected, id: uid(), x: selected.x + 30, y: selected.y } as Item;
    setScene({ ...scene, items: [...scene.items, copy] });
    select(copy.id);
  }, [selected, scene, setScene, select]);
  const nudge = useCallback((dx: number, dy: number) => withSelected((items, i) => { items[i] = { ...items[i], x: items[i].x + dx, y: items[i].y + dy }; return items; }), [withSelected]);

  // ---- Keyboard -------------------------------------------------------------------

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.closest('input, textarea, select, [contenteditable]');
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); save(); return; }
      if (typing) return;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if (!selectedId) return;
      const step = e.shiftKey ? 10 : 1;
      switch (e.key) {
        case 'Backspace': case 'Delete': e.preventDefault(); remove(); break;
        case 'Escape': select(null); break;
        case 'ArrowLeft': e.preventDefault(); nudge(-step, 0); break;
        case 'ArrowRight': e.preventDefault(); nudge(step, 0); break;
        case 'ArrowUp': e.preventDefault(); nudge(0, -step); break;
        case 'ArrowDown': e.preventDefault(); nudge(0, step); break;
        case ']': forward(); break;
        case '[': backward(); break;
        case 'f': case 'F': if (!mod) flip(); break;
        case 'd': case 'D': if (mod) { e.preventDefault(); duplicate(); } break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save, undo, redo, selectedId, remove, select, nudge, forward, backward, flip, duplicate]);

  // ---- Saved scenes -------------------------------------------------------------------

  const deleteSaved = (id: string) => {
    const next = saved.filter((s) => s.scene.id !== id);
    writeSaved(next);
    setSaved(next);
    notify('Deleted from My scenes.');
  };

  const backup = () => {
    const date = new Date().toISOString().slice(0, 10);
    download(new Blob([JSON.stringify(saved, null, 2)], { type: 'application/json' }), `illustration-creator-backup-${date}.json`);
    notify(`Downloaded a backup of ${saved.length} scene${saved.length === 1 ? '' : 's'}.`);
  };

  const restore = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (!isSavedSceneList(data)) throw new Error('not a backup file');
      const byId = new Map(saved.map((s) => [s.scene.id, s]));
      data.forEach((s) => byId.set(s.scene.id, s));
      const next = [...byId.values()].sort((a, b) => b.savedAt - a.savedAt);
      writeSaved(next);
      setSaved(next);
      notify(`Restored ${data.length} scene${data.length === 1 ? '' : 's'}.`);
    } catch (err) {
      notify(`Couldn’t restore that file (${(err as Error).message}). Choose a backup made with Back up.`, 'error');
    }
  };

  return (
    <div className={`app ${leftOpen ? '' : 'no-left'} ${rightOpen ? '' : 'no-right'}`}>
      <header className="topbar">
        <div className="topbar-left">
          <IconButton icon="panelLeft" label={leftOpen ? 'Hide library' : 'Show library'} pressed={leftOpen} onClick={() => setLeftOpen((o) => !o)} />
          <span className="brand">Illustration Creator</span>
          <span className="divider" aria-hidden="true" />
          <input
            className="scene-name"
            value={scene.name}
            onChange={(e) => setScene({ ...scene, name: e.target.value }, false)}
            onFocus={checkpoint}
            aria-label="Scene name"
            spellCheck={false}
          />
          <span className={dirty ? 'save-state unsaved' : 'save-state'}>
            {dirty ? 'Unsaved changes' : savedId ? 'Saved' : ''}
          </span>
        </div>
        <div className="topbar-right">
          <IconButton icon="undo" label="Undo (⌘Z)" onClick={undo} disabled={!state.past.length} />
          <IconButton icon="redo" label="Redo (⇧⌘Z)" onClick={redo} disabled={!state.future.length} />
          <button type="button" className="btn btn-primary" onClick={save} title="Save to My scenes (⌘S)">
            <Icon name="check" /> Save
          </button>
          <ExportMenu scene={scene} p={p} notify={notify} />
          <IconButton icon="panelRight" label={rightOpen ? 'Hide options' : 'Show options'} pressed={rightOpen} onClick={() => setRightOpen((o) => !o)} />
        </div>
      </header>

      <main className="stage" onPointerDown={(e) => { if (e.target === e.currentTarget) select(null); }}>
        <div className="artboard-wrap" style={{ aspectRatio: `${scene.width} / ${scene.height}`, width: `min(100%, calc((100dvh - 150px) * ${scene.width / scene.height}))` }}>
          <Canvas
            scene={scene}
            p={p}
            selectedId={selectedId}
            onSelect={select}
            onGestureStart={checkpoint}
            onLiveChange={(s) => setScene(s, false)}
          />
        </div>
        <div className="stage-meta">
          {scene.items.length === 0
            ? 'Empty canvas. Add people and objects from the library, or describe a scene in the search box.'
            : `${scene.width} × ${scene.height}`}
        </div>
      </main>

      {leftOpen && (
        <aside className="panel panel-left" aria-label="Library">
          <LibraryPanel
            p={p}
            saved={saved}
            currentSavedId={savedId}
            onOpen={open}
            onAddPerson={addPerson}
            onAddProp={addProp}
            onDeleteSaved={deleteSaved}
            onBackup={backup}
            onRestore={restore}
          />
        </aside>
      )}


      {rightOpen && (
        <aside className="panel panel-right" aria-label="Options">
          <OptionsPanel
            p={p}
            colours={colours}
            onColours={(c, history = true) => setColours(c, history)}
            onColoursStart={checkpoint}
            scene={scene}
            onScene={setScene}
            selected={selected}
            onItem={changeItem}
            onFlip={flip}
            onForward={forward}
            onBackward={backward}
            onDuplicate={duplicate}
            onDelete={remove}
          />
        </aside>
      )}

      <div className="toast-region" role="status" aria-live="polite">
        {toast && <div key={toast.id} className={toast.tone === 'error' ? 'toast error' : 'toast'}>{toast.msg}</div>}
      </div>
    </div>
  );
}
