// Dev-only art review sheet: open /?sheet
import { buildPalette, DEFAULT_COLOURS } from '../engine/color';
import { Character, DEFAULT_CHARACTER } from '../art/character';
import { Prop, PROP_DEFAULTS } from '../art/props';
import { ScaleContext } from '../art/primitives';
import type { CharacterConfig, PropId } from '../engine/types';

const p = buildPalette(DEFAULT_COLOURS);
const C = (o: Partial<CharacterConfig>): CharacterConfig => ({ ...DEFAULT_CHARACTER, ...o });
const chars: CharacterConfig[] = [
  C({}),
  C({ arms: 'wave', hairStyle: 'long', hairColour: 'darkbrown', skin: 's2', top: 'blouse', topColour: 'a1', bottom: 'skirt', expression: 'happy' }),
  C({ age: 'older', hairStyle: 'curlyshort', hairColour: 'grey', glasses: true, skin: 's1', arms: 'hold', holding: 'phone', bottomColour: 'n3', top: 'longsleeve', topColour: 'a2', stick: true }),
  C({ hijab: true, hijabColour: 'a1', skin: 's3', arms: 'hold', holding: 'tablet', top: 'longsleeve', topColour: 'n5', bottom: 'longskirt', bottomColour: 'n2', lanyard: true, holdColour: 'a2', expression: 'talking' }),
  C({ body: 'stride', arms: 'cheer', hairStyle: 'bun', skin: 's2', top: 'tee', topColour: 'n5', expression: 'happy' }),
  C({ arms: 'cross', hairStyle: 'long', skin: 's3', top: 'tee', topColour: 'n5', expression: 'neutral' }),
  C({ arms: 'hips', hairStyle: 'side', skin: 's5', top: 'collar', topColour: 'a1', expression: 'smile' }),
  C({ arms: 'think', hairStyle: 'curlyshort', skin: 's4', top: 'tee', topColour: 'a2', expression: 'thinking', glasses: true }),
  C({ body: 'sitcross', arms: 'hold', holding: 'phone', hairStyle: 'ponytail', skin: 's2', top: 'tee', topColour: 'n5', bottomColour: 'n2', expression: 'smile' }),
  C({ arms: 'present', hairStyle: 'short', skin: 's3', top: 'tee', topColour: 'n5', expression: 'happy' }),
  C({ body: 'walk', hairStyle: 'curly', skin: 's5', arms: 'present', top: 'collar', topColour: 'a3', expression: 'happy' }),
  C({ age: 'child', hairStyle: 'bun', skin: 's2', top: 'tee', topColour: 'a2', bottom: 'shorts', arms: 'wave', expression: 'happy' }),
  C({ body: 'sit', arms: 'lap', age: 'older', hairStyle: 'balding', hairColour: 'white', skin: 's4', top: 'collar', topColour: 'beige', bottomColour: 'n4', expression: 'worried', glasses: true }),
  C({ body: 'wheelchair', arms: 'talk', skin: 's6', hairStyle: 'buzz', top: 'blazer', topColour: 'n5', expression: 'smile' }),
  C({ body: 'sit', arms: 'type', hairStyle: 'ponytail', skin: 's2', top: 'tunic', topColour: 'a1', bottom: 'skirt', bottomColour: 'n4', expression: 'thinking', glasses: true }),
  C({ arms: 'talk', hairStyle: 'side', skin: 's4', top: 'blazer', topColour: 'a1', expression: 'surprised', holding: 'mic', holdColour: 'a3' }),
];
const props = Object.keys(PROP_DEFAULTS) as PropId[];
export default function Sheet() {
  return (
    <div style={{ background: '#fff', height: '100vh', overflow: 'auto' }}>
      <svg viewBox="0 0 1500 760" width={1500} height={760}>
        {chars.map((c, i) => (
          <g key={i} transform={`translate(${100 + (i % 5) * 300} ${350 + Math.floor(i / 5) * 380}) scale(1.05)`}>
            <ScaleContext.Provider value={1.05}><Character c={c} p={p} /></ScaleContext.Provider>
          </g>
        ))}
      </svg>
      <svg viewBox="0 0 1500 600" width={1500} height={600}>
        {props.map((id, i) => {
          const s = id === 'table' ? 0.5 : id === 'phoneBig' ? 0.6 : 0.8;
          return (
            <g key={id} transform={`translate(${90 + (i % 9) * 165} ${190 + Math.floor(i / 9) * 195}) scale(${s})`}>
              <ScaleContext.Provider value={s}><Prop c={{ prop: id, ...PROP_DEFAULTS[id] }} p={p} /></ScaleContext.Provider>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
