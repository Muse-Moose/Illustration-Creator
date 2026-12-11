// Head parts: face shape, ears, features, expressions, hair, hijab, glasses.
// Origin (0,0) is where the neck meets the chin. Crown is at about y=-50.
// Split into HeadBack (hair that falls behind the body) and HeadFront.
import type { ReactNode } from 'react';
import type { Expression, HairStyle } from '../../engine/types';
import { Detail, DetailCircle, Outlined } from '../primitives';
import { FACE_X, type View } from './contract';

export type HeadHair = HairStyle | 'bob' | 'none';

export interface HeadSpec {
  view: View;
  skin: string;
  hair: string;
  style: HeadHair;
  expression: Expression;
  ink: string;
  glasses?: boolean;
  /** Scarf colour when wearing a hijab. */
  hijab?: string | null;
  /** Darker tone of the scarf for its inner fold. */
  hijabInner?: string;
}

// ---- Face shape -----------------------------------------------------------------

const FACE: Record<View, string> = {
  front:
    'M0,-50 C12.2,-50 19.6,-42.6 19.6,-31 C19.6,-22.4 18.4,-15.4 15,-10.4 C11.6,-5.6 6.2,-3.4 0,-3.4 C-6.2,-3.4 -11.6,-5.6 -15,-10.4 C-18.4,-15.4 -19.6,-22.4 -19.6,-31 C-19.6,-42.6 -12.2,-50 0,-50 Z',
  // Facing +x: fuller skull behind, jaw and chin carried forward.
  turn:
    'M-1.6,-50 C11,-50 19.4,-43 19.8,-32 C20.1,-25 19.6,-18.4 17.2,-13.2 C14.4,-7.2 9.4,-3.4 3.4,-3.4 C-3.6,-3.4 -9.8,-6 -14,-11 C-18.4,-16.2 -20.6,-23.6 -20.6,-31.6 C-20.6,-42.8 -14,-50 -1.6,-50 Z',
};

const EAR_FRONT_L = 'M-18.6,-33.4 C-23.2,-35.6 -26,-31.6 -24.8,-27 C-23.8,-23.4 -21,-21.8 -18.4,-23 Z';
const EAR_FRONT_R = 'M18.6,-33.4 C23.2,-35.6 26,-31.6 24.8,-27 C23.8,-23.4 21,-21.8 18.4,-23 Z';
// In the turn view the near ear sits on the back half of the head.
const EAR_TURN = 'M-11.4,-32.6 C-15.8,-34 -18.2,-30 -17.2,-26.2 C-16.4,-23.2 -13.6,-21.8 -11.2,-23.4 C-10.4,-26.4 -10.4,-29.8 -11.4,-32.6 Z';

// ---- Features -------------------------------------------------------------------

