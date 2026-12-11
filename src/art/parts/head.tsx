// Head parts: face shape, ears, features, expressions, hair, hijab, glasses.
// Origin (0,0) is where the neck meets the chin. Crown is at about y=-50.
// Split into HeadBack (hair that falls behind the body) and HeadFront.
import type { ReactNode } from 'react';
import type { Expression, HairStyle } from '../../engine/types';
import { shade, strand } from '../../engine/color';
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

function Features({ view, expression, ink, skin, glasses }: { view: View; expression: Expression; ink: string; skin: string; glasses?: boolean }) {
  const mouthIn = shade(skin, -0.38);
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
      // An open grin as one outlined shape, so its edge is the shared line weight.
      mouth = (
        <g transform={`translate(${mx} 0) scale(${w} 1)`}>
          <Outlined>
            <path d={`M-6.4,${m - 1.4} Q0,${m - 0.4} 6.4,${m - 1.4} Q5.6,${m + 6.6} 0,${m + 6.6} Q-5.6,${m + 6.6} -6.4,${m - 1.4} Z`} fill={mouthIn} />
          </Outlined>
          <path d={`M-5.6,${m - 0.8} Q0,${m + 0.1} 5.6,${m - 0.8} L5,${m + 1.6} Q0,${m + 2.6} -5,${m + 1.6} Z`} fill="#ffffff" />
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

/**
 * A row of hair locks from a to b: each lock has full sides and a pointed tip
 * offset by [dx, dy] from its segment's midpoint (dy > 0 points down). Uneven
 * tips and the notches between them give the hairline a natural edge.
 */
function locks(a: readonly [number, number], b: readonly [number, number], tips: readonly (readonly [number, number])[]) {
  const n = tips.length;
  const L = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const f = (v: number) => v.toFixed(2);
  let d = '';
  for (let i = 0; i < n; i++) {
    const q0 = L(i / n);
    const q1 = L((i + 1) / n);
    const m = L((i + 0.5) / n);
    const tip = [m[0] + tips[i][0], m[1] + tips[i][1]];
    const dy = tip[1] - q0[1];
    d += ` Q${f((q0[0] + tip[0]) / 2)},${f(q0[1] + dy * 0.85)} ${f(tip[0])},${f(tip[1])}`;
    d += ` Q${f((tip[0] + q1[0]) / 2)},${f(q1[1] + (tip[1] - q1[1]) * 0.35)} ${f(q1[0])},${f(q1[1])}`;
  }
  return d;
}

// Placement follows photo references: the natural hairline sits well above
// the brows (about y=-45), sides stop at the top of the ear unless the style
// covers it, and only fringe styles bring hair down to the brows.
const SIDE_HAIRLINE = 'L-17.2,-31 C-17.4,-36 -16.6,-40 -14.8,-42.4';
const HAIR_FRONT: Partial<Record<HeadHair, string>> = {
  // Crew cut: close sides, a little texture on top, forehead clear.
  short: `M18.8,-31 C20.4,-38 20.6,-44 18,-48.4 C16,-53 10,-56 3,-56 C-4,-56.4 -12,-54.6 -16.6,-50 C-19.6,-46.6 -20.6,-39 -18.8,-31 ${SIDE_HAIRLINE} L-13,-44${locks([-13, -44], [13, -44], [[0, 1.8], [0.4, 2.6], [0, 1.4], [-0.4, 2.4], [0, 1.6]])} L14.8,-42.4 C16.6,-40 17.4,-36 17.2,-31 Z`,
  // Buzz: a thin even layer that follows the skull.
  buzz: `M18.6,-31 C20,-40 19.8,-46 16.6,-49.6 C12.6,-53 6.6,-53.4 0,-53.4 C-6.6,-53.4 -12.6,-53 -16.6,-49.6 C-19.8,-46 -20,-40 -18.6,-31 ${SIDE_HAIRLINE} L-13,-44.4${locks([-13, -44.4], [13, -44.4], [[0, 1], [0, 1.4], [0, 0.8], [0, 1.2]])} L14.8,-42.4 C16.6,-40 17.4,-36 17.2,-31 Z`,
  // Side part: high hairline, parting on the left, volume swept right.
  side: `M18.8,-31 C20.6,-39 21,-46 18.4,-50.6 C15,-56 6,-58 -2,-57.4 C-11,-56.6 -17.6,-52 -19.6,-45 C-20.6,-40 -20,-35 -18.8,-31 L-17.2,-31 C-17.4,-36 -16.6,-40 -15,-42.6 C-12,-44 -9,-44.6 -7,-46.4${locks([-7, -46.4], [14.6, -43], [[0.8, 2.2], [1.2, 3], [1, 2.2], [1.4, 2.6]])} C16.4,-40 17.4,-35.6 17.2,-31 Z`,
  // Bob: heavy fringe at the brows, sides over the ears ending at the cheeks.
  bob: `M-22.4,-11 C-24.6,-30 -21.6,-53.6 0,-54.2 C21.6,-53.6 24.6,-30 22.4,-11 Q19.6,-10 16.4,-12.4 C16.8,-20 16.6,-28 15.6,-32 C15.2,-34 14.6,-35.6 14,-36.4${locks([14, -36.4], [-14, -36.4], [[0, 1.6], [-0.3, 2.6], [0, 1.4], [0.2, 2.4], [-0.2, 1.8], [0, 2.4]])} C-14.6,-35.6 -15.2,-34 -15.6,-32 C-16.6,-28 -16.8,-20 -16.4,-12.4 Q-19.6,-10 -22.4,-11 Z`,
  // Long: parted left of centre, framing the face and covering the ears.
  long: 'M-4,-46.6 C-10,-45.6 -15,-41 -16.4,-34 C-17.6,-26 -17.4,-16 -18.4,-6 Q-21.6,-3.6 -24.6,-4 C-24.4,-20 -24,-40 -18.6,-49.6 C-14,-55 -6,-56.6 0,-56.4 C9,-56 16.6,-52 19.6,-46 C23,-39 24,-20 24.6,-4 Q21.6,-3.6 18.4,-6 C17.4,-16 17.6,-26 16.6,-34 C15.4,-40.6 9,-44.6 -4,-46.6 Z',
  // Bun and ponytail: pulled back tight, hairline showing.
  bun: 'M18.8,-31 C21,-40 20.6,-48 16,-52 C11,-56 -11,-56 -16,-52 C-20.6,-48 -21,-40 -18.8,-31 L-17.4,-31 C-17.4,-37 -16,-41 -13.6,-43.6 C-9,-46.4 -3,-46 0,-45.2 C3,-46 9,-46.4 13.6,-43.6 C16,-41 17.4,-37 17.4,-31 Z',
  // Balding: a horseshoe at the sides, crown bare.
  balding:
    'M-19.4,-26 C-21,-33 -20.8,-39 -18.6,-43 C-17.6,-38.6 -16.8,-33.4 -16.6,-28.4 C-17.6,-27.2 -18.6,-26.4 -19.4,-26 Z M19.4,-26 C21,-33 20.8,-39 18.6,-43 C17.6,-38.6 16.8,-33.4 16.6,-28.4 C17.6,-27.2 18.6,-26.4 19.4,-26 Z',
};
HAIR_FRONT.ponytail = HAIR_FRONT.bun;
// Short curls sit close to the head; curly is a full rounded afro.
HAIR_FRONT.curlyshort = curls(0, -40, 22, 16.6, 170, 370, 11, 0.62, 'L18.6,-31 C18.6,-38 14,-44.6 0,-45 C-14,-44.6 -18.6,-38 -18.6,-31');
HAIR_FRONT.curly = curls(0, -42, 30, 22, 150, 390, 14, 0.6, 'L18.6,-31 C18.6,-38 14,-44.6 0,-45 C-14,-44.6 -18.6,-38 -18.6,-31');

// Turned hair is drawn for the turned skull: more hair at the back, the
// hairline set behind the ear, and the front hairline on the facing side.
const BEHIND_EAR = 'C-18.6,-26 -17.6,-30 -17.2,-33.6 C-14,-35.6 -10.4,-35 -8.4,-32';
const HAIR_TURN: Partial<Record<HeadHair, string>> = {
  short: `M-8.4,-32 L-6.4,-40.6 L-5,-43.6${locks([-5, -43.6], [15, -44], [[0.4, 1.8], [0.6, 2.6], [0.4, 1.6], [0.6, 2.2]])} C17.4,-43.6 19.4,-43 20.2,-41 C21.4,-49 15,-57.6 2,-57.6 C-8,-57.6 -18,-54 -22,-46 C-23.6,-40 -23.2,-30 -20.4,-24 ${BEHIND_EAR} Z`,
  buzz: `M-8.6,-32.4 L-7.6,-40 L-6,-43.4${locks([-6, -43.4], [14, -44], [[0.3, 1], [0.3, 1.4], [0.3, 0.8], [0.3, 1.2]])} C16.6,-44 19.2,-43.6 19.8,-41 C20.4,-47 15,-53.6 0,-53.6 C-10,-53.6 -18,-51 -21.4,-44 C-22.4,-38 -21.6,-29 -19.6,-24.6 C-18,-27 -17.4,-30.6 -17,-33.6 C-14,-35.4 -10.6,-35 -8.6,-32.4 Z`,
  side: `M-8.4,-32 L-7.4,-40.6 C-6,-44 -4,-46 -3,-47.4${locks([-3, -47.4], [16, -43.4], [[1, 2.4], [1.4, 3.2], [1, 2.4], [1.2, 2.8]])} C18,-43.4 19.6,-43 20.4,-41 C22,-50 14,-59.4 -3,-58.4 C-13,-57.4 -21,-52 -22.8,-44 C-23.6,-37 -22.8,-29 -20.4,-24 ${BEHIND_EAR} Z`,
  bob: `M21.4,-12 C24,-30 20,-52 -1,-54.6 C-20,-55 -25.6,-36 -24.4,-11 Q-20,-8.6 -15,-10.6 Q-12,-12 -10.6,-13 C-10.6,-24 -10,-31 -8,-36.4${locks([-8, -36.4], [15, -36.4], [[0, 1.6], [0.3, 2.6], [0, 1.4], [0.2, 2.4], [0, 1.8]])} C16,-33 16.6,-27 16.6,-20 Q16.8,-14 18.4,-11.6 Q20,-11.6 21.4,-12 Z`,
  long: 'M-3,-47.4 C6,-46 14,-42 16.6,-34 C18.2,-26 18,-16 18.8,-6 Q21.6,-3.6 24.4,-4 C24.6,-22 23.4,-42 18.6,-50 C14,-56.4 4,-58 -4,-57.4 C-14,-56.6 -22,-50 -23.6,-38 C-24.6,-26 -23.6,-12 -21,-2 Q-16.6,-2.6 -12.6,-4 C-12.4,-14 -11.2,-24 -9.4,-34 C-8,-41 -6,-45 -3,-47.4 Z',
  bun: 'M-8.6,-32.4 C-8,-38 -6.6,-42.6 -4,-44.6 C2,-46.6 10,-46 14.6,-43.6 C17.4,-42 18.6,-40 19,-38 C20.6,-46 18,-54 9,-56.4 C-2,-58.6 -14,-56 -20,-48 C-23,-42 -22.4,-30 -19.6,-24.4 C-18.2,-27 -17.4,-30.6 -17,-33.6 C-14,-35.4 -10.6,-35 -8.6,-32.4 Z',
  balding: 'M-20.4,-29 C-21.2,-35 -20,-40 -16.6,-43.6 C-16.4,-40 -15.6,-37 -14,-35 C-16,-34.6 -18,-32.4 -20.4,-29 Z',
};
HAIR_TURN.ponytail = HAIR_TURN.bun;
HAIR_TURN.curlyshort = curls(-2, -40, 23, 16.6, 165, 375, 11, 0.62, 'L18.6,-36 C16,-43 8,-45.6 0,-45.6 C-5,-45.6 -7.6,-41 -8.4,-33 C-10.6,-35 -14,-35.6 -17,-33.6 C-18.6,-31 -20.6,-30 -24.2,-35.7');
HAIR_TURN.curly = curls(-3, -42, 30, 22, 150, 390, 14, 0.6, 'L18.4,-36 C16,-43 8,-45.6 0,-45.6 C-5,-45.6 -7.6,-41 -8.4,-33 C-10.6,-35 -14,-35.6 -17,-33.6 C-19,-30 -23,-28 -29,-31');

const HAIR_BACK: Partial<Record<HeadHair, string>> = {
  long:
    'M-20,-36 C-22,-47 -10,-50 0,-50 C10,-50 22,-47 20,-36 C22,-20 23,-5 26.4,8 Q22.6,7.6 20,9.6 Q16.6,8.2 13,9.4 Q9.6,8.2 6,8.6 L-6,8.6 Q-9.6,8.2 -13,9.4 Q-16.6,8.2 -20,9.6 Q-22.6,7.6 -26.4,8 C-23,-5 -22,-20 -20,-36 Z',
  bun: 'M0,-69.4 C6.6,-69.4 10.4,-65.4 10.4,-60.6 C10.4,-55.8 6.6,-53 0,-53 C-6.6,-53 -10.4,-55.8 -10.4,-60.6 C-10.4,-65.4 -6.6,-69.4 0,-69.4 Z',
  ponytail:
    'M10,-50 C22,-52 29.4,-43 29.6,-31 C29.8,-19 26.4,-8 24.4,4 C21.4,-2 19.8,-12 17.8,-21 C16.2,-30 13.2,-39 8.2,-44.4 Z',
};

// Highlight strands drawn over the hair, in a tone close to the hair.
const ARC = (x: number, y: number) => `M${x},${y} a2.4,2.4 0 0 1 4.2,-0.4`;
const STRANDS: Record<View, Partial<Record<HeadHair, string[]>>> = {
  front: {
    short: ['M-8,-46 Q-7,-51 -4,-54', 'M-1,-46.4 Q0,-51.6 2.6,-55', 'M6,-46 Q8,-50.6 10.6,-53.4'],
    side: ['M-7,-48 Q2,-53.6 13,-49', 'M-6,-46 Q4,-49 12.6,-45.4', 'M-8,-49 Q-14,-49 -17.4,-44'],
    bob: ['M-6,-52 Q-9,-45 -9,-39.4', 'M2,-53 Q3,-46 3,-39.4', 'M10,-51 Q13,-45 12.4,-39.4', 'M-19,-38 Q-20.6,-26 -19.4,-14', 'M19,-38 Q20.6,-26 19.4,-14'],
    long: ['M-4,-52 Q-12,-48 -15.6,-38', 'M-2,-52 Q9,-50 15,-40', 'M-20,-30 Q-21.6,-18 -21,-6', 'M20.6,-30 Q22,-18 21.4,-6'],
    bun: ['M-14,-44 Q-9,-51.6 -1.4,-55', 'M14,-44 Q9,-51.6 1.4,-55', 'M-5,-46 Q-2.6,-51 -0.6,-55'],
    ponytail: ['M-14,-44 Q-9,-51.6 -1.4,-55', 'M14,-44 Q9,-51.6 1.4,-55', 'M-5,-46 Q-2.6,-51 -0.6,-55'],
    curlyshort: [ARC(-12, -49), ARC(0, -52), ARC(10, -50), ARC(-19, -42)],
    curly: [ARC(-16, -52), ARC(-2, -58), ARC(12, -54), ARC(-24, -40), ARC(20, -42)],
  },
  turn: {
    short: ['M0,-46.6 Q1,-52 4,-55', 'M7,-46.6 Q9,-51 12,-53.6', 'M-8,-49 Q-14,-52 -19,-46'],
    side: ['M-3,-49 Q6,-55 15.6,-49', 'M-2,-47 Q7,-50 14.6,-46', 'M-6,-52 Q-15,-52 -21,-42'],
    bob: ['M-1,-52.4 Q1,-46 1,-39.4', 'M7,-51.6 Q10,-46 10,-39.4', 'M-12,-50 Q-20,-38 -20,-16', 'M18,-34 Q19.4,-24 19,-15'],
    long: ['M-2,-52.6 Q8,-50 14.6,-40', 'M-6,-54 Q-16,-50 -19,-36', 'M-14,-46 Q-20,-34 -19.6,-10', 'M19.6,-30 Q21.4,-18 21,-7'],
    bun: ['M-18,-42 Q-14,-50.6 -8,-55', 'M12,-44 Q4,-51 -6,-55.6'],
    ponytail: ['M-18,-42 Q-14,-50.6 -8,-55', 'M12,-44 Q4,-51 -6,-55.6'],
    curlyshort: [ARC(-14, -48), ARC(-2, -51.6), ARC(9, -49), ARC(-21, -40)],
    curly: [ARC(-20, -52), ARC(-5, -58), ARC(10, -55), ARC(-27, -40), ARC(17, -46)],
  },
};

function HairBackShape({ spec }: { spec: HeadSpec }) {
  const d = HAIR_BACK[spec.style];
  if (!d || spec.hijab) return null;
  // Hanging hair falls behind the head in the turn view.
  const t = spec.view === 'turn' ? (spec.style === 'ponytail' ? 'translate(-4 0) scale(-1 1)' : spec.style === 'bun' ? 'translate(-11 4)' : 'translate(-3.4 0)') : undefined;
  return (
    <Outlined>
      <path d={d} fill={spec.hair} transform={t} />
    </Outlined>
  );
}

function HairFrontShape({ spec }: { spec: HeadSpec }) {
  const d = spec.view === 'turn' ? HAIR_TURN[spec.style] : HAIR_FRONT[spec.style];
  if (!d || spec.hijab) return null;
  const hl = strand(spec.hair);
  return (
    <g>
      <Outlined>
        <path d={d} fill={spec.hair} />
      </Outlined>
      {(STRANDS[spec.view][spec.style] ?? []).map((sd, i) => (
        <Detail key={i} d={sd} color={hl} />
      ))}
    </g>
  );
}

// ---- Hijab ----------------------------------------------------------------------

const HIJAB_OUTER =
  'M0,-58 C-14.6,-58 -24,-49.6 -25.6,-36.6 C-27,-22 -26,-11 -28.4,-0.6 C-30.4,9 -34.4,17 -35.6,23 C-23,31 -10.6,35 0,36 C10.6,35 23,31 35.6,23 C34.4,17 30.4,9 28.4,-0.6 C26,-11 27,-22 25.6,-36.6 C24,-49.6 14.6,-58 0,-58 Z';
const HIJAB_OPENING = 'M0,-44.4 C10.6,-44.4 16.6,-39 16.6,-30.6 C16.6,-18.6 9,-4.6 0,-4.6 C-9,-4.6 -16.6,-18.6 -16.6,-30.6 C-16.6,-39 -10.6,-44.4 0,-44.4 Z';
// The under-scarf band that frames the face, drawn as its own outlined shape.
const HIJAB_BAND = 'M0,-48.6 C12.6,-48.6 20.4,-42 20.4,-31 C20.4,-16 10.6,-0.8 0,-0.8 C-10.6,-0.8 -20.4,-16 -20.4,-31 C-20.4,-42 -12.6,-48.6 0,-48.6 Z';
// Drape lines, in the shared line weight.
const HIJAB_DRAPE = ['M-22,6 Q-10,18 8,15.6', 'M-30.6,14 Q-18,26 -4,27.6', 'M24,4 Q28,14 30.6,20'];

function Hijab({ spec, children }: { spec: HeadSpec; children: ReactNode }) {
  const turn = spec.view === 'turn';
  const scarf = spec.hijab!;
  const inner = spec.hijabInner ?? scarf;
  // Turned: the face opening slides towards the facing side. Translate only,
  // so outlines keep the same width.
  const open = turn ? 'translate(3 0)' : undefined;
  return (
    <g>
      <Outlined>
        <path d={HIJAB_OUTER} fill={scarf} transform={turn ? 'translate(1 0)' : undefined} />
      </Outlined>
      {HIJAB_DRAPE.map((d, i) => (
        <Detail key={i} d={d} color={spec.ink} />
      ))}
      <Outlined>
        <path d={HIJAB_BAND} fill={inner} transform={open} />
      </Outlined>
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
  const features = <Features view={spec.view} expression={spec.expression} ink={spec.ink} skin={spec.skin} glasses={spec.glasses} />;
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
