// Code-built objects in the flat, outline-free style. Origin is bottom-centre.
// White objects get a flat offset "shadow plane" so they read on white.
import type { JSX } from 'react';
import type { Palette, PropConfig, PropId } from '../engine/types';
import { onFill, roleHex, shade } from '../engine/color';
import { Blob, Detail } from './primitives';

type Draw = (p: Palette, a: string, b: string) => JSX.Element;

const SH = 0; // no shadow planes: outlines separate white objects from the page

const sparklePath = (cx: number, cy: number, r: number) => {
  const k = r * 0.16;
  return `M${cx},${cy - r} C${cx + k},${cy - k} ${cx + k},${cy - k} ${cx + r},${cy} C${cx + k},${cy + k} ${cx + k},${cy + k} ${cx},${cy + r} C${cx - k},${cy + k} ${cx - k},${cy + k} ${cx - r},${cy} C${cx - k},${cy - k} ${cx - k},${cy - k} ${cx},${cy - r} Z`;
};

/** Text-like bars on documents and screens. */
function Bars({ x, y, widths, gap = 11, h = 4.5, fill }: { x: number; y: number; widths: number[]; gap?: number; h?: number; fill: string }) {
  return (
    <g fill={fill}>
      {widths.map((w, i) => (
        <rect key={i} x={x} y={y + i * gap} width={w} height={h} rx={h / 2} />
      ))}
    </g>
  );
}

/** A white card with a flat shadow plane. */
function Card({ x, y, w, h, r = 8, p }: { x: number; y: number; w: number; h: number; r?: number; p: Palette }) {
  return (
    <g>
      <rect x={x + SH} y={y + SH} width={w} height={h} rx={r} fill={p.n2} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={p.paper} />
    </g>
  );
}

