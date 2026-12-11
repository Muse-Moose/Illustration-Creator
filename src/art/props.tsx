// Code-built objects. Origin is bottom-centre; up is negative y.
import type { JSX } from 'react';
import type { Palette, PropConfig, PropId } from '../engine/types';
import { onFill, roleHex } from '../engine/color';
import { Cloud, Line, Shape, SW, Tube } from './primitives';

type Draw = (p: Palette, a: string, b: string) => JSX.Element;

const sparklePath = (cx: number, cy: number, r: number) =>
  `M${cx},${cy - r} C${cx + r * 0.14},${cy - r * 0.14} ${cx + r * 0.14},${cy - r * 0.14} ${cx + r},${cy} C${cx + r * 0.14},${cy + r * 0.14} ${cx + r * 0.14},${cy + r * 0.14} ${cx},${cy + r} C${cx - r * 0.14},${cy + r * 0.14} ${cx - r * 0.14},${cy + r * 0.14} ${cx - r},${cy} C${cx - r * 0.14},${cy - r * 0.14} ${cx - r * 0.14},${cy - r * 0.14} ${cx},${cy - r} Z`;

const lines = (x: number, y: number, widths: number[], gap: number) =>
  widths.map((w, i) => `M${x},${y + i * gap} h${w}`).join(' ');

