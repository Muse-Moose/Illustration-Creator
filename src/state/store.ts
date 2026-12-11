import { useCallback, useReducer } from 'react';
import type { Item, SavedScene, Scene } from '../engine/types';
import { DEFAULT_COLOURS } from '../engine/color';

interface Snapshot { scene: Scene; colours: string[] }

export interface State {
  scene: Scene;
  colours: string[];
  selectedId: string | null;
  /** id of this scene in "My scenes", once saved */
  savedId: string | null;
  dirty: boolean;
  past: Snapshot[];
  future: Snapshot[];
}

type Action =
  | { type: 'change'; scene?: Scene; colours?: string[]; history: boolean }
  | { type: 'checkpoint' }
  | { type: 'load'; scene: Scene; colours?: string[]; savedId: string | null }
  | { type: 'select'; id: string | null }
  | { type: 'saved' }
  | { type: 'undo' }
  | { type: 'redo' };

const LIMIT = 80;

function reducer(s: State, a: Action): State {
  const snap: Snapshot = { scene: s.scene, colours: s.colours };
  switch (a.type) {
    case 'change':
      return {
        ...s,
        scene: a.scene ?? s.scene,
        colours: a.colours ?? s.colours,
        dirty: true,
        past: a.history ? [...s.past, snap].slice(-LIMIT) : s.past,
        future: a.history ? [] : s.future,
      };
    case 'checkpoint':
      return { ...s, past: [...s.past, snap].slice(-LIMIT), future: [] };
    case 'load':
      return {
        ...s,
        scene: a.scene,
        colours: a.colours ?? s.colours,
        savedId: a.savedId,
        selectedId: null,
        dirty: false,
        past: [...s.past, snap].slice(-LIMIT),
        future: [],
      };
    case 'select':
      return { ...s, selectedId: a.id };
    case 'saved':
      return { ...s, savedId: s.scene.id, dirty: false };
    case 'undo': {
      const prev = s.past[s.past.length - 1];
      if (!prev) return s;
      return { ...s, ...prev, past: s.past.slice(0, -1), future: [snap, ...s.future], dirty: true, selectedId: keepSel(prev.scene, s.selectedId) };
    }
    case 'redo': {
      const next = s.future[0];
      if (!next) return s;
      return { ...s, ...next, future: s.future.slice(1), past: [...s.past, snap], dirty: true, selectedId: keepSel(next.scene, s.selectedId) };
    }
  }
}

const keepSel = (scene: Scene, id: string | null) => (id && scene.items.some((i) => i.id === id) ? id : null);

export function useEditor(initial: Scene) {
  const [state, dispatch] = useReducer(reducer, {
    scene: initial,
    colours: DEFAULT_COLOURS,
    selectedId: null,
    savedId: null,
    dirty: false,
    past: [],
    future: [],
  });

  const setScene = useCallback((scene: Scene, history = true) => dispatch({ type: 'change', scene, history }), []);
  const setColours = useCallback((colours: string[], history = true) => dispatch({ type: 'change', colours, history }), []);
  const checkpoint = useCallback(() => dispatch({ type: 'checkpoint' }), []);
  const load = useCallback((scene: Scene, savedId: string | null, colours?: string[]) => dispatch({ type: 'load', scene, savedId, colours }), []);
  const select = useCallback((id: string | null) => dispatch({ type: 'select', id }), []);
  const markSaved = useCallback(() => dispatch({ type: 'saved' }), []);
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);

  return { state, setScene, setColours, checkpoint, load, select, markSaved, undo, redo };
}

export function updateItem(scene: Scene, id: string, fn: (it: Item) => Item): Scene {
  return { ...scene, items: scene.items.map((it) => (it.id === id ? fn(it) : it)) };
}

// ---- Saved scenes (browser storage) -------------------------------------------

const KEY = 'illustration-creator.scenes.v1';

export function readSaved(): SavedScene[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as SavedScene[]) : [];
    return Array.isArray(list) ? list.sort((a, b) => b.savedAt - a.savedAt) : [];
  } catch {
    return [];
  }
}

export function writeSaved(list: SavedScene[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function isSavedSceneList(v: unknown): v is SavedScene[] {
  return Array.isArray(v) && v.every((s) => s && typeof s === 'object' && 'scene' in s && Array.isArray((s as SavedScene).scene?.items));
}
