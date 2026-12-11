import type { CharacterConfig, Item, PropConfig, PropId, Scene } from '../engine/types';
import { DEFAULT_CHARACTER } from '../art/character';
import { PROP_DEFAULTS } from '../art/props';

export const uid = () => Math.random().toString(36).slice(2, 10);

export const person = (x: number, y: number, o: Partial<CharacterConfig> = {}, scale = 1, flip = false): Item => ({
  id: uid(), kind: 'character', x, y, scale, flip, character: { ...DEFAULT_CHARACTER, ...o },
});

export const thing = (prop: PropId, x: number, y: number, scale = 1, o: Partial<PropConfig> = {}, flip = false): Item => ({
  id: uid(), kind: 'prop', x, y, scale, flip, prop: { prop, ...PROP_DEFAULTS[prop], ...o },
});

export interface Preset {
  id: string;
  name: string;
  tags: string[];
  build: () => Scene;
}

const scene = (_preset: string, name: string, items: Item[], extra: Partial<Scene> = {}): Scene => ({
  id: uid(), name, width: 800, height: 600, backdrop: 'blob', backdropColour: 'a1Soft', items, ...extra,
});

// People used across scenes ----------------------------------------------------

const socialWorker: Partial<CharacterConfig> = {
  hijab: true, hijabColour: 'a1', skin: 's3', top: 'longsleeve', topColour: 'n5', bottom: 'longskirt',
  bottomColour: 'n2', lanyard: true, holdColour: 'a2', expression: 'smile',
};
const olderClient: Partial<CharacterConfig> = {
  age: 'older', hairStyle: 'curlyshort', hairColour: 'grey', glasses: true, skin: 's2', top: 'blouse',
  topColour: 'a2', bottom: 'trousers', bottomColour: 'n3', expression: 'talking',
};
const olderMan: Partial<CharacterConfig> = {
  age: 'older', hairStyle: 'balding', hairColour: 'white', skin: 's4', top: 'collar', topColour: 'beige',
  bottom: 'trousers', bottomColour: 'n4', expression: 'smile', glasses: true,
};

