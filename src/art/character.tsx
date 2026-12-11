// Code-built people in a flat, outline-free style.
// Origin is the point between the feet; up is negative y.
// Every body part is one continuous filled shape. Same-colour parts overlap
// and merge (sleeve into torso, trouser leg into hips), so there are no seams.
import type { ReactNode } from 'react';
import type { CharacterConfig, Palette } from '../engine/types';
import { depth, roleHex, shade } from '../engine/color';
import { Blob, Detail, DetailCircle, Limb, add, angle, lerp, type Pt } from './primitives';

type Arm = { pts: [Pt, Pt, Pt]; front: boolean };
type Leg = { pts: [Pt, Pt, Pt]; dir: 1 | -1 };

interface Skeleton {
  dy: number;
  hipY: number;
  legs: [Leg, Leg]; // far leg first
  arms: { L: Arm; R: Arm };
  seated: boolean;
}

// Proportions (adult, standing): head r18 at y-281, shoulders y-244, hips y-152.
const HEAD_Y = -281;

function skeleton(c: CharacterConfig): Skeleton {
  const seated = c.body === 'sit' || c.body === 'wheelchair';
  const dy = seated ? 40 : 0;
  const sh = (side: -1 | 1): Pt => [16 * side, -240 + dy];
  const at = (x: number, y: number): Pt => [x, y + dy];

  let legs: [Leg, Leg];
  switch (c.body) {
    case 'walk':
      legs = [
        { pts: [[-8, -152], [-17, -82], [-28, -12]], dir: -1 },
        { pts: [[8, -152], [9, -80], [19, -12]], dir: 1 },
      ];
      break;
    case 'sit':
      legs = [
        { pts: [[-6, -114], [56, -116], [58, -12]], dir: 1 },
        { pts: [[6, -110], [66, -110], [68, -12]], dir: 1 },
      ];
      break;
    case 'wheelchair':
      legs = [
        { pts: [[-6, -114], [56, -116], [62, -34]], dir: 1 },
        { pts: [[6, -110], [66, -110], [72, -34]], dir: 1 },
      ];
      break;
    default:
      legs = [
        { pts: [[-9, -152], [-10, -82], [-11, -12]], dir: -1 },
        { pts: [[9, -152], [10, -82], [11, -12]], dir: 1 },
      ];
  }

  const down = (side: -1 | 1): Arm => ({ pts: [sh(side), at(24 * side, -189), at(26 * side, -138)], front: false });
  let L = down(-1);
  let R = down(1);
  switch (c.arms) {
    case 'wave':
      R = { pts: [sh(1), at(44, -258), at(49, -302)], front: false };
      break;
    case 'hold':
      R = { pts: [sh(1), at(27, -192), at(6, -204)], front: true };
      break;
    case 'talk':
      R = { pts: [sh(1), at(31, -194), at(47, -218)], front: false };
      break;
    case 'present':
      R = { pts: [sh(1), at(46, -226), at(80, -240)], front: false };
      break;
    case 'type':
      L = { pts: [sh(-1), at(-22, -192), at(0, -186)], front: true };
      R = { pts: [sh(1), at(24, -192), at(14, -188)], front: true };
      break;
    case 'lap':
      L = { pts: [sh(-1), at(-24, -196), at(16, -160)], front: true };
      R = { pts: [sh(1), at(26, -196), at(40, -158)], front: true };
      break;
  }
  return { dy, hipY: seated ? -112 : -152, legs, arms: { L, R }, seated };
}

// ---- Held objects ----------------------------------------------------------------