const DRAW: Record<PropId, Draw> = {
  table: (p, a) => (
    <g>
      <Tube pts={[[-118, -100], [-118, -4]]} w={7} fill={p.n4} ink={p.ink} />
      <Tube pts={[[118, -100], [118, -4]]} w={7} fill={p.n4} ink={p.ink} />
      <rect x={-140} y={-112} width={280} height={13} rx={3} fill={a} stroke={p.ink} strokeWidth={SW} />
    </g>
  ),
  chair: (p, a) => (
    <g>
      <Tube pts={[[-30, -96], [-30, -4]]} w={5} fill={p.n4} ink={p.ink} />
      <Tube pts={[[26, -96], [26, -4]]} w={5} fill={p.n4} ink={p.ink} />
      <rect x={-42} y={-180} width={13} height={84} rx={5} fill={a} stroke={p.ink} strokeWidth={SW} />
      <rect x={-40} y={-104} width={74} height={11} rx={4} fill={a} stroke={p.ink} strokeWidth={SW} />
    </g>
  ),
  laptop: (p, a, b) => (
    <g>
      <rect x={-38} y={-54} width={76} height={50} rx={4} fill={a} stroke={p.ink} strokeWidth={SW} />
      <circle cx={0} cy={-29} r={4.5} fill={b} stroke={p.ink} strokeWidth={1.8} />
      <rect x={-46} y={-6} width={92} height={6} rx={2} fill={p.n3} stroke={p.ink} strokeWidth={SW} />
    </g>
  ),
  phoneBig: (p, a, b) => (
    <g>
      <rect x={-62} y={-236} width={124} height={236} rx={20} fill={p.paper} stroke={p.ink} strokeWidth={SW + 0.6} />
      <rect x={-52} y={-224} width={104} height={212} rx={12} fill={p.n1} />
      <rect x={-18} y={-230} width={36} height={8} rx={4} fill={p.ink} />
      <rect x={-44} y={-208} width={88} height={44} rx={8} fill={a} />
      <circle cx={-26} cy={-186} r={9} fill={p.paper} />
      <Line d="M-10,-192 h40 M-10,-181 h26" ink={p.paper} sw={4} />
      <rect x={-44} y={-152} width={88} height={30} rx={6} fill={p.paper} />
      <rect x={-44} y={-114} width={88} height={30} rx={6} fill={p.paper} />
      <Line d={lines(-36, -137, [52], 0) + ' ' + lines(-36, -99, [40], 0)} ink={p.n3} sw={4} />
      <rect x={-44} y={-58} width={88} height={22} rx={11} fill={b} />
    </g>
  ),
  document: (p, a) => (
    <g>
      <Shape d="M-38,-104 h56 l20,20 v84 h-76 Z" fill={p.paper} ink={p.ink} />
      <Shape d="M18,-104 v20 h20" fill={p.n1} ink={p.ink} sw={2.2} />
      <rect x={-28} y={-90} width={30} height={9} rx={2} fill={a} />
      <Line d={lines(-28, -68, [56, 50, 56, 38], 12)} ink={p.n3} sw={3} />
    </g>
  ),
  certificate: (p, a, b) => (
    <g>
      <rect x={-72} y={-104} width={144} height={100} rx={4} fill={p.paper} stroke={p.ink} strokeWidth={SW} />
      <rect x={-64} y={-96} width={128} height={84} rx={2} fill="none" stroke={a} strokeWidth={2.2} />
      <rect x={-34} y={-86} width={68} height={7} rx={2} fill={p.n4} />
      <Line d={lines(-48, -66, [96, 80], 11)} ink={p.n3} sw={3} />
      <Line d="M-48,-30 q8,-10 14,-2 q6,8 12,-4 q4,-6 10,0" ink={p.ink} sw={2} />
      <Shape d="M40,-30 l-8,32 l10,-6 l6,10 l4,-30 Z" fill={b} ink={p.ink} sw={2.2} />
      <Shape d="M52,-30 l8,32 l-10,-6 l-6,10 l-4,-30 Z" fill={b} ink={p.ink} sw={2.2} />
      <circle cx={46} cy={-34} r={16} fill={b} stroke={p.ink} strokeWidth={SW} />
      <circle cx={46} cy={-34} r={9} fill="none" stroke={onFill(p, b)} strokeWidth={2} opacity={0.8} />
    </g>
  ),
  signDoc: (p, a) => (
    <g>
      <Shape d="M-40,-110 h80 v106 h-80 Z" fill={p.paper} ink={p.ink} />
      <rect x={-30} y={-98} width={36} height={8} rx={2} fill={p.n4} />
      <Line d={lines(-30, -78, [60, 52, 60], 11)} ink={p.n3} sw={3} />
      <Line d="M-30,-22 h60" ink={p.n3} sw={2} />
      <Line d="M-26,-28 q6,-14 12,-4 q5,9 10,-3 q3,-7 8,1 q3,5 8,-2" ink={p.ink} sw={2.4} />
      <g transform="translate(24 -30) rotate(35)">
        <Tube pts={[[0, 0], [0, -46]]} w={7} fill={a} ink={p.ink} />
        <path d="M-3.5,2 L0,10 L3.5,2 Z" fill={p.ink} />
      </g>
    </g>
  ),
  mic: (p, a) => (
    <g>
      <ellipse cx={0} cy={-6} rx={26} ry={6} fill={p.n5} stroke={p.ink} strokeWidth={SW} />
      <Tube pts={[[0, -10], [0, -46]]} w={6} fill={p.n4} ink={p.ink} />
      <Line d="M-16,-62 q0,22 16,22 q16,0 16,-22" ink={p.ink} sw={SW + 1} />
      <rect x={-11} y={-92} width={22} height={40} rx={11} fill={a} stroke={p.ink} strokeWidth={SW} />
      <Line d="M-5,-80 h10 M-5,-72 h10 M-5,-64 h10" ink={onFill(p, a)} sw={2} opacity={0.7} />
    </g>
  ),
  speech: (p) => (
    <g>
      <Shape d="M-64,-112 h128 a12,12 0 0 1 12,12 v56 a12,12 0 0 1 -12,12 h-82 l-22,22 l4,-22 h-28 a12,12 0 0 1 -12,-12 v-56 a12,12 0 0 1 12,-12 Z" fill={p.paper} ink={p.ink} />
      <Line d={lines(-50, -90, [100, 84, 60], 14)} ink={p.n3} sw={4} />
    </g>
  ),
  speechWave: (p, a) => {
    const bars = [10, 22, 34, 18, 40, 26, 14, 30, 20, 10];
    return (
      <g>
        <Shape d="M-64,-112 h128 a12,12 0 0 1 12,12 v56 a12,12 0 0 1 -12,12 h-28 l4,22 l-22,-22 h-82 a12,12 0 0 1 -12,-12 v-56 a12,12 0 0 1 12,-12 Z" fill={a} ink={p.ink} />
        <Line d={bars.map((h, i) => `M${-45 + i * 10},${-72 - h / 2} v${h}`).join(' ')} ink={onFill(p, a)} sw={4.5} />
      </g>
    );
  },
  summary: (p, a, b) => (
    <g>
      <rect x={-56} y={-130} width={112} height={130} rx={8} fill={p.paper} stroke={p.ink} strokeWidth={SW} />
      <rect x={-44} y={-116} width={52} height={10} rx={3} fill={p.n4} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={-38} cy={-88 + i * 24} r={5} fill={a} stroke={p.ink} strokeWidth={1.8} />
          <Line d={`M-26,${-88 + i * 24} h${[60, 48, 54][i]}`} ink={p.n3} sw={3.5} />
        </g>
      ))}
      <Line d="M-44,-22 h70" ink={p.n2} sw={3.5} />
      <Shape d={sparklePath(52, -126, 22)} fill={b} ink={p.ink} />
      <Shape d={sparklePath(28, -150, 10)} fill={b} ink={p.ink} sw={2.2} />
    </g>
  ),
  sparkle: (p, a, b) => (
    <g>
      <Shape d={sparklePath(-8, -52, 44)} fill={a} ink={p.ink} />
      <Shape d={sparklePath(40, -96, 18)} fill={b} ink={p.ink} />
      <Shape d={sparklePath(38, -24, 10)} fill={b} ink={p.ink} sw={2.2} />
    </g>
  ),
  shield: (p, a) => (
    <g>
      <Shape d="M0,-120 C22,-104 44,-102 58,-102 C58,-48 40,-14 0,0 C-40,-14 -58,-48 -58,-102 C-44,-102 -22,-104 0,-120 Z" fill={a} ink={p.ink} />
      <Line d="M-22,-58 L-6,-42 L24,-74" ink={onFill(p, a)} sw={7} />
    </g>
  ),
  lock: (p, a) => (
    <g>
      <Line d="M-24,-70 v-20 a24,24 0 0 1 48,0 v20" ink={p.ink} sw={13 + SW * 2} />
      <Line d="M-24,-70 v-20 a24,24 0 0 1 48,0 v20" ink={p.n3} sw={13} />
      <rect x={-42} y={-74} width={84} height={74} rx={10} fill={a} stroke={p.ink} strokeWidth={SW} />
      <circle cx={0} cy={-42} r={8} fill={p.ink} />
      <rect x={-3} y={-42} width={6} height={18} rx={2} fill={p.ink} />
    </g>
  ),
  calendar: (p, a, b) => (
    <g>
      <rect x={-58} y={-112} width={116} height={112} rx={10} fill={p.paper} stroke={p.ink} strokeWidth={SW} />
      <path d="M-58,-102 a10,10 0 0 1 10,-10 h96 a10,10 0 0 1 10,10 v18 h-116 Z" fill={a} stroke={p.ink} strokeWidth={SW} strokeLinejoin="round" />
      <Tube pts={[[-30, -122], [-30, -104]]} w={5} fill={p.n4} ink={p.ink} />
      <Tube pts={[[30, -122], [30, -104]]} w={5} fill={p.n4} ink={p.ink} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = -38 + (i % 4) * 25;
        const y = -66 + Math.floor(i / 4) * 22;
        return i === 6 ? (
          <circle key={i} cx={x} cy={y} r={9} fill={b} stroke={p.ink} strokeWidth={2} />
        ) : (
          <circle key={i} cx={x} cy={y} r={3.5} fill={p.n3} />
        );
      })}
    </g>
  ),
  chart: (p, a, b) => (
    <g>
      <rect x={-70} y={-120} width={140} height={120} rx={10} fill={p.paper} stroke={p.ink} strokeWidth={SW} />
      {[38, 62, 48, 86].map((h, i) => (
        <rect key={i} x={-50 + i * 27} y={-18 - h} width={18} height={h} rx={3} fill={i === 3 ? b : a} stroke={p.ink} strokeWidth={2.2} />
      ))}
      <Line d="M-56,-16 h112" ink={p.ink} sw={2.2} />
    </g>
  ),
  plant: (p, a) => (
    <g>
      <Shape d="M-6,-60 C-30,-70 -42,-96 -36,-122 C-14,-112 -4,-90 -6,-60 Z" fill={p.leaf} ink={p.ink} />
      <Shape d="M4,-60 C2,-96 14,-126 34,-138 C44,-110 32,-80 4,-60 Z" fill={p.leaf} ink={p.ink} />
      <Shape d="M0,-58 C-8,-90 -4,-120 6,-150 C18,-120 14,-88 0,-58 Z" fill={p.leafDark} ink={p.ink} />
      <Shape d="M-26,-62 h52 l-7,62 h-38 Z" fill={a} ink={p.ink} />
      <Line d="M-26,-52 h52" ink={p.ink} sw={2.2} />
    </g>
  ),
  house: (p, a, b) => (
    <g>
      <rect x={-62} y={-96} width={124} height={96} fill={p.paper} stroke={p.ink} strokeWidth={SW} />
      <Shape d="M-80,-90 L0,-160 L80,-90 Z" fill={a} ink={p.ink} />
      <rect x={-16} y={-54} width={32} height={54} rx={3} fill={b} stroke={p.ink} strokeWidth={SW} />
      <circle cx={8} cy={-26} r={2.4} fill={p.ink} />
      <rect x={-50} y={-78} width={24} height={22} rx={2} fill={p.n1} stroke={p.ink} strokeWidth={2.2} />
      <rect x={26} y={-78} width={24} height={22} rx={2} fill={p.n1} stroke={p.ink} strokeWidth={2.2} />
    </g>
  ),
  rocket: (p, a, b) => (
    <g>
      <Shape d="M-12,-28 C-18,-14 -10,-2 0,8 C10,-2 18,-14 12,-28 Z" fill={b} ink={p.ink} />
      <Shape d="M-22,-62 L-44,-26 L-18,-30 Z" fill={a} ink={p.ink} />
      <Shape d="M22,-62 L44,-26 L18,-30 Z" fill={a} ink={p.ink} />
      <Shape d="M0,-170 C30,-140 28,-80 20,-28 L-20,-28 C-28,-80 -30,-140 0,-170 Z" fill={p.paper} ink={p.ink} />
      <circle cx={0} cy={-104} r={14} fill={a} stroke={p.ink} strokeWidth={SW} />
      <circle cx={0} cy={-104} r={7} fill={p.paper} stroke={p.ink} strokeWidth={2} />
    </g>
  ),
  clipboard: (p, a) => (
    <g>
      <rect x={-48} y={-126} width={96} height={126} rx={8} fill={p.wood} stroke={p.ink} strokeWidth={SW} />
      <rect x={-38} y={-110} width={76} height={100} rx={3} fill={p.paper} stroke={p.ink} strokeWidth={2.2} />
      <rect x={-20} y={-134} width={40} height={16} rx={5} fill={a} stroke={p.ink} strokeWidth={SW} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-28} y={-94 + i * 20} width={9} height={9} rx={2} fill="none" stroke={p.ink} strokeWidth={2} />
          <Line d={`M-12,${-89 + i * 20} h${[38, 30, 36, 24][i]}`} ink={p.n3} sw={3} />
        </g>
      ))}
      <Line d="M-26,-90 l3,3 l5,-6 M-26,-70 l3,3 l5,-6" ink={p.ink} sw={2} />
    </g>
  ),
  folder: (p, a) => (
    <g>
      <rect x={-50} y={-98} width={92} height={70} rx={3} fill={p.paper} stroke={p.ink} strokeWidth={2.2} transform="rotate(-6)" />
      <Shape d="M-66,-96 h40 l10,12 h82 v84 h-132 Z" fill={a} ink={p.ink} />
      <rect x={-20} y={-50} width={40} height={14} rx={3} fill={p.paper} stroke={p.ink} strokeWidth={2} />
    </g>
  ),
  magnifier: (p, a) => (
    <g>
      <Tube pts={[[30, -54], [64, -14]]} w={14} fill={a} ink={p.ink} />
      <circle cx={0} cy={-88} r={44} fill={p.paper} stroke={p.ink} strokeWidth={10 + SW * 2} />
      <circle cx={0} cy={-88} r={44} fill="none" stroke={p.n4} strokeWidth={10} />
      <Line d="M-22,-104 a26,26 0 0 1 18,-12" ink={p.n3} sw={4} />
    </g>
  ),
  bush: (p, a) => (
    <Cloud circles={[[-34, -18, 18], [-8, -30, 26], [24, -22, 20], [46, -12, 12], [-54, -10, 10]]} fill={a} ink={p.ink} />
  ),
  cloud: (p, a) => (
    <Cloud circles={[[-36, -18, 18], [-6, -34, 26], [28, -22, 20], [52, -12, 12], [0, -12, 12]]} fill={a} ink={p.ink} />
  ),
  arrow: (p) => (
    <g>
      <path d="M-60,-10 C-30,-60 30,-60 56,-22" fill="none" stroke={p.ink} strokeWidth={SW} strokeDasharray="7 7" strokeLinecap="round" />
      <Line d="M40,-30 L58,-18 L60,-40" ink={p.ink} />
    </g>
  ),
  heart: (p, a) => (
    <Shape d="M0,0 C-30,-22 -48,-38 -48,-62 C-48,-80 -34,-92 -20,-92 C-10,-92 -4,-86 0,-78 C4,-86 10,-92 20,-92 C34,-92 48,-80 48,-62 C48,-38 30,-22 0,0 Z" fill={a} ink={p.ink} />
  ),
  clock: (p, a) => (
    <g>
      <circle cx={0} cy={-56} r={54} fill={a} stroke={p.ink} strokeWidth={SW} />
      <circle cx={0} cy={-56} r={42} fill={p.paper} stroke={p.ink} strokeWidth={2.2} />
      <Line d="M0,-56 V-86 M0,-56 L18,-46" ink={p.ink} sw={4} />
      <circle cx={0} cy={-56} r={4} fill={p.ink} />
    </g>
  ),
};

export function Prop({ c, p }: { c: PropConfig; p: Palette }) {
  const draw = DRAW[c.prop];
  return draw ? draw(p, roleHex(p, c.colour), roleHex(p, c.colour2)) : null;
}

/** Default colours per prop: accents where a thing could be any colour, neutrals for furniture. */
export const PROP_DEFAULTS: Record<PropId, Pick<PropConfig, 'colour' | 'colour2'>> = {
  table: { colour: 'beige', colour2: 'n4' },
  chair: { colour: 'n4', colour2: 'n4' },
  laptop: { colour: 'n2', colour2: 'a2' },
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
  bush: { colour: 'n1', colour2: 'n2' },
  cloud: { colour: 'paper', colour2: 'n1' },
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

/** Which props have a second colour worth offering. */
export const PROP_HAS_SECOND: Partial<Record<PropId, string>> = {
  laptop: 'Logo', phoneBig: 'Button', certificate: 'Seal', summary: 'Sparkle', sparkle: 'Small sparkles',
  calendar: 'Highlight', chart: 'Highlight', house: 'Door', rocket: 'Flame',
};