function Features({ view, expression, ink, glasses }: { view: View; expression: Expression; ink: string; glasses?: boolean }) {
  const cx = FACE_X[view];
  const turn = view === 'turn';
  // Eye positions: in the turn view the far eye moves towards the edge.
  const eyes: [number, number][] = turn ? [[cx - 5, 1.6], [cx + 8, 1.4]] : [[-7, 1.6], [7, 1.6]];
  const up = expression === 'thinking' ? -2 : 0;
  const ey = -26 + up;
  const m = -14; // mouth line
  const mx = turn ? cx + 1.6 : 0;
  const w = turn ? 0.82 : 1; // mouths narrow in the turn view

  let mouth: ReactNode;
  switch (expression) {
    case 'happy':
      mouth = (
        <g transform={`translate(${mx} 0) scale(${w} 1)`}>
          <path d={`M-6.6,${m - 1.6} Q0,${m - 0.4} 6.6,${m - 1.6} Q5.8,${m + 7.2} 0,${m + 7.2} Q-5.8,${m + 7.2} -6.6,${m - 1.6} Z`} fill={ink} />
          <path d={`M-5.7,${m - 1} Q0,${m + 0.2} 5.7,${m - 1} L5.1,${m + 1.4} Q0,${m + 2.5} -5.1,${m + 1.4} Z`} fill="#ffffff" />
        </g>
      );
      break;
    case 'smile':
      mouth = <Detail d={`M${mx - 5 * w},${m - 0.6} Q${mx},${m + 4} ${mx + 5 * w},${m - 0.6}`} color={ink} />;
      break;
    case 'neutral':
      mouth = <Detail d={`M${mx - 3.4 * w},${m + 1} h${6.8 * w}`} color={ink} />;
      break;
    case 'talking':
      mouth = <ellipse cx={mx} cy={m + 1.2} rx={3.4 * w} ry={2.8} fill={ink} />;
      break;
    case 'surprised':
      mouth = <ellipse cx={mx} cy={m + 1.4} rx={2.6 * w} ry={3.4} fill={ink} />;
      break;
    case 'worried':
      mouth = <Detail d={`M${mx - 4.4 * w},${m + 2.4} Q${mx},${m - 1.2} ${mx + 4.4 * w},${m + 2.4}`} color={ink} />;
      break;
    case 'thinking':
      mouth = <Detail d={`M${mx - 2.6 * w},${m + 1.4} Q${mx + 0.6},${m} ${mx + 4 * w},${m + 1.8}`} color={ink} />;
      break;
  }

  // Brows follow the expression.
  const brow = (x: number, s: number, i: number) => {
    const flip = i === 0 ? -1 : 1; // outer end direction
    const o = x + 3 * flip * s;
    const n = x - 3 * flip * s;
    switch (expression) {
      case 'worried':
        return `M${o},${ey - 6} L${n},${ey - 8.4}`;
      case 'surprised':
        return `M${o},${ey - 8.4} Q${x},${ey - 11} ${n},${ey - 8.4}`;
      case 'thinking':
        return i === 1 ? `M${n},${ey - 8.8} L${o},${ey - 7.6}` : `M${o},${ey - 6.8} Q${x},${ey - 8} ${n},${ey - 6.8}`;
      default:
        return `M${o},${ey - 6.6} Q${x},${ey - 8.8} ${n},${ey - 7.4}`;
    }
  };

  return (
    <g>
      {eyes.map(([x, s], i) => (
        <g key={i}>
          <ellipse cx={x} cy={ey} rx={s * (turn && i === 1 ? 0.85 : 1)} ry={s * 1.1} fill={ink} />
          <Detail d={brow(x, s, i)} color={ink} />
        </g>
      ))}
      {/* Nose: a small hook, on the facing side in the turn view. */}
      <Detail d={turn ? `M${cx + 2.6},${-24.6} l2.6,4.2 l-2.4,0.4` : `M0.4,-24.4 l1.8,4 l-2,0.4`} color={ink} />
      {mouth}
      {glasses &&
        (turn ? (
          <g>
            <DetailCircle cx={eyes[0][0]} cy={ey + 0.4} r={5} color={ink} />
            <Detail d={`M${eyes[1][0] - 3.2},${ey + 0.4} a3.8,5 0 1,0 7.6,0 a3.8,5 0 1,0 -7.6,0`} color={ink} />
            <Detail d={`M${eyes[0][0] + 5},${ey} Q${cx + 1.6},${ey - 1.4} ${eyes[1][0] - 3.2},${ey}`} color={ink} />
            <Detail d={`M${eyes[0][0] - 5},${ey} L-9,${ey - 2}`} color={ink} />
          </g>
        ) : (
          <g>
            <DetailCircle cx={-7} cy={ey + 0.4} r={5} color={ink} />
            <DetailCircle cx={7} cy={ey + 0.4} r={5} color={ink} />
            <Detail d={`M-2,${ey} Q0,${ey - 1.4} 2,${ey}`} color={ink} />
          </g>
        ))}
    </g>
  );
}

// ---- Hair -----------------------------------------------------------------------
// Front and turned hair are authored separately. Hair that hangs at the back
// (long, bob, bun, ponytail) is a separate back layer.


