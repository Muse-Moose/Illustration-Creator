import { isSeated } from '../engine/pose';
import { useState } from 'react';
import type { CharacterConfig, Item, Palette, PaintRole, PropConfig, Scene } from '../engine/types';
import { isValidHex, normaliseHex } from '../engine/color';
import { NATURAL_PROPS, PROP_HAS_SECOND, PROP_LABELS } from '../art/props';
import { Chips, Icon, IconButton, Row, Section, Swatches, Toggle } from './controls';

interface Props {
  p: Palette;
  colours: string[];
  onColours: (c: string[], history?: boolean) => void;
  onColoursStart: () => void;
  scene: Scene;
  onScene: (s: Scene) => void;
  selected: Item | null;
  onItem: (it: Item) => void;
  onFlip: () => void;
  onForward: () => void;
  onBackward: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

// ---- Colours ------------------------------------------------------------------------

function ColourSlot({ value, index, onChange, onStart, onRemove, canRemove }: {
  value: string; index: number; onChange: (v: string, history: boolean) => void; onStart: () => void; onRemove: () => void; canRemove: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const invalid = text.trim() !== '' && !isValidHex(text);
  return (
    <div className="colour-slot">
      <label className="colour-swatch" style={{ background: value }} title="Pick a colour">
        <input
          type="color"
          value={value}
          onFocus={onStart}
          onInput={(e) => onChange((e.target as HTMLInputElement).value, false)}
          aria-label={`Colour ${index + 1}`}
        />
      </label>
      <input
        className={invalid ? 'hex invalid' : 'hex'}
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setDraft(e.target.value);
          if (isValidHex(e.target.value)) onChange(normaliseHex(e.target.value), true);
        }}
        onBlur={() => setDraft(null)}
        aria-label={`Colour ${index + 1} hex code`}
        aria-invalid={invalid}
        aria-describedby={invalid ? `hex-err-${index}` : undefined}
      />
      {canRemove && <IconButton icon="close" label={`Remove colour ${index + 1}`} onClick={onRemove} />}
      {invalid && <p className="hint hint-error" id={`hex-err-${index}`}>Use a hex code like #3B6FE0. The last valid colour stays in use.</p>}
    </div>
  );
}

function Colours({ colours, onColours, onColoursStart }: Pick<Props, 'colours' | 'onColours' | 'onColoursStart'>) {
  const suggestions = ['#3b6fe0', '#ef6a4c', '#f4b63f', '#2f9e8f', '#8a5cf6'];
  return (
    <Section title="Colours">
      <div className="colour-list">
        {colours.map((c, i) => (
          <ColourSlot
            key={i}
            index={i}
            value={c}
            canRemove={colours.length > 1}
            onStart={onColoursStart}
            onChange={(v, history) => onColours(colours.map((x, j) => (j === i ? v : x)), history)}
            onRemove={() => onColours(colours.filter((_, j) => j !== i))}
          />
        ))}
        {colours.length < 3 && (
          <button type="button" className="add-colour" onClick={() => onColours([...colours, suggestions.find((s) => !colours.includes(s)) ?? '#2f9e8f'])}>
            <Icon name="plus" size={14} /> Add colour
          </button>
        )}
      </div>
      <p className="hint">Up to 3. Skin, hair, wood and plants keep their natural colours.</p>
    </Section>
  );
}

// ---- Shared option lists ------------------------------------------------------------

const paintOptions = (p: Palette): [PaintRole, string, string][] => [
  ['a1', p.a1, 'Colour 1'], ['a2', p.a2, 'Colour 2'], ['a3', p.a3, 'Colour 3'],
  ['n5', p.n5, 'Charcoal'], ['n4', p.n4, 'Grey'], ['n2', p.n2, 'Light grey'], ['paper', p.paper, 'White'],
  ['beige', p.beige, 'Beige'], ['brown', p.brown, 'Brown'],
];

// ---- Scene options (nothing selected) ------------------------------------------------

const SIZES = [
  ['800x600', '4:3'], ['1200x675', 'Hero 16:9'], ['800x800', 'Card 1:1'], ['900x600', '3:2'], ['600x800', 'Portrait'],
] as const;

function SceneOptions({ scene, onScene, p }: { scene: Scene; onScene: (s: Scene) => void; p: Palette }) {
  const sizeKey = `${scene.width}x${scene.height}`;
  const resize = (w: number, h: number) => {
    w = Math.round(Math.min(4000, Math.max(100, w)));
    h = Math.round(Math.min(4000, Math.max(100, h)));
    const dx = (w - scene.width) / 2;
    const dy = h - scene.height;
    onScene({ ...scene, width: w, height: h, items: scene.items.map((it) => ({ ...it, x: it.x + dx, y: it.y + dy })) });
  };
  return (
    <Section title="Scene">
      <Row label="Size">
        <Chips
          label="Canvas size"
          value={(SIZES.find(([k]) => k === sizeKey)?.[0] ?? 'custom') as string}
          options={SIZES}
          onChange={(k) => { const [w, h] = k.split('x').map(Number); resize(w, h); }}
        />
        <div className="size-inputs">
          <label>W <input type="number" value={scene.width} min={100} max={4000} onChange={(e) => e.target.value && resize(+e.target.value, scene.height)} /></label>
          <label>H <input type="number" value={scene.height} min={100} max={4000} onChange={(e) => e.target.value && resize(scene.width, +e.target.value)} /></label>
        </div>
      </Row>
      <Row label="Backdrop">
        <Chips
          label="Backdrop shape"
          value={scene.backdrop}
          options={[['none', 'None'], ['blob', 'Blob'], ['circle', 'Circle'], ['arch', 'Arch'], ['ground', 'Ground']] as const}
          onChange={(v) => onScene({ ...scene, backdrop: v })}
        />
        {scene.backdrop !== 'none' && (
          <Swatches
            label="Backdrop colour"
            value={scene.backdropColour}
            options={[['a1Soft', p.a1Soft, 'Soft colour 1'], ['a2Soft', p.a2Soft, 'Soft colour 2'], ['a3Soft', p.a3Soft, 'Soft colour 3'], ['n1', p.n1, 'Soft grey']] as const}
            onChange={(v) => onScene({ ...scene, backdropColour: v })}
          />
        )}
      </Row>
      <p className="hint">Click anything on the canvas to change it. Drag to move; drag the corner square to resize.</p>
    </Section>
  );
}

// ---- Character options ------------------------------------------------------------------

function CharacterOptions({ c, set, p }: { c: CharacterConfig; set: (o: Partial<CharacterConfig>) => void; p: Palette }) {
  const paint = paintOptions(p);
  const seated = isSeated(c.body);
  return (
    <>
      <Section title="Pose">
        <Row label="Age">
          <Chips label="Age" value={c.age} onChange={(age) => set({ age })} options={[['child', 'Child'], ['adult', 'Adult'], ['older', 'Older']] as const} />
        </Row>
        <Row label="Body">
          <Chips
            label="Body"
            value={c.body}
            onChange={(body) => set({ body, arms: isSeated(body) && c.arms === 'down' ? 'lap' : !isSeated(body) && c.arms === 'lap' ? 'down' : c.arms })}
            options={[['stand', 'Standing'], ['stride', 'Wide stance'], ['walk', 'Walking'], ['sit', 'Sitting'], ['sitcross', 'Legs crossed'], ['wheelchair', 'Wheelchair']] as const}
          />
        </Row>
        <Row label="Arms">
          <Chips
            label="Arms"
            value={c.arms}
            onChange={(arms) => set({ arms })}
            options={[['down', 'Down'], ['wave', 'Wave'], ['hold', 'Hold'], ['talk', 'Talk'], ['present', 'Point'], ['think', 'Think'], ['cross', 'Crossed'], ['hips', 'On hips'], ['cheer', 'Cheer'], ['type', 'Type'], ...(seated ? [['lap', 'On lap'] as const] : [])]}
          />
        </Row>
        <Row label="Holding">
          <Chips label="Holding" value={c.holding} onChange={(holding) => set({ holding, arms: holding !== 'none' && (c.arms === 'down' || c.arms === 'lap') ? 'hold' : c.arms })} options={[['none', 'Nothing'], ['phone', 'Phone'], ['tablet', 'Tablet'], ['document', 'Document'], ['mic', 'Mic'], ['cup', 'Cup'], ['pen', 'Pen']] as const} />
          {c.holding !== 'none' && <Swatches label="Held item colour" value={c.holdColour} options={paint} onChange={(holdColour) => set({ holdColour })} />}
        </Row>
      </Section>

      <Section title="Face and hair">
        <Row label="Expression">
          <Chips label="Expression" value={c.expression} onChange={(expression) => set({ expression })} options={[['smile', 'Smile'], ['happy', 'Happy'], ['neutral', 'Neutral'], ['talking', 'Talking'], ['thinking', 'Thinking'], ['worried', 'Worried'], ['surprised', 'Surprised']] as const} />
        </Row>
        <Row label="Skin">
          <Swatches label="Skin tone" value={c.skin} onChange={(skin) => set({ skin })} options={(['s1', 's2', 's3', 's4', 's5', 's6'] as const).map((k, i) => [k, p.skin[k], `Skin tone ${i + 1}`] as const)} />
        </Row>
        <Row label="Head">
          <Chips label="Head" value={c.hijab ? 'hijab' : 'hair'} onChange={(v) => set({ hijab: v === 'hijab' })} options={[['hair', 'Hair'], ['hijab', 'Hijab']] as const} />
        </Row>
        {c.hijab ? (
          <Row label="Hijab colour">
            <Swatches label="Hijab colour" value={c.hijabColour} options={paint} onChange={(hijabColour) => set({ hijabColour })} />
          </Row>
        ) : (
          <Row label="Hair">
            <Chips label="Hair style" value={c.hairStyle} onChange={(hairStyle) => set({ hairStyle })} options={[['short', 'Short'], ['side', 'Side part'], ['buzz', 'Buzz'], ['curly', 'Curly'], ['curlyshort', 'Curly volume'], ['bun', 'Bun'], ['ponytail', 'Ponytail'], ['long', 'Long'], ['balding', 'Balding']] as const} />
            <Swatches label="Hair colour" value={c.hairColour} onChange={(hairColour) => set({ hairColour })} options={[['black', p.hair.black, 'Black'], ['darkbrown', p.hair.darkbrown, 'Dark brown'], ['brown', p.hair.brown, 'Brown'], ['grey', p.hair.grey, 'Grey'], ['white', p.hair.white, 'White']] as const} />
          </Row>
        )}
        <Row label="Extras">
          <Toggle label="Glasses" checked={c.glasses} onChange={(glasses) => set({ glasses })} />
        </Row>
      </Section>

      <Section title="Clothes">
        <Row label="Top">
          <Chips label="Top style" value={c.top} onChange={(top) => set({ top })} options={[['tee', 'T-shirt'], ['blouse', 'Blouse'], ['longsleeve', 'Long sleeve'], ['collar', 'Shirt'], ['blazer', 'Blazer'], ['tunic', 'Uniform']] as const} />
          <Swatches label="Top colour" value={c.topColour} options={paint} onChange={(topColour) => set({ topColour })} />
        </Row>
        <Row label="Bottom">
          <Chips label="Bottom style" value={c.bottom} onChange={(bottom) => set({ bottom })} options={[['trousers', 'Trousers'], ['shorts', 'Shorts'], ['skirt', 'Skirt'], ['longskirt', 'Long skirt']] as const} />
          <Swatches label="Bottom colour" value={c.bottomColour} options={paint} onChange={(bottomColour) => set({ bottomColour })} />
        </Row>
        <Row label="Shoes">
          <Swatches label="Shoe colour" value={c.shoeColour} options={paint} onChange={(shoeColour) => set({ shoeColour })} />
        </Row>
        <Row label="Extras">
          <div className="toggles">
            <Toggle label="Lanyard" checked={c.lanyard} onChange={(lanyard) => set({ lanyard })} />
            <Toggle label="Walking stick" checked={c.stick} onChange={(stick) => set({ stick })} />
          </div>
        </Row>
      </Section>
    </>
  );
}

function PropOptions({ c, set, p }: { c: PropConfig; set: (o: Partial<PropConfig>) => void; p: Palette }) {
  const paint = paintOptions(p);
  const second = PROP_HAS_SECOND[c.prop];
  if (NATURAL_PROPS.has(c.prop)) {
    return (
      <Section title={PROP_LABELS[c.prop]}>
        <p className="hint">Plants keep their natural colours, so this one doesn’t change with your palette.</p>
      </Section>
    );
  }
  return (
    <Section title={PROP_LABELS[c.prop]}>
      <Row label={second ? 'Main colour' : 'Colour'}>
        <Swatches label="Main colour" value={c.colour} options={paint} onChange={(colour) => set({ colour })} />
      </Row>
      {second && (
        <Row label={second}>
          <Swatches label={second} value={c.colour2} options={paint} onChange={(colour2) => set({ colour2 })} />
        </Row>
      )}
    </Section>
  );
}

export function OptionsPanel(props: Props) {
  const { p, selected, onItem, scene, onScene } = props;
  return (
    <div className="panel-scroll">
      <Colours colours={props.colours} onColours={props.onColours} onColoursStart={props.onColoursStart} />
      {selected ? (
        <>
          <div className="item-bar" role="toolbar" aria-label="Selected item">
            <span className="item-bar-name">{selected.kind === 'character' ? 'Person' : PROP_LABELS[selected.prop.prop]}</span>
            <div className="item-bar-actions">
              <IconButton icon="flip" label="Flip (F)" onClick={props.onFlip} />
              <IconButton icon="forward" label="Bring forward (])" onClick={props.onForward} />
              <IconButton icon="backward" label="Send backward ([)" onClick={props.onBackward} />
              <IconButton icon="duplicate" label="Duplicate (⌘D)" onClick={props.onDuplicate} />
              <IconButton icon="trash" label="Delete (Delete)" onClick={props.onDelete} />
            </div>
          </div>
          {selected.kind === 'character' ? (
            <CharacterOptions c={selected.character} p={p} set={(o) => onItem({ ...selected, character: { ...selected.character, ...o } })} />
          ) : (
            <PropOptions c={selected.prop} p={p} set={(o) => onItem({ ...selected, prop: { ...selected.prop, ...o } })} />
          )}
        </>
      ) : (
        <SceneOptions scene={scene} onScene={onScene} p={p} />
      )}
    </div>
  );
}