function Held({ c, p, at, ang }: { c: CharacterConfig; p: Palette; at: Pt; ang: number }) {
  const fill = roleHex(p, c.holdColour);
  const t = `translate(${at[0]} ${at[1]})`;
  switch (c.holding) {
    case 'phone':
      return (
        <g transform={`${t} rotate(-12)`}>
          <rect x={-6} y={-20} width={12} height={22} rx={2.5} fill={p.n5} />
          <rect x={-4.5} y={-18} width={9} height={16} rx={1.2} fill={fill} />
        </g>
      );
    case 'tablet':
      return (
        <g transform={`${t} rotate(-8)`}>
          <rect x={-20} y={-34} width={30} height={40} rx={3.5} fill={p.n5} />
          <rect x={-17} y={-31} width={24} height={33} rx={1.5} fill={p.paper} />
          <rect x={-14} y={-27} width={12} height={4} rx={1} fill={fill} />
          <rect x={-14} y={-20} width={18} height={2.6} rx={1.3} fill={p.n2} />
          <rect x={-14} y={-15} width={14} height={2.6} rx={1.3} fill={p.n2} />
          <rect x={-14} y={-10} width={16} height={2.6} rx={1.3} fill={p.n2} />
        </g>
      );
    case 'document':
      return (
        <g transform={`${t} rotate(-6)`}>
          <rect x={-16} y={-34} width={28} height={36} rx={2} fill={p.n2} transform="translate(3 3)" />
          <rect x={-16} y={-34} width={28} height={36} rx={2} fill={p.paper} />
          <rect x={-12} y={-29} width={12} height={4} rx={1} fill={fill} />
          <rect x={-12} y={-21} width={20} height={2.6} rx={1.3} fill={p.n2} />
          <rect x={-12} y={-15} width={16} height={2.6} rx={1.3} fill={p.n2} />
          <rect x={-12} y={-9} width={18} height={2.6} rx={1.3} fill={p.n2} />
        </g>
      );
    case 'mic':
      return (
        <g transform={`${t} rotate(${ang - 70})`}>
          <rect x={-2.5} y={0} width={5} height={20} rx={2.5} fill={p.n5} />
          <circle cx={0} cy={-4} r={7} fill={fill} />
        </g>
      );
    case 'cup':
      return (
        <g transform={t}>
          <path d="M-8,-15 h16 l-2,18 h-12 Z" fill={fill} />
          <Detail d="M8,-10 q6,0 5,6 q-1,4 -6,3" color={fill} />
        </g>
      );
    case 'pen':
      return (
        <g transform={`${t} rotate(${ang - 40})`}>
          <rect x={-2} y={-24} width={4} height={22} rx={2} fill={fill} />
        </g>
      );
    default:
      return null;
  }
}

// ---- Arms ------------------------------------------------------------------------

const LONG = new Set(['longsleeve', 'collar', 'blazer']);

function ArmPart({ arm, c, p, isRight }: { arm: Arm; c: CharacterConfig; p: Palette; isRight: boolean }) {
  const skin = p.skin[c.skin];
  const topBase = roleHex(p, c.topColour);
  // A front arm crosses the torso: shade its sleeve so the silhouette reads.
  const top = arm.front ? depth(topBase) : topBase;
  const [s, e, h] = arm.pts;
  const long = LONG.has(c.top);
  const a = angle(e, h);
  const rad = (a * Math.PI) / 180;
  const hand = add(h, Math.cos(rad) * 3, Math.sin(rad) * 3);
  return (
    <g>
      <Limb pts={[s, e, h]} widths={[11, 9, 8]} fill={skin} />
      {long ? (
        <Limb pts={[s, e, lerp(e, h, 0.82)]} widths={[14, 12, 11]} fill={top} flatEnd />
      ) : (
        <Limb pts={[s, lerp(s, e, 0.6)]} widths={[14.5, 14]} fill={top} flatEnd />
      )}
      {!isRight && c.stick && (
        <g>
          <Limb pts={[add(h, 1, 4), [h[0] - 3, -2]]} widths={[3.6, 3.6]} fill={p.brown} />
          <Detail d={`M${h[0] + 1},${h[1] + 4} q0,-10 8,-10 q5,0 5,5`} color={p.brown} />
        </g>
      )}
      {isRight && c.holding !== 'none' && <Held c={c} p={p} at={hand} ang={a} />}
      <circle cx={hand[0]} cy={hand[1]} r={5.6} fill={skin} />
    </g>
  );
}

// ---- Torso -----------------------------------------------------------------------

