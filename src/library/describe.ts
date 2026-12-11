// "Describe it" without AI: match words to tagged scenes, and compose a new
// scene from tagged people, actions and objects.
import { isSeated } from '../engine/pose';
import type { CharacterConfig, Item, PropId, Scene } from '../engine/types';
import { PRESETS, person, thing, uid, type Preset } from './scenes';

const has = (text: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}`, 'i').test(text));

export function matchPresets(text: string): Preset[] {
  const t = text.toLowerCase().trim();
  if (!t) return PRESETS;
  const words = t.split(/[^a-z]+/).filter((w) => w.length > 2);
  const scored = PRESETS.map((p) => {
    let score = 0;
    for (const tag of p.tags) if (t.includes(tag)) score += tag.includes(' ') ? 3 : 2;
    for (const w of words) {
      if (p.name.toLowerCase().includes(w)) score += 1;
      if (p.tags.some((tag) => tag.startsWith(w) || w.startsWith(tag))) score += 1;
    }
    return { p, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.p);
}

// People ---------------------------------------------------------------------------

interface Role { words: string[]; config: Partial<CharacterConfig> }

const ROLES: Role[] = [
  { words: ['social worker', 'case worker', 'caseworker', 'counsellor', 'counselor', 'officer'], config: { lanyard: true, top: 'longsleeve', topColour: 'n5', hairStyle: 'bun', skin: 's3', holdColour: 'a2' } },
  { words: ['nurse'], config: { top: 'tunic', topColour: 'a1', bottomColour: 'a1', lanyard: true, hairStyle: 'bun', skin: 's2' } },
  { words: ['doctor', 'clinician'], config: { top: 'collar', topColour: 'paper', lanyard: true, glasses: true, hairStyle: 'side', skin: 's2' } },
  { words: ['grandmother', 'grandma', 'older woman', 'elderly woman', 'aunty', 'auntie', 'mother'], config: { age: 'older', hairStyle: 'curlyshort', hairColour: 'grey', top: 'blouse', topColour: 'a2', glasses: true, skin: 's2' } },
  { words: ['grandfather', 'grandpa', 'older man', 'elderly man', 'uncle', 'father'], config: { age: 'older', hairStyle: 'balding', hairColour: 'white', top: 'collar', topColour: 'beige', skin: 's4' } },
  { words: ['older', 'elderly', 'senior', 'retiree', 'client', 'patient', 'donor', 'parent'], config: { age: 'older', hairStyle: 'curlyshort', hairColour: 'grey', top: 'blouse', topColour: 'a2', glasses: true, skin: 's1' } },
  { words: ['child', 'kid', 'boy', 'girl', 'student'], config: { age: 'child', hairStyle: 'bun', top: 'tee', topColour: 'a3', bottom: 'shorts', skin: 's3' } },
  { words: ['carer', 'caregiver', 'daughter', 'son', 'family', 'deputy', 'attorney'], config: { hairStyle: 'long', top: 'longsleeve', topColour: 'a1', skin: 's4' } },
  { words: ['woman', 'lady'], config: { hairStyle: 'long', top: 'blouse', topColour: 'a1', bottom: 'skirt', skin: 's2' } },
  { words: ['man', 'guy'], config: { hairStyle: 'short', top: 'tee', topColour: 'n5', skin: 's4' } },
  { words: ['designer', 'worker', 'colleague', 'team', 'person', 'someone', 'user', 'staff'], config: { hairStyle: 'side', top: 'tee', topColour: 'a1', skin: 's3' } },
];

function findPeople(t: string): Partial<CharacterConfig>[] {
  const found: { at: number; config: Partial<CharacterConfig> }[] = [];
  const taken: [number, number][] = [];
  for (const role of ROLES) {
    for (const w of role.words) {
      const re = new RegExp(`\\b${w}s?\\b`, 'gi');
      let m: RegExpExecArray | null;
      while ((m = re.exec(t))) {
        const s = m.index, e = s + m[0].length;
        if (taken.some(([a, b]) => s < b && e > a)) continue;
        taken.push([s, e]);
        const plural = m[0].toLowerCase().endsWith('s') && !w.endsWith('s');
        found.push({ at: s, config: role.config });
        if (plural || w === 'team' || w === 'family') found.push({ at: s + 0.5, config: { ...role.config, skin: 's5', hairStyle: 'curly' } });
      }
    }
  }
  const people = found.sort((a, b) => a.at - b.at).map((f) => ({ ...f.config }));
  if (/\b(two|couple|pair|both)\b/i.test(t) && people.length < 2) people.push({ hairStyle: 'long', skin: 's2', topColour: 'a2' });
  if (/\b(three|group|team)\b/i.test(t) && people.length < 3) {
    while (people.length < 3) people.push({ hairStyle: people.length % 2 ? 'curly' : 'long', skin: people.length % 2 ? 's5' : 's2', topColour: people.length % 2 ? 'a2' : 'a3' });
  }
  if (has(t, ['hijab', 'muslim', 'tudung'])) (people[0] ??= {}).hijab = true;
  if (has(t, ['wheelchair'])) (people.find((p) => p.age === 'older') ?? (people[0] ??= {})).body = 'wheelchair';
  if (has(t, ['walking stick', 'cane', 'stick'])) (people.find((p) => p.age === 'older') ?? (people[0] ??= {})).stick = true;
  if (has(t, ['glasses', 'spectacles'])) (people[0] ??= {}).glasses = true;
  return people.slice(0, 4);
}

// Objects ---------------------------------------------------------------------------

const PROP_WORDS: [PropId, string[]][] = [
  ['mic', ['microphone', 'mic\\b', 'recording', 'recorder', 'podcast']],
  ['speechWave', ['voice', 'speech', 'audio', 'transcri', 'listen']],
  ['summary', ['summar', 'notes', 'documentation', 'minutes', 'report']],
  ['sparkle', ['\\bai\\b', 'magic', 'sparkle', 'smart', 'automat']],
  ['shield', ['secur', 'protect', 'shield', 'safe']],
  ['lock', ['lock', 'privacy', 'private', 'password']],
  ['calendar', ['calendar', 'appointment', 'schedul', 'booking', 'shift', 'date']],
  ['chart', ['chart', 'data', 'result', 'growth', 'analytics', 'dashboard']],
  ['house', ['home', 'house']],
  ['rocket', ['launch', 'rocket']],
  ['clipboard', ['checklist', 'tasks', 'clipboard', 'to-do', 'todo']],
  ['folder', ['case file', 'folder', 'records', 'files']],
  ['magnifier', ['search', 'find', 'magnif', 'research']],
  ['certificate', ['certificate', '\\blpa\\b', 'power of attorney', 'approved', 'registration', 'award']],
  ['signDoc', ['sign', 'signature']],
  ['document', ['document', '\\bform\\b', 'letter', 'paper', 'application']],
  ['heart', ['care', 'love', 'heart', 'support', 'kind']],
  ['clock', ['time', 'clock', 'wait', 'deadline']],
  ['phoneBig', ['\\bapp\\b', 'mobile app', 'screen', 'website']],
  ['laptop', ['laptop', 'computer', 'typing', 'online']],
  ['plant', ['plant', 'office']],
  ['speech', ['chat', 'message', 'conversation', 'talk']],
];

const FLOATING: PropId[] = ['sparkle', 'heart', 'speech', 'speechWave', 'cloud'];
const ON_TABLE: PropId[] = ['mic', 'laptop', 'document', 'signDoc', 'summary', 'plant', 'clipboard'];

export function composeScene(text: string): Scene | null {
  const t = text.toLowerCase().trim();
  if (t.length < 3) return null;

  const people = findPeople(t);
  const seated = has(t, ['sit', 'seated', 'table', 'desk', 'interview', 'meeting', 'consult', 'conversation', 'counsel']);
  const talking = has(t, ['talk', 'speak', 'conversation', 'explain', 'interview', 'discuss', 'chat', 'consult']);
  const holdWhat = has(t, ['tablet', 'ipad']) ? 'tablet' : has(t, ['phone', 'mobile']) ? 'phone' : has(t, ['reading', 'holding a document', 'form']) ? 'document' : null;

  let props: PropId[] = PROP_WORDS.filter(([, words]) => words.some((w) => new RegExp(w.startsWith('\\b') ? w : `\\b${w}`, 'i').test(t))).map(([id]) => id);
  if (talking && people.length >= 2) props = [...props.filter((p) => p !== 'speech'), 'speech' as PropId];
  if (holdWhat === 'document') props = props.filter((p) => p !== 'document');
  if (has(t, ['typing', 'laptop', 'computer']) && people.length) people[0].arms = 'type';
  props = [...new Set(props)].slice(0, 5);

  if (!people.length && !props.length) return null;

  // Poses
  people.forEach((p, i) => {
    if (p.body !== 'wheelchair') p.body = seated && people.length <= 2 ? 'sit' : p.body ?? 'stand';
    if (!p.arms) {
      if (holdWhat && i === 0) { p.arms = 'hold'; p.holding = holdWhat; }
      else if (talking && i === people.length - 1) p.arms = 'talk';
      else if (has(t, ['wave', 'hello', 'welcome', 'greet'])) p.arms = 'wave';
      else if (has(t, ['present', 'pitch', 'show', 'point'])) p.arms = i === 0 ? 'present' : 'down';
      else if (has(t, ['celebrat', 'cheer', 'excited', 'success', 'win'])) p.arms = 'cheer';
      else if (has(t, ['think', 'wonder', 'consider', 'confus', 'decid'])) p.arms = 'think';
      else if (has(t, ['wait', 'impatient', 'frustrat', 'annoy'])) p.arms = 'cross';
      else p.arms = isSeated(p.body ?? 'stand') ? 'lap' : 'down';
    }
    p.expression = talking && i === people.length - 1 ? 'talking' : has(t, ['worried', 'stress', 'anxious', 'confused']) ? 'worried' : has(t, ['think', 'idea', 'plan']) ? 'thinking' : 'smile';
  });

  const W = 800, H = 600, floor = 556;
  const items: Item[] = [];
  const twoSeated = people.length === 2 && people.every((p) => isSeated(p.body ?? 'stand'));

  if (twoSeated) {
    const [a, b] = people;
    if (a.body === 'sit') items.push(thing('chair', 200, floor));
    items.push(person(200, floor, a));
    if (b.body === 'sit') items.push(thing('chair', 600, floor, 1, {}, true));
    items.push(person(600, floor, b, 1, true));
    items.push(thing('table', 400, floor, 1.08));
    const onTable = props.filter((p) => ON_TABLE.includes(p)).slice(0, 2);
    onTable.forEach((p, i) => items.push(thing(p, onTable.length === 1 ? 400 : 360 + i * 90, floor - 121, p === 'laptop' ? 0.9 : 0.7)));
    const rest = props.filter((p) => !onTable.includes(p));
    rest.forEach((p, i) => items.push(thing(p, [400, 250, 560][i % 3], 210 - (i % 2) * 20, FLOATING.includes(p) ? 0.75 : 0.6, {}, p.startsWith('speech') && i % 2 === 0)));
  } else {
    const n = people.length;
    const left = n ? (props.length ? 150 : (W - (n - 1) * 150) / 2) : 0;
    people.forEach((p, i) => {
      if (p.body === 'sit') items.push(thing('chair', left + i * 150, floor));
      items.push(person(left + i * 150, floor, p, 1, n >= 2 && i === n - 1 && i > 0));
    });
    const startX = n ? left + n * 150 + 40 : 160;
    const grounded = props.filter((p) => !FLOATING.includes(p));
    const floating = props.filter((p) => FLOATING.includes(p));
    const span = Math.max(1, grounded.length);
    const slot = (W - startX - 60) / span;
    grounded.forEach((p, i) => {
      const s = Math.min(1.3, Math.max(0.65, slot / 170));
      items.push(thing(p, startX + slot * (i + 0.5), floor, s));
    });
    floating.forEach((p, i) => items.push(thing(p, n ? left + 60 + i * 180 : 200 + i * 200, 190, 0.7, {}, i % 2 === 1)));
  }

  let name = text.trim().replace(/^./, (c) => c.toUpperCase());
  if (name.length > 48) name = name.slice(0, 48).replace(/\s+\S*$/, '') + '…';
  return { id: uid(), name, width: W, height: H, backdrop: 'blob', backdropColour: 'a1Soft', items };
}