const DRAW: Record<PropId, Draw> = {
  table: (p, a) => (
    <g>
      <rect x={-124} y={-100} width={8} height={100} rx={3} fill={p.n4} />
      <rect x={116} y={-100} width={8} height={100} rx={3} fill={p.n4} />
      <rect x={-140} y={-112} width={280} height={12} rx={4} fill={a} />
      <rect x={-140} y={-103} width={280} height={3} fill={shade(a, -0.08)} />
    </g>
  ),
  chair: (p, a) => (
    <g>
      <rect x={-34} y={-96} width={6} height={96} rx={3} fill={p.n4} />
      <rect x={24} y={-96} width={6} height={96} rx={3} fill={p.n4} />
      <rect x={-42} y={-182} width={12} height={90} rx={6} fill={shade(a, -0.06)} />
      <rect x={-42} y={-106} width={76} height={12} rx={6} fill={a} />
    </g>
  ),
  laptop: (_p, a, b) => (
    <g>
      <rect x={-38} y={-56} width={76} height={52} rx={5} fill={a} />
      <circle cx={0} cy={-30} r={5} fill={b} />
      <rect x={-48} y={-6} width={96} height={6} rx={3} fill={shade(a, -0.1)} />
    </g>
  ),
  phoneBig: (p, a, b) => (
    <g>
      <rect x={-62 + SH} y={-236 + SH} width={124} height={236} rx={20} fill={p.n2} />
      <rect x={-62} y={-236} width={124} height={236} rx={20} fill={p.n5} />
      <rect x={-54} y={-226} width={108} height={216} rx={13} fill={p.paper} />
      <rect x={-16} y={-232} width={32} height={6} rx={3} fill={p.n5} />
      <rect x={-44} y={-208} width={88} height={46} rx={8} fill={a} />
      <circle cx={-26} cy={-185} r={9} fill={p.paper} />
      <Bars x={-10} y={-193} widths={[38, 24]} fill={onFill(p, a) === p.paper ? p.paper : p.n5} />
      <rect x={-44} y={-150} width={88} height={30} rx={6} fill={p.n1} />
      <rect x={-44} y={-112} width={88} height={30} rx={6} fill={p.n1} />
      <Bars x={-36} y={-137} widths={[50]} fill={p.n3} />
      <Bars x={-36} y={-99} widths={[38]} fill={p.n3} />
      <rect x={-44} y={-58} width={88} height={22} rx={11} fill={b} />
    </g>
  ),
  document: (p, a) => (
    <g>
      <rect x={-38 + SH} y={-104 + SH} width={76} height={104} rx={4} fill={p.n2} />
      <path d="M-38,-100 a4,4 0 0 1 4,-4 h50 l22,22 v78 a4,4 0 0 1 -4,4 h-68 a4,4 0 0 1 -4,-4 Z" fill={p.paper} />
      <path d="M16,-104 v18 a4,4 0 0 0 4,4 h18 Z" fill={p.n2} />
      <rect x={-26} y={-90} width={30} height={9} rx={2} fill={a} />
      <Bars x={-26} y={-66} widths={[52, 46, 52, 34]} gap={12} fill={p.n2} />
    </g>
  ),
  certificate: (p, a, b) => (
    <g>
      <Card x={-72} y={-104} w={144} h={100} r={4} p={p} />
      <Detail d="M-64,-96 h128 v84 h-128 Z" color={a} />
      <rect x={-32} y={-86} width={64} height={7} rx={2} fill={p.n4} />
      <Bars x={-46} y={-68} widths={[92, 74]} fill={p.n2} />
      <Detail d="M-48,-30 q8,-10 14,-2 q6,8 12,-4 q4,-6 10,0" color={p.n4} />
      <path d="M38,-30 l-8,30 l10,-6 l6,10 l4,-30 Z" fill={shade(b, -0.08)} />
      <path d="M54,-30 l8,30 l-10,-6 l-6,10 l-4,-30 Z" fill={shade(b, -0.08)} />
      <circle cx={46} cy={-36} r={16} fill={b} />
      <circle cx={46} cy={-36} r={9} fill={shade(b, -0.08)} />
    </g>
  ),
  signDoc: (p, a) => (
    <g>
      <Card x={-40} y={-112} w={80} h={108} r={4} p={p} />
      <rect x={-30} y={-100} width={36} height={8} rx={2} fill={p.n4} />
      <Bars x={-30} y={-82} widths={[60, 52, 60]} fill={p.n2} />
      <rect x={-30} y={-22} width={60} height={2.4} rx={1.2} fill={p.n3} />
      <Detail d="M-26,-28 q6,-14 12,-4 q5,9 10,-3 q3,-7 8,1 q3,5 8,-2" color={p.ink} />
      <g transform="translate(26 -30) rotate(35)">
        <rect x={-3.5} y={-48} width={7} height={46} rx={3.5} fill={a} />
        <path d="M-3.5,-4 L0,8 L3.5,-4 Z" fill={p.n5} />
      </g>
    </g>
  ),
  mic: (p, a) => (
    <g>
      <ellipse cx={0} cy={-5} rx={26} ry={5} fill={p.n5} />
      <rect x={-3} y={-48} width={6} height={44} rx={3} fill={p.n4} />
      <Detail d="M-15,-64 q0,20 15,20 q15,0 15,-20" color={p.n4} />
      <rect x={-11} y={-94} width={22} height={40} rx={11} fill={a} />
      <g fill={shade(a, -0.12)}>
        <rect x={-6} y={-84} width={12} height={2.6} rx={1.3} />
        <rect x={-6} y={-77} width={12} height={2.6} rx={1.3} />
        <rect x={-6} y={-70} width={12} height={2.6} rx={1.3} />
      </g>
    </g>
  ),
  speech: (p) => {
    const d = 'M-64,-112 h128 a12,12 0 0 1 12,12 v56 a12,12 0 0 1 -12,12 h-82 l-22,22 l4,-22 h-28 a12,12 0 0 1 -12,-12 v-56 a12,12 0 0 1 12,-12 Z';
    return (
      <g>
        <path d={d} fill={p.n2} transform={`translate(${SH} ${SH})`} />
        <path d={d} fill={p.paper} />
        <Bars x={-50} y={-94} widths={[100, 84, 60]} gap={14} h={5} fill={p.n2} />
      </g>
    );
  },
  speechWave: (p, a) => {
    const bars = [10, 22, 34, 18, 40, 26, 14, 30, 20, 10];
    const mark = onFill(p, a) === p.paper ? p.paper : shade(a, -0.3);
    return (
      <g>
        <path d="M-64,-112 h128 a12,12 0 0 1 12,12 v56 a12,12 0 0 1 -12,12 h-28 l4,22 l-22,-22 h-82 a12,12 0 0 1 -12,-12 v-56 a12,12 0 0 1 12,-12 Z" fill={a} />
        <g fill={mark}>
          {bars.map((h, i) => <rect key={i} x={-47 + i * 10} y={-72 - h / 2} width={4.5} height={h} rx={2.25} />)}
        </g>
      </g>
    );
  },
  summary: (p, a, b) => (
    <g>
      <Card x={-56} y={-130} w={112} h={130} p={p} />
      <rect x={-44} y={-116} width={52} height={9} rx={3} fill={p.n4} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={-38} cy={-88 + i * 24} r={5} fill={a} />
          <rect x={-26} y={-90.5 + i * 24} width={[60, 48, 54][i]} height={5} rx={2.5} fill={p.n2} />
        </g>
      ))}
      <rect x={-44} y={-24} width={70} height={5} rx={2.5} fill={p.n1} />
      <path d={sparklePath(52, -126, 22)} fill={b} />
      <path d={sparklePath(26, -152, 10)} fill={b} />
    </g>
  ),
  sparkle: (_p, a, b) => (
    <g>
      <path d={sparklePath(-8, -52, 44)} fill={a} />
      <path d={sparklePath(40, -96, 18)} fill={b} />
      <path d={sparklePath(38, -24, 10)} fill={b} />
    </g>
  ),
  shield: (p, a) => (
    <g>
      <path d="M0,-120 C22,-104 44,-102 58,-102 C58,-48 40,-14 0,0 C-40,-14 -58,-48 -58,-102 C-44,-102 -22,-104 0,-120 Z" fill={a} />
      <path d="M0,-120 C22,-104 44,-102 58,-102 C58,-48 40,-14 0,0 Z" fill={shade(a, -0.07)} />
      <path d="M-22,-58 L-6,-42 L24,-74" fill="none" stroke={onFill(p, a)} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  lock: (p, a) => (
    <g>
      <path d="M-24,-70 v-20 a24,24 0 0 1 48,0 v20" fill="none" stroke={p.n3} strokeWidth={12} strokeLinecap="round" />
      <rect x={-42} y={-74} width={84} height={74} rx={10} fill={a} />
      <rect x={0} y={-74} width={42} height={74} rx={10} fill={shade(a, -0.07)} />
      <rect x={-6} y={-74} width={12} height={74} fill={a} />
      <circle cx={0} cy={-42} r={8} fill={p.n5} />
      <rect x={-3} y={-42} width={6} height={18} rx={2} fill={p.n5} />
    </g>
  ),
  calendar: (p, a, b) => (
    <g>
      <Card x={-58} y={-112} w={116} h={112} r={10} p={p} />
      <path d="M-58,-102 a10,10 0 0 1 10,-10 h96 a10,10 0 0 1 10,10 v16 h-116 Z" fill={a} />
      <rect x={-33} y={-122} width={6} height={18} rx={3} fill={p.n4} />
      <rect x={27} y={-122} width={6} height={18} rx={3} fill={p.n4} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = -38 + (i % 4) * 25;
        const y = -64 + Math.floor(i / 4) * 22;
        return i === 6 ? <circle key={i} cx={x} cy={y} r={9} fill={b} /> : <circle key={i} cx={x} cy={y} r={3.5} fill={p.n2} />;
      })}
    </g>
  ),
  chart: (p, a, b) => (
    <g>
      <Card x={-70} y={-120} w={140} h={120} r={10} p={p} />
      {[38, 62, 48, 86].map((h, i) => (
        <rect key={i} x={-50 + i * 27} y={-18 - h} width={18} height={h} rx={3} fill={i === 3 ? b : a} />
      ))}
      <rect x={-56} y={-17} width={112} height={2.4} rx={1.2} fill={p.n3} />
    </g>
  ),
  plant: (p, a) => (
    <g>
      <path d="M-6,-60 C-30,-70 -42,-96 -36,-122 C-14,-112 -4,-90 -6,-60 Z" fill={p.leaf} />
      <path d="M4,-60 C2,-96 14,-126 34,-138 C44,-110 32,-80 4,-60 Z" fill={p.leaf} />
      <path d="M0,-58 C-8,-90 -4,-120 6,-150 C18,-120 14,-88 0,-58 Z" fill={p.leafDark} />
      <path d="M-26,-62 h52 l-7,62 h-38 Z" fill={a} />
      <path d="M0,-62 h26 l-7,62 h-19 Z" fill={shade(a, -0.07)} />
    </g>
  ),
  house: (p, a, b) => (
    <g>
      <rect x={-62} y={-96} width={124} height={96} fill={p.n1} />
      <rect x={10} y={-96} width={52} height={96} fill={p.n2} />
      <path d="M-80,-90 L0,-160 L80,-90 Z" fill={a} />
      <path d="M0,-160 L80,-90 L0,-90 Z" fill={shade(a, -0.07)} />
      <rect x={-16} y={-54} width={32} height={54} rx={3} fill={b} />
      <circle cx={8} cy={-26} r={2.4} fill={p.n5} />
      <rect x={-50} y={-78} width={24} height={22} rx={2} fill={p.paper} />
      <rect x={26} y={-78} width={24} height={22} rx={2} fill={p.paper} />
    </g>
  ),
  rocket: (p, a, b) => (
    <g>
      <path d="M-12,-28 C-18,-14 -10,-2 0,8 C10,-2 18,-14 12,-28 Z" fill={b} />
      <path d="M-22,-62 L-44,-26 L-18,-30 Z" fill={a} />
      <path d="M22,-62 L44,-26 L18,-30 Z" fill={shade(a, -0.07)} />
      <path d="M0,-170 C30,-140 28,-80 20,-28 L-20,-28 C-28,-80 -30,-140 0,-170 Z" fill={p.n1} />
      <path d="M0,-170 C30,-140 28,-80 20,-28 L0,-28 Z" fill={p.n2} />
      <circle cx={0} cy={-104} r={14} fill={a} />
      <circle cx={0} cy={-104} r={8} fill={p.paper} />
    </g>
  ),
  clipboard: (p, a) => (
    <g>
      <rect x={-48} y={-126} width={96} height={126} rx={8} fill={p.wood} />
      <rect x={-38} y={-110} width={76} height={100} rx={3} fill={p.paper} />
      <rect x={-20} y={-134} width={40} height={16} rx={5} fill={a} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-28} y={-94 + i * 20} width={10} height={10} rx={2} fill={i < 2 ? a : p.n2} />
          <rect x={-12} y={-91.5 + i * 20} width={[38, 30, 36, 24][i]} height={5} rx={2.5} fill={p.n2} />
        </g>
      ))}
    </g>
  ),
  folder: (p, a) => (
    <g>
      <rect x={-50} y={-100} width={92} height={70} rx={3} fill={p.n1} transform="rotate(-6)" />
      <path d="M-66,-96 h40 l10,12 h82 v84 h-132 Z" fill={shade(a, -0.07)} />
      <path d="M-66,-76 h132 v76 h-132 Z" fill={a} />
      <rect x={-20} y={-48} width={40} height={14} rx={3} fill={p.paper} />
    </g>
  ),
  magnifier: (p, a) => (
    <g>
      <path d="M26,-58 L62,-16" stroke={a} strokeWidth={14} strokeLinecap="round" />
      <circle cx={0} cy={-88} r={44} fill={p.n4} />
      <circle cx={0} cy={-88} r={34} fill={p.n1} />
      <path d="M-20,-102 a24,24 0 0 1 16,-11" fill="none" stroke={p.paper} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  bush: (p) => (
    <g>
      <Blob circles={[[-34, -18, 18], [-8, -30, 26], [24, -22, 20], [46, -12, 12], [-54, -10, 10], [0, -10, 12]]} fill={p.leaf} />
      <Blob circles={[[14, -16, 16], [40, -10, 10], [-4, -8, 9]]} fill={p.leafDark} />
    </g>
  ),
  cloud: (_p, a) => <Blob circles={[[-36, -18, 18], [-6, -34, 26], [28, -22, 20], [52, -12, 12], [0, -12, 12]]} fill={a} />,
  arrow: (_p, a) => (
    <g>
      <Detail d="M-60,-10 C-30,-60 30,-60 56,-22" color={a} dash />
      <Detail d="M40,-30 L58,-18 L60,-40" color={a} />
    </g>
  ),
  heart: (_p, a) => (
    <path d="M0,0 C-30,-22 -48,-38 -48,-62 C-48,-80 -34,-92 -20,-92 C-10,-92 -4,-86 0,-78 C4,-86 10,-92 20,-92 C34,-92 48,-80 48,-62 C48,-38 30,-22 0,0 Z" fill={a} />
  ),
  clock: (p, a) => (
    <g>
      <circle cx={0} cy={-56} r={54} fill={a} />
      <circle cx={0} cy={-56} r={42} fill={p.paper} />
      <path d="M0,-56 V-84 M0,-56 L17,-46" stroke={p.n5} strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={-56} r={4} fill={p.n5} />
    </g>
  ),
};