function Torso({ c, p, dy }: { c: CharacterConfig; p: Palette; dy: number }) {
  const top = roleHex(p, c.topColour);
  const deep = depth(top);
  const skin = p.skin[c.skin];
  const t = -251 + dy;
  const b = (c.top === 'tunic' ? -138 : -150) + dy;
  const body = `M-9,${t} Q0,${t + 5} 9,${t} C16,${t} 22,${t + 2} 23,${t + 11} L20,${b} Q0,${b + 5} -20,${b} L-23,${t + 11} C-22,${t + 2} -16,${t} -9,${t} Z`;
  const accent = roleHex(p, c.holdColour);
  return (
    <g>
      <path d={body} fill={top} />
      {(c.top === 'tee' || c.top === 'longsleeve') && <path d={`M-8,${t} Q0,${t + 8} 8,${t} Z`} fill={skin} />}
      {c.top === 'tunic' && <path d={`M-8,${t} L0,${t + 13} L8,${t} Z`} fill={skin} />}
      {c.top === 'tunic' && <rect x={6} y={t + 38} width={10} height={9} rx={1.5} fill={deep} />}
      {c.top === 'collar' && (
        <g>
          <path d={`M-9,${t - 1} L-1,${t + 10} L-9,${t + 9} Z`} fill={p.paper} />
          <path d={`M9,${t - 1} L1,${t + 10} L9,${t + 9} Z`} fill={p.paper} />
          {[22, 38, 54].map((y) => <circle key={y} cx={0} cy={t + y} r={1.5} fill={deep} />)}
        </g>
      )}
      {c.top === 'blouse' && (
        <path d={`M-11,${t} Q-12,${t + 9} -1,${t + 8} L1,${t + 8} Q12,${t + 9} 11,${t} Q0,${t + 5} -11,${t} Z`} fill={p.paper} />
      )}
      {c.top === 'blazer' && (
        <g>
          <path d={`M-8,${t} L0,${t + 32} L8,${t} Z`} fill={p.paper} />
          <path d={`M-9,${t} L-2,${t + 36} L-12,${t + 22} Z`} fill={deep} />
          <path d={`M9,${t} L2,${t + 36} L12,${t + 22} Z`} fill={deep} />
          <circle cx={3} cy={t + 52} r={1.6} fill={deep} />
        </g>
      )}
      {c.lanyard && (
        <g>
          <Detail d={`M-7,${t + 1} L-2,${t + 38} M7,${t + 1} L2,${t + 38}`} color={accent} />
          <rect x={-6} y={t + 37} width={12} height={15} rx={2} fill={p.paper} />
          <rect x={-3.5} y={t + 41} width={7} height={3.5} rx={1} fill={accent} />
        </g>
      )}
    </g>
  );
}

// ---- Legs and bottoms --------------------------------------------------------------

function Legs({ c, p, sk }: { c: CharacterConfig; p: Palette; sk: Skeleton }) {
  const skin = p.skin[c.skin];
  const bottom = roleHex(p, c.bottomColour);
  const shoe = roleHex(p, c.shoeColour);
  const b = sk.hipY;
  const farShade = sk.seated || c.body === 'walk';
  const [farLeg, nearLeg] = sk.legs;
  const fk = nearLeg.pts[1];
  const fa = nearLeg.pts[2];

  const shoePath = (l: Leg) => {
    const [x, y] = l.pts[2];
    const d = l.dir;
    return `M${x - 7 * d},${y + 12} L${x - 7 * d},${y + 3} Q${x - 6 * d},${y - 4} ${x + 1 * d},${y - 3} Q${x + 7 * d},${y - 1} ${x + 13 * d},${y + 6} Q${x + 15 * d},${y + 12} ${x + 11 * d},${y + 12} Z`;
  };

  const legFill = (l: Leg, col: string) => (farShade && l === farLeg ? depth(col) : col);
  const trouserPts = (l: Leg): Pt[] | null => {
    const [h, k, a] = l.pts;
    if (c.bottom === 'trousers') return [h, k, add(a, 0, -2)];
    if (c.bottom === 'shorts') return [h, lerp(h, k, 0.8)];
    return null;
  };
  const hips = sk.seated
    ? `M-20,${b - 8} L18,${b - 8} L24,${b + 10} L-11,${b + 10} Q-20,${b + 10} -20,${b + 1} Z`
    : `M-20,${b - 4} L20,${b - 4} L19,${b + 16} L-19,${b + 16} Z`;

  let skirt: string | null = null;
  if (c.bottom === 'skirt') {
    skirt = sk.seated
      ? `M-21,${b - 10} L16,${b - 10} Q${fk[0]},${fk[1] - 12} ${fk[0] + 9},${fk[1] - 6} Q${fk[0] + 12},${fk[1] + 6} ${fk[0] + 6},${fk[1] + 10} L-21,${b + 12} Z`
      : `M-20,${b - 4} L20,${b - 4} L28,-90 Q0,-84 -28,-90 Z`;
  } else if (c.bottom === 'longskirt') {
    skirt = sk.seated
      ? `M-21,${b - 10} L16,${b - 10} Q${fk[0]},${fk[1] - 12} ${fk[0] + 9},${fk[1] - 6} L${fa[0] + 9},-24 Q${fa[0] - 3},-20 ${fa[0] - 13},-24 L${fk[0] - 12},${fk[1] + 10} L-21,${b + 12} Z`
      : `M-20,${b - 4} L20,${b - 4} L31,-20 Q0,-14 -31,-20 Z`;
  }

  return (
    <g>
      {sk.legs.map((l, i) => (
        <g key={i}>
          <Limb pts={l.pts} widths={[15, 11.5, 9.5]} fill={legFill(l, skin)} />
          <path d={shoePath(l)} fill={legFill(l, shoe)} />
        </g>
      ))}
      {(c.bottom === 'trousers' || c.bottom === 'shorts') && (
        <g>
          {sk.legs.map((l, i) => {
            const pts = trouserPts(l);
            return pts && <Limb key={i} pts={pts} widths={c.bottom === 'trousers' ? [22, 17, 15] : [22, 19]} fill={legFill(l, bottom)} />;
          })}
          <path d={hips} fill={bottom} />
        </g>
      )}
      {skirt && <path d={skirt} fill={bottom} />}
    </g>
  );
}