/** Scalloped curly silhouette along an ellipse, closed by a hairline. */
function curls(cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number, bump: number, hairline: string) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    const r = Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]) * bump;
    d += ` A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return `${d} ${hairline} Z`;
}

const HAIR_FRONT: Partial<Record<HeadHair, string>> = {
  short:
    'M-19.8,-30 C-21,-41 -15,-52.6 -1,-53.2 C13,-53.6 21,-45 20,-31 C18.6,-36 16,-39.6 12.6,-41.2 C8,-38.6 1,-39 -3,-42.4 C-6,-39.2 -11,-38.2 -15.6,-39.6 C-17.6,-37 -19,-34 -19.8,-30 Z',
  side:
    'M-19.8,-27 C-22,-41 -17,-52.6 -5,-54 C6,-55.4 18,-51 20.4,-40 C21.2,-36 20.8,-31.6 20,-28 C18.6,-33.6 16,-38 12,-40.6 C4,-40 -2.4,-42 -7,-46.4 C-9,-40 -14,-34.6 -19.8,-27 Z',
  buzz:
    'M-19.2,-33 C-18.8,-45 -10.6,-51.6 0,-51.6 C10.6,-51.6 18.8,-45 19.2,-33 C17.2,-38 13.2,-41 8.4,-42 C4,-41.4 -4,-41.4 -8.4,-42 C-13.2,-41 -17.2,-38 -19.2,-33 Z',
  long:
    'M-20.2,-20 C-22.4,-42 -16,-52.6 -4,-53.8 C8,-55 19.4,-50 20.6,-38 C21.2,-32 20.8,-26 19.8,-19 C18.6,-28 16.4,-35.6 12.4,-40 C6,-39.6 -1,-41.4 -6,-45.6 C-10,-37 -15.4,-30 -20.2,-20 Z',
  bob:
    'M-20.2,-24 C-21.6,-43 -13.4,-53 0,-53 C13.4,-53 21.6,-43 20.2,-24 L17.4,-24 C17,-29.6 16.4,-33.6 15,-36.4 L-15,-36.4 C-16.4,-33.6 -17,-29.6 -17.4,-24 Z',
  bun:
    'M-19.6,-30 C-20.4,-41 -16,-51 -8,-53 C-2,-54.6 4,-54.6 10,-53 C17,-51 20.6,-41 19.6,-30 C18,-37 14,-41 8,-42 C3,-42.6 -3,-42.6 -8,-42 C-14,-41 -18,-37 -19.6,-30 Z',
  balding:
    'M-19.4,-24 C-21.4,-32 -20.6,-39 -16,-43.4 C-16.6,-38 -16.4,-31.6 -15.2,-25.4 C-16.6,-24.4 -18.2,-23.8 -19.4,-24 Z M19.4,-24 C21.4,-32 20.6,-39 16,-43.4 C16.6,-38 16.4,-31.6 15.2,-25.4 C16.6,-24.4 18.2,-23.8 19.4,-24 Z',
};
HAIR_FRONT.ponytail = HAIR_FRONT.bun;
HAIR_FRONT.curly = curls(0, -35, 20.6, 17.6, 186, 354, 8, 0.64, 'L19.4,-30 C16.4,-37.6 8.4,-40.6 0,-40.6 C-8.4,-40.6 -16.4,-37.6 -19.4,-30');
HAIR_FRONT.curlyshort = curls(0, -36, 22.4, 19, 168, 372, 11, 0.62, 'L21.2,-27 C18,-38.6 9.4,-41.6 0,-41.6 C-9.4,-41.6 -18,-38.6 -21.2,-27');

// Turned hair is drawn for the turned skull: more hair at the back, the
// hairline set behind the ear, and the fringe weighted to the facing side.
const BEHIND_EAR = 'C-22.8,-28 -21.8,-25 -20,-23 C-18.4,-25 -17.4,-29 -17,-33.6 C-14,-35.6 -10.4,-35 -8.4,-32';
const HAIR_TURN: Partial<Record<HeadHair, string>> = {
  short: `M19.8,-32.5 C21.4,-44 13,-53.6 -1,-53.6 C-15,-53.6 -23.4,-45 -23,-33 ${BEHIND_EAR} L-7.6,-37.4 C-3,-40.6 3,-39.4 6,-42.2 C9,-39.6 13.6,-39.6 16.4,-41 C18.2,-38.6 19.4,-35.6 19.8,-32.5 Z`,
  side: `M20,-27.6 C21.8,-41 15,-53.6 1,-54.4 C-13,-55 -23.4,-46 -23,-33 ${BEHIND_EAR} L-7.6,-38 C-4,-43 0,-45 2,-47 C5,-42.6 11,-40.4 16,-40.6 C18.4,-37 19.6,-32.6 20,-27.6 Z`,
  buzz: 'M19.4,-34 C20,-45 12,-51.8 -1.4,-51.8 C-14,-51.8 -21.6,-45 -21.6,-34 C-21.4,-29 -20.6,-26.4 -19.4,-24.6 C-18,-27 -17.4,-30.6 -17,-33.6 C-14,-35.4 -10.6,-35 -8.6,-32.4 L-8,-38.4 C-2,-41.4 8,-41.6 15,-41 C17.2,-39 18.6,-36.6 19.4,-34 Z',
  bun: 'M19.6,-32 C20.6,-45 12,-53.8 -1.4,-53.8 C-15,-53.8 -22.6,-45 -22.4,-33 C-22,-28.6 -21,-26 -19.6,-24.4 C-18.2,-27 -17.4,-30.6 -17,-33.6 C-14,-35.4 -10.6,-35 -8.6,-32.4 C-7,-38 -2,-42.4 5,-42.8 C11,-43 16.6,-39.6 19.6,-32 Z',
  bob: 'M21,-22 C22.6,-41 15,-53.4 -1,-53.6 C-17,-53.6 -24.4,-41 -23.4,-18 C-20,-16.6 -14,-16.6 -10.4,-18 C-10.6,-26 -10.4,-32 -8.6,-36.4 L16,-36.4 C17.4,-33.4 18,-29 18.4,-24 C19.4,-22.6 20.4,-22 21,-22 Z',
  long: 'M20.2,-19 C22,-38 16,-53.6 1,-54.4 C-14,-55 -23.6,-45 -23.2,-30 C-23,-24 -22,-16 -19,-8 C-16,-9 -13.6,-11 -12.6,-14 C-11.6,-22 -10,-31 -8,-38 C-4,-43 0,-45 2,-47 C5,-42 10,-39.6 14,-39 C17,-33 18.6,-26 20.2,-19 Z',
  balding: 'M-20.4,-29 C-21.2,-35 -20,-40 -16.6,-43.6 C-16.4,-40 -15.6,-37 -14,-35 C-16,-34.6 -18,-32.4 -20.4,-29 Z',
};
HAIR_TURN.ponytail = HAIR_TURN.bun;
HAIR_TURN.curly = curls(-2, -35, 21.6, 17.6, 185, 352, 8, 0.64, 'L19.6,-31 C16,-38 9,-40.6 2,-40.6 C-4,-40.6 -7.6,-38 -8.4,-33 C-11,-35 -14.4,-35.4 -17,-33.6 C-19,-33 -21.6,-33.4 -23.5,-36.5');
HAIR_TURN.curlyshort = curls(-2, -36, 23, 19, 160, 375, 11, 0.62, 'C17,-39 10,-41.6 2,-41.6 C-4,-41.6 -7.6,-39 -8.4,-33 C-10.6,-35 -14,-35.6 -17,-33.6 C-18,-31 -19.6,-29.6 -23.6,-29.5');

const HAIR_BACK: Partial<Record<HeadHair, string>> = {
  long:
    'M-20,-36 C-22,-47 -10,-50 0,-50 C10,-50 22,-47 20,-36 C22,-20 23,-5 26.4,8 C20,10.4 12,10.4 6,8.4 L-6,8.4 C-12,10.4 -20,10.4 -26.4,8 C-23,-5 -22,-20 -20,-36 Z',
  bob:
    'M-21.4,-12 C-24,-30 -21.6,-50 0,-53.6 C21.6,-50 24,-30 21.4,-12 C19.2,-10.4 16.6,-10.4 15,-12 L15,-30 L-15,-30 L-15,-12 C-16.6,-10.4 -19.2,-10.4 -21.4,-12 Z',
  bun: 'M0,-64.4 C6.6,-64.4 10.4,-60.4 10.4,-55.6 C10.4,-50.8 6.6,-48 0,-48 C-6.6,-48 -10.4,-50.8 -10.4,-55.6 C-10.4,-60.4 -6.6,-64.4 0,-64.4 Z',
  ponytail:
    'M10,-48 C22,-50 29.4,-41 29.6,-29 C29.8,-17 26.4,-6 24.4,6 C21.4,0 19.8,-10 17.8,-19 C16.2,-28 13.2,-37 8.2,-42.4 Z',
};

function HairBackShape({ spec }: { spec: HeadSpec }) {
  const d = HAIR_BACK[spec.style];
  if (!d || spec.hijab) return null;
  // Hanging hair falls behind the head in the turn view.
  const t = spec.view === 'turn' ? (spec.style === 'ponytail' ? 'translate(-4 0) scale(-1 1)' : spec.style === 'bun' ? 'translate(-10 3)' : 'translate(-3.4 0)') : undefined;
  return (
    <Outlined>
      <path d={d} fill={spec.hair} transform={t} />
    </Outlined>
  );
}

function HairFrontShape({ spec }: { spec: HeadSpec }) {
  const d = spec.view === 'turn' ? HAIR_TURN[spec.style] : HAIR_FRONT[spec.style];
  if (!d || spec.hijab) return null;
  return (
    <Outlined>
      <path d={d} fill={spec.hair} />
    </Outlined>
  );
}

// ---- Hijab ----------------------------------------------------------------------

const HIJAB_OUTER =
  'M0,-58 C-14.6,-58 -24,-49.6 -25.6,-36.6 C-27,-22 -26,-11 -28.4,-0.6 C-30.4,9 -34.4,17 -35.6,23 C-23,31 -10.6,35 0,36 C10.6,35 23,31 35.6,23 C34.4,17 30.4,9 28.4,-0.6 C26,-11 27,-22 25.6,-36.6 C24,-49.6 14.6,-58 0,-58 Z';
const HIJAB_OPENING = 'M0,-49 C10,-49 16.4,-42.6 16.4,-32 C16.4,-19 9,-4.6 0,-4.6 C-9,-4.6 -16.4,-19 -16.4,-32 C-16.4,-42.6 -10,-49 0,-49 Z';
const HIJAB_FOLD = 'M-27.6,2 C-18.6,12.6 -5,16.6 9.4,14 C3,20.6 -10.6,22.4 -22,16 C-25,12.4 -26.6,7.4 -27.6,2 Z';

function Hijab({ spec, children }: { spec: HeadSpec; children: ReactNode }) {
  const turn = spec.view === 'turn';
  const scarf = spec.hijab!;
  const inner = spec.hijabInner ?? scarf;
  const open = turn ? 'translate(4.4 0) scale(0.92 1)' : undefined;
  return (
    <g>
      <Outlined>
        <path d={HIJAB_OUTER} fill={scarf} transform={turn ? 'translate(-1 0)' : undefined} />
      </Outlined>
      <path d={HIJAB_FOLD} fill={inner} transform={turn ? 'translate(2 0) scale(0.9 1)' : undefined} />
      <path d={HIJAB_OPENING} fill={inner} transform={`${open ?? ''} translate(0 -1.2) scale(1.1 1.08) translate(0 1.2)`} />
      <Outlined>
        <path d={HIJAB_OPENING} fill={spec.skin} transform={open} />
      </Outlined>
      {children}
    </g>
  );
}

// ---- Exports --------------------------------------------------------------------

/** Hair that hangs behind the body (long hair, bob, ponytail, bun). */
export function HeadBack({ spec }: { spec: HeadSpec }) {
  return <HairBackShape spec={spec} />;
}

/** Face, ears, features and front hair. */
export function HeadFront({ spec }: { spec: HeadSpec }) {
  const features = <Features view={spec.view} expression={spec.expression} ink={spec.ink} glasses={spec.glasses} />;
  if (spec.hijab) return <Hijab spec={spec}>{features}</Hijab>;
  const turn = spec.view === 'turn';
  return (
    <g>
      <Outlined>
        {!turn && <path d={EAR_FRONT_L} fill={spec.skin} />}
        {!turn && <path d={EAR_FRONT_R} fill={spec.skin} />}
        <path d={FACE[spec.view]} fill={spec.skin} />
      </Outlined>
      {turn && (
        <Outlined>
          <path d={EAR_TURN} fill={spec.skin} />
        </Outlined>
      )}
      {turn && <Detail d="M-12.6,-29.8 C-14.8,-29.4 -15,-26.6 -13,-25.8" color={spec.ink} />}
      {features}
      <HairFrontShape spec={spec} />
    </g>
  );
}

/** Whole head, for review sheets. */
export function Head({ spec }: { spec: HeadSpec }) {
  return (
    <g>
      <HeadBack spec={spec} />
      <HeadFront spec={spec} />
    </g>
  );
}

export const HEAD_HAIR_STYLES: HeadHair[] = ['short', 'side', 'buzz', 'bob', 'long', 'bun', 'ponytail', 'curly', 'curlyshort', 'balding', 'none'];