export function Prop({ c, p }: { c: PropConfig; p: Palette }) {
  const draw = DRAW[c.prop];
  return draw ? draw(p, roleHex(p, c.colour), roleHex(p, c.colour2)) : null;
}

export const PROP_DEFAULTS: Record<PropId, Pick<PropConfig, 'colour' | 'colour2'>> = {
  table: { colour: 'beige', colour2: 'n4' },
  chair: { colour: 'n4', colour2: 'n4' },
  laptop: { colour: 'n3', colour2: 'a2' },
  phoneBig: { colour: 'a1', colour2: 'a2' },
  document: { colour: 'a1', colour2: 'a2' },
  certificate: { colour: 'a1', colour2: 'a2' },
  signDoc: { colour: 'a2', colour2: 'a1' },
  mic: { colour: 'a1', colour2: 'a2' },
  speech: { colour: 'paper', colour2: 'n3' },
  speechWave: { colour: 'a1', colour2: 'a2' },
  summary: { colour: 'a1', colour2: 'a3' },
  sparkle: { colour: 'a3', colour2: 'a2' },
  shield: { colour: 'a1', colour2: 'a2' },
  lock: { colour: 'a3', colour2: 'a1' },
  calendar: { colour: 'a1', colour2: 'a2' },
  chart: { colour: 'a1', colour2: 'a2' },
  plant: { colour: 'a2', colour2: 'a1' },
  house: { colour: 'a2', colour2: 'a1' },
  rocket: { colour: 'a1', colour2: 'a3' },
  clipboard: { colour: 'a2', colour2: 'a1' },
  folder: { colour: 'a3', colour2: 'a1' },
  magnifier: { colour: 'a2', colour2: 'a1' },
  bush: { colour: 'n2', colour2: 'n2' },
  cloud: { colour: 'n2', colour2: 'n1' },
  arrow: { colour: 'n4', colour2: 'n4' },
  heart: { colour: 'a2', colour2: 'a1' },
  clock: { colour: 'a1', colour2: 'a2' },
};

export const PROP_LABELS: Record<PropId, string> = {
  table: 'Table', chair: 'Chair', laptop: 'Laptop', phoneBig: 'Phone screen', document: 'Document',
  certificate: 'Certificate', signDoc: 'Signing', mic: 'Microphone', speech: 'Speech bubble',
  speechWave: 'Voice bubble', summary: 'Summary', sparkle: 'AI sparkle', shield: 'Shield', lock: 'Lock',
  calendar: 'Calendar', chart: 'Chart', plant: 'Plant', house: 'House', rocket: 'Rocket',
  clipboard: 'Checklist', folder: 'Case file', magnifier: 'Magnifier', bush: 'Bush', cloud: 'Cloud',
  arrow: 'Arrow', heart: 'Heart', clock: 'Clock',
};

/** Natural objects keep their own colours. */
export const NATURAL_PROPS = new Set<PropId>(['bush']);

export const PROP_HAS_SECOND: Partial<Record<PropId, string>> = {
  laptop: 'Logo', phoneBig: 'Button', certificate: 'Seal', summary: 'Sparkle', sparkle: 'Small sparkles',
  calendar: 'Highlight', chart: 'Highlight', house: 'Door', rocket: 'Flame',
};