// ---- Head ------------------------------------------------------------------------------

function HairBack({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const hair = p.hair[c.hairColour];
  switch (c.hairStyle) {
    case 'long':
      return <path d="M-19,-286 C-22,-311 22,-311 19,-286 C22,-266 23,-247 25,-233 Q0,-227 -25,-233 C-23,-247 -22,-266 -19,-286 Z" fill={hair} />;
    case 'bun':
      return <circle cx={0} cy={-305} r={8.5} fill={hair} />;
    case 'ponytail':
      return <Limb pts={[[10, -296], [22, -288], [26, -268], [23, -250]]} widths={[12, 11, 9, 5]} fill={hair} />;
    default:
      return null;
  }
}

function HairFront({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const hair = p.hair[c.hairColour];
  const tight = 'M-18.5,-282 C-19,-296 -10,-302 0,-302 C10,-302 19,-296 18.5,-282 C15,-292 8,-294.5 0,-294.5 C-8,-294.5 -15,-292 -18.5,-282 Z';
  switch (c.hairStyle) {
    case 'short':
      return <path d="M-18.6,-281 C-19.5,-297 -10,-304 0.5,-304 C12,-304 19.5,-297 18.6,-282 C15.5,-290 9,-293 2,-292.5 C-4,-292 -9,-289.5 -12.5,-294 C-14.5,-289 -16.5,-285 -18.6,-281 Z" fill={hair} />;
    case 'side':
      return <path d="M-18.6,-279 C-21.5,-299 -6,-307 4,-305.5 C15,-304 21.5,-295 18.6,-278 C17,-288 12,-293.5 5,-293.5 C-1.5,-293 -6.5,-290 -10,-296.5 C-12.5,-289 -15.5,-284 -18.6,-279 Z" fill={hair} />;
    case 'buzz':
      return <path d="M-18,-285 C-17,-297 -9,-301 0,-301 C9,-301 17,-297 18,-285 C14,-292 7,-294 0,-294 C-7,-294 -14,-292 -18,-285 Z" fill={hair} />;
    case 'long':
      return <path d="M-19,-270 C-22,-301 -6,-308 4,-306 C16,-304 22,-293 19,-268 C17,-284 12,-292.5 5,-293 C-1,-292.5 -7,-290 -10,-296 C-13,-288 -16.5,-280 -19,-270 Z" fill={hair} />;
    case 'bun':
    case 'ponytail':
      return <path d={tight} fill={hair} />;
    case 'curly': {
      const circles: [number, number, number][] = [[0, -295, 12]];
      for (let a = -165; a <= -15; a += 25) {
        const r = (a * Math.PI) / 180;
        circles.push([Math.cos(r) * 16.5, -285 + Math.sin(r) * 15, 7]);
      }
      return <Blob circles={circles} fill={hair} />;
    }
    case 'curlyshort': {
      const circles: [number, number, number][] = [[0, -296, 14]];
      for (let a = -180; a <= 0; a += 22) {
        const r = (a * Math.PI) / 180;
        circles.push([Math.cos(r) * 19, -284 + Math.sin(r) * 16.5, 8.5]);
      }
      return <Blob circles={circles} fill={hair} />;
    }
    case 'balding':
      return (
        <g fill={hair}>
          <path d="M-18.5,-276 C-20.5,-285 -18,-292 -12,-295 C-14,-289 -14.5,-283 -14,-277 Z" />
          <path d="M18.5,-276 C20.5,-285 18,-292 12,-295 C14,-289 14.5,-283 14,-277 Z" />
        </g>
      );
  }
}

function Face({ c, p, cy }: { c: CharacterConfig; p: Palette; cy: number }) {
  const ink = p.ink;
  const up = c.expression === 'thinking';
  const ex = up ? -1.5 : 0;
  const eyeY = cy - (up ? 3 : 1.5);
  const m = cy + 7;
  let mouth: ReactNode;
  switch (c.expression) {
    case 'happy':
      mouth = <path d={`M-5,${m - 1} Q0,${m + 6} 5,${m - 1} Z`} fill={ink} />;
      break;
    case 'smile':
      mouth = <Detail d={`M-4,${m} Q0,${m + 3.4} 4,${m}`} color={ink} />;
      break;
    case 'neutral':
      mouth = <Detail d={`M-3,${m + 1} h6`} color={ink} />;
      break;
    case 'talking':
      mouth = <ellipse cx={0} cy={m + 1} rx={3} ry={2.4} fill={ink} />;
      break;
    case 'thinking':
      mouth = <Detail d={`M-2,${m + 1} Q1,${m} 4,${m + 1.5}`} color={ink} />;
      break;
    case 'worried':
      mouth = <Detail d={`M-4,${m + 2} Q0,${m - 1} 4,${m + 2}`} color={ink} />;
      break;
    case 'surprised':
      mouth = <ellipse cx={0} cy={m + 1} rx={2.4} ry={3} fill={ink} />;
      break;
  }
  const brows =
    c.expression === 'worried' ? `M-9,${cy - 7} L-4,${cy - 9} M4,${cy - 9} L9,${cy - 7}`
      : c.expression === 'surprised' ? `M-9,${cy - 10} Q-6.5,${cy - 12} -4,${cy - 10} M4,${cy - 10} Q6.5,${cy - 12} 9,${cy - 10}`
        : c.expression === 'thinking' ? `M4,${cy - 10} L9,${cy - 9}`
          : null;
  return (
    <g>
      <circle cx={-6.5 + ex} cy={eyeY} r={1.8} fill={ink} />
      <circle cx={6.5 + ex} cy={eyeY} r={1.8} fill={ink} />
      {brows && <Detail d={brows} color={ink} />}
      {mouth}
      {c.glasses && (
        <g>
          <DetailCircle cx={-6.5} cy={cy - 1.5} r={4.8} color={ink} />
          <DetailCircle cx={6.5} cy={cy - 1.5} r={4.8} color={ink} />
          <Detail d={`M-1.7,${cy - 2} Q0,${cy - 3.2} 1.7,${cy - 2}`} color={ink} />
        </g>
      )}
    </g>
  );
}

function Head({ c, p }: { c: CharacterConfig; p: Palette }) {
  const skin = p.skin[c.skin];
  if (c.hijab) {
    const scarf = roleHex(p, c.hijabColour);
    return (
      <g>
        <path d="M0,-305 C-24,-305 -27,-286 -26,-268 C-26,-254 -29,-243 -33,-229 Q0,-219 33,-229 C29,-243 26,-254 26,-268 C27,-286 24,-305 0,-305 Z" fill={scarf} />
        <ellipse cx={0} cy={-279} rx={15.5} ry={18} fill={depth(scarf)} />
        <ellipse cx={0} cy={-279.5} rx={13.5} ry={16} fill={skin} />
        <Face c={c} p={p} cy={-280} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={-17.5} cy={-280} r={3.6} fill={skin} />
      <circle cx={17.5} cy={-280} r={3.6} fill={skin} />
      <path d="M0,-299 C10.5,-299 18,-292 18,-282 C18,-271 10,-262.5 0,-262.5 C-10,-262.5 -18,-271 -18,-282 C-18,-292 -10.5,-299 0,-299 Z" fill={skin} />
      <Face c={c} p={p} cy={HEAD_Y} />
      <HairFront c={c} p={p} />
    </g>
  );
}

// ---- Wheelchair ----------------------------------------------------------------------------

function WheelchairBack({ p }: { p: Palette }) {
  return (
    <g>
      <rect x={-31} y={-204} width={13} height={94} rx={5} fill={p.n5} />
      <Limb pts={[[-25, -200], [-36, -202]]} widths={[6, 6]} fill={p.n4} />
      <Limb pts={[[-22, -114], [56, -114], [70, -32], [86, -32]]} widths={[5, 5, 5, 5]} fill={p.n4} />
      <circle cx={74} cy={-8} r={7.5} fill={p.n5} />
    </g>
  );
}

function WheelchairFront({ p }: { p: Palette }) {
  const spokes = [0, 45, 90, 135].map((a) => {
    const r = (a * Math.PI) / 180;
    return `M${-4 + Math.cos(r) * 38},${-48 + Math.sin(r) * 38} L${-4 - Math.cos(r) * 38},${-48 - Math.sin(r) * 38}`;
  });
  return (
    <g>
      <circle cx={-4} cy={-48} r={44} fill="none" stroke={p.n5} strokeWidth={8} />
      <Detail d={spokes.join(' ')} color={p.n3} />
      <circle cx={-4} cy={-48} r={4.5} fill={p.n4} />
    </g>
  );
}

// ---- Character -------------------------------------------------------------------------------

export function Character({ c, p }: { c: CharacterConfig; p: Palette }) {
  const sk = skeleton(c);
  const bs = c.age === 'child' ? 0.62 : 1;
  const hs = c.age === 'child' ? 0.88 : 1;
  const neckTop = (-262 + sk.dy) * bs;
  const headT = `translate(0 ${neckTop}) scale(${hs}) translate(0 262)`;
  const skin = p.skin[c.skin];
  return (
    <g>
      <g transform={`scale(${bs})`}>{c.body === 'wheelchair' && <WheelchairBack p={p} />}</g>
      <g transform={headT}><HairBack c={c} p={p} /></g>
      <g transform={`scale(${bs})`}>
        {!sk.arms.L.front && <ArmPart arm={sk.arms.L} c={c} p={p} isRight={false} />}
        {!sk.arms.R.front && <ArmPart arm={sk.arms.R} c={c} p={p} isRight />}
        <Legs c={c} p={p} sk={sk} />
        <rect x={-5.5} y={-266 + sk.dy} width={11} height={20} rx={4} fill={shade(skin, -0.05)} />
        <Torso c={c} p={p} dy={sk.dy} />
      </g>
      <g transform={headT}><Head c={c} p={p} /></g>
      <g transform={`scale(${bs})`}>
        {sk.arms.L.front && <ArmPart arm={sk.arms.L} c={c} p={p} isRight={false} />}
        {sk.arms.R.front && <ArmPart arm={sk.arms.R} c={c} p={p} isRight />}
        {c.body === 'wheelchair' && <WheelchairFront p={p} />}
      </g>
    </g>
  );
}

export const DEFAULT_CHARACTER: CharacterConfig = {
  age: 'adult',
  body: 'stand',
  arms: 'down',
  holding: 'none',
  expression: 'smile',
  skin: 's3',
  hairStyle: 'short',
  hairColour: 'black',
  hijab: false,
  hijabColour: 'a2',
  glasses: false,
  stick: false,
  lanyard: false,
  top: 'tee',
  topColour: 'n5',
  bottom: 'trousers',
  bottomColour: 'n2',
  shoeColour: 'n5',
  holdColour: 'a1',
};