export const PRESETS: Preset[] = [
  {
    id: 'case-conversation',
    name: 'Case conversation',
    tags: ['social worker', 'client', 'conversation', 'talking', 'interview', 'transcription', 'recording', 'microphone', 'older', 'elderly', 'senior', 'meeting', 'counselling', 'hijab', 'sitting', 'table', 'ai'],
    build: () =>
      scene('case-conversation', 'Case conversation', [
        thing('chair', 190, 548),
        person(190, 548, { ...socialWorker, body: 'sit', arms: 'hold', holding: 'tablet' }),
        thing('chair', 610, 548, 1, {}, true),
        person(610, 548, { ...olderClient, body: 'sit', arms: 'talk' }, 1, true),
        thing('table', 400, 548, 1.08),
        thing('mic', 400, 427, 0.9),
        thing('speechWave', 520, 196, 0.85, {}, true),
        thing('sparkle', 236, 168, 0.55),
      ]),
  },
  {
    id: 'speech-to-summary',
    name: 'Speech to summary',
    tags: ['transcription', 'ai', 'summary', 'speech', 'voice', 'notes', 'documentation', 'record', 'talking', 'microphone', 'case notes', 'automation'],
    build: () =>
      scene('speech-to-summary', 'Speech to summary', [
        thing('bush', 120, 560, 0.9, { colour: 'n1' }),
        person(190, 560, { skin: 's5', hairStyle: 'side', top: 'collar', topColour: 'a1', expression: 'talking', arms: 'talk' }),
        thing('speechWave', 330, 236, 0.9, {}, true),
        thing('arrow', 470, 330, 0.9),
        thing('summary', 620, 520, 1.35),
        thing('bush', 700, 560, 0.7, { colour: 'n1' }),
      ], { backdrop: 'ground', backdropColour: 'n1' }),
  },
  {
    id: 'planning-ahead',
    name: 'Planning ahead together',
    tags: ['lpa', 'lasting power of attorney', 'family', 'older', 'elderly', 'parent', 'daughter', 'son', 'document', 'legal', 'planning', 'certificate', 'donor', 'trust', 'care'],
    build: () =>
      scene('planning-ahead', 'Planning ahead together', [
        thing('shield', 140, 300, 0.7),
        person(300, 560, { ...olderMan, stick: true, arms: 'down' }),
        person(450, 560, { hairStyle: 'long', hairColour: 'black', skin: 's4', top: 'blouse', topColour: 'a1', bottom: 'trousers', bottomColour: 'n2', arms: 'hold', holding: 'document', holdColour: 'a2', expression: 'happy' }, 1, true),
        thing('certificate', 650, 560, 0.95),
        thing('heart', 610, 300, 0.4),
      ], { backdrop: 'arch' }),
  },
  {
    id: 'deputyship-support',
    name: 'Care and support at home',
    tags: ['deputyship', 'deputy', 'carer', 'caregiver', 'wheelchair', 'older', 'elderly', 'home', 'support', 'disability', 'care', 'family', 'house'],
    build: () =>
      scene('deputyship-support', 'Care and support at home', [
        thing('house', 640, 470, 1.1),
        thing('plant', 110, 560, 0.85),
        person(270, 560, { ...olderClient, body: 'wheelchair', arms: 'lap', expression: 'smile', topColour: 'a3' }),
        person(460, 560, { skin: 's2', hairStyle: 'bun', top: 'longsleeve', topColour: 'a1', arms: 'hold', holding: 'phone', holdColour: 'n5', expression: 'smile' }, 1, true),
        thing('bush', 560, 565, 0.8, { colour: 'n1' }),
      ], { backdrop: 'ground', backdropColour: 'n1' }),
  },
  {
    id: 'laptop-work',
    name: 'Working at a laptop',
    tags: ['work', 'laptop', 'computer', 'office', 'typing', 'desk', 'remote', 'focus', 'sitting', 'table', 'email'],
    build: () =>
      scene('laptop-work', 'Working at a laptop', [
        thing('chair', 330, 540),
        person(330, 540, { skin: 's2', hairStyle: 'ponytail', glasses: true, top: 'tee', topColour: 'a1', body: 'sit', arms: 'type', expression: 'smile' }),
        thing('table', 470, 540, 1.05),
        thing('laptop', 415, 422, 1, {}, true),
        thing('plant', 560, 422, 0.6),
      ], { backdrop: 'circle' }),
  },
  {
    id: 'presentation',
    name: 'Sharing results',
    tags: ['presentation', 'present', 'meeting', 'team', 'chart', 'results', 'data', 'report', 'growth', 'office', 'colleagues'],
    build: () =>
      scene('presentation', 'Sharing results', [
        person(230, 560, { skin: 's4', hairStyle: 'short', top: 'blazer', topColour: 'n5', arms: 'present', expression: 'happy' }),
        thing('chart', 470, 360, 1.5),
        person(660, 560, { skin: 's1', hairStyle: 'long', hairColour: 'brown', top: 'tee', topColour: 'a2', bottom: 'skirt', bottomColour: 'n4', expression: 'smile' }, 1, true),
      ], { backdrop: 'blob', backdropColour: 'a2Soft' }),
  },
  {
    id: 'welcome',
    name: 'Welcome on mobile',
    tags: ['welcome', 'hello', 'phone', 'mobile', 'app', 'onboarding', 'wave', 'greeting', 'sign up'],
    build: () =>
      scene('welcome', 'Welcome on mobile', [
        thing('phoneBig', 470, 560, 1.7),
        person(280, 560, { skin: 's3', hairStyle: 'curly', top: 'tee', topColour: 'a3', arms: 'wave', expression: 'happy' }),
        thing('plant', 640, 560, 0.9),
        thing('sparkle', 640, 200, 0.5),
      ], { backdrop: 'circle', backdropColour: 'a3Soft' }),
  },
  {
    id: 'secure-records',
    name: 'Safe and secure records',
    tags: ['security', 'secure', 'privacy', 'data', 'protection', 'lock', 'shield', 'records', 'documents', 'safe', 'trust'],
    build: () =>
      scene('secure-records', 'Safe and secure records', [
        thing('folder', 300, 480, 1.4),
        thing('shield', 470, 420, 1.5),
        thing('lock', 590, 500, 0.9),
        thing('sparkle', 240, 220, 0.5),
      ], { backdrop: 'blob', backdropColour: 'a1Soft' }),
  },
];

export const blankScene = (): Scene => ({
  id: uid(), name: 'Untitled scene', width: 800, height: 600, backdrop: 'blob', backdropColour: 'a1Soft', items: [],
});

/** A fresh copy of a scene with new ids, so edits never touch the source. */
export function cloneScene(s: Scene, newId = true): Scene {
  return {
    ...s,
    id: newId ? uid() : s.id,
    items: s.items.map((it) => ({ ...it, id: uid() }) as Item),
  };
}
