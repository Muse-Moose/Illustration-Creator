// Code-built people in a flat, outline-free style.
// Origin is the point between the feet; up is negative y.
// Every body part is one continuous filled shape. Same-colour parts overlap
// and merge (sleeve into torso, trouser leg into hips), so there are no seams.
import type { ReactNode } from 'react';
import type { CharacterConfig, Palette } from '../engine/types';
import { depth, roleHex } from '../engine/color';
import { Detail, DetailCircle, Limb, Outlined, add, type Pt } from './primitives';
import { isSeated } from '../engine/pose';
import {
  EAR_L, EAR_R, FIST, HAND, HEAD, NECK, POINT, SHOE, SOLE, curls, dist, forearm, rotTo, shin, shortSleeve,
  sleeveLower, sleeveUpper, thigh, trouserShin, trouserThigh, upperArm,
} from './anatomy';

/** An authored part placed at joint a, pointing at b. */
function Part({ d, a, b, fill, mirror }: { d: string; a: Pt; b: Pt; fill: string; mirror?: boolean }) {
  return <path d={d} fill={fill} transform={`translate(${a[0].toFixed(2)} ${a[1].toFixed(2)}) rotate(${rotTo(a, b).toFixed(2)})${mirror ? ' scale(-1 1)' : ''}`} />;
}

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
const HEAD_Y = -282;

function skeleton(c: CharacterConfig): Skeleton {
  const seated = isSeated(c.body);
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
    case 'stride':
      // Wide, planted stance.
      legs = [
        { pts: [[-10, -152], [-30, -84], [-46, -12]], dir: -1 },
        { pts: [[10, -152], [29, -84], [45, -12]], dir: 1 },
      ];
      break;
    case 'sitcross':
      // Near leg crossed over the far knee, foot lifted.
      legs = [
        { pts: [[-6, -114], [56, -116], [58, -12]], dir: 1 },
        { pts: [[6, -114], [58, -126], [70, -46]], dir: 1 },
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
    case 'cross':
      L = { pts: [sh(-1), at(-29, -188), at(16, -190)], front: true };
      R = { pts: [sh(1), at(29, -186), at(-14, -197)], front: true };
      break;
    case 'hips':
      L = { pts: [sh(-1), at(-40, -194), at(-21, -160)], front: true };
      R = { pts: [sh(1), at(40, -194), at(21, -160)], front: true };
      break;
    case 'cheer':
      L = { pts: [sh(-1), at(-40, -260), at(-48, -302)], front: false };
      R = { pts: [sh(1), at(40, -260), at(48, -302)], front: false };
      break;
    case 'think':
      R = { pts: [sh(1), at(27, -198), at(6, -255)], front: true };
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
  // A front arm crosses the torso: a depth tone keeps its silhouette readable.
  const top = topBase; // flat: the outline separates a front arm from the torso
  const [s, e, h] = arm.pts;
  const long = LONG.has(c.top);
  const grip = arm.front || (isRight && c.holding !== 'none');
  const pointing = isRight && c.arms === 'present' && c.holding === 'none';
  const handAng = rotTo(e, h);
  const rad = ((handAng + 90) * Math.PI) / 180;
  const handAt = add(h, Math.cos(rad) * 1.5, Math.sin(rad) * 1.5);
  const ua = dist(s, e);
  const fa = dist(e, h);
  return (
    <g>
      <Outlined>
        <Part d={upperArm(ua)} a={s} b={e} fill={skin} />
        <Part d={forearm(fa)} a={e} b={h} fill={skin} />
      </Outlined>
      <Outlined>
        {long ? (
          <>
            <Part d={sleeveUpper(ua)} a={s} b={e} fill={top} />
            <Part d={sleeveLower(fa * 0.8)} a={e} b={h} fill={top} />
          </>
        ) : (
          <Part d={shortSleeve(ua * 0.58)} a={s} b={e} fill={top} />
        )}
      </Outlined>
      {!isRight && c.stick && (
        <Outlined>
          <Limb pts={[add(h, 1, 6), [h[0] - 3, -2]]} widths={[3.6, 3.6]} fill={p.brown} />
          <Detail d={`M${h[0] + 1},${h[1] + 6} q0,-10 8,-10 q5,0 5,5`} color={p.brown} />
        </Outlined>
      )}
      {isRight && c.holding !== 'none' && <Outlined><Held c={c} p={p} at={add(h, 0, 6)} ang={handAng + 90} /></Outlined>}
      <Outlined><path
        d={pointing ? POINT : grip ? FIST : HAND}
        fill={skin}
        transform={`translate(${handAt[0].toFixed(2)} ${handAt[1].toFixed(2)}) rotate(${handAng.toFixed(2)}) scale(${isRight ? -0.8 : 0.8} 0.8)`}
      /></Outlined>
    </g>
  );
}

// ---- Torso -----------------------------------------------------------------------

function Torso({ c, p, dy }: { c: CharacterConfig; p: Palette; dy: number }) {
  const top = roleHex(p, c.topColour);
  const deep = depth(top);
  const skin = p.skin[c.skin];
  const t = -252 + dy;
  const b = (c.top === 'tunic' ? -138 : -150) + dy;
  const body = `M-8,${t} C-4,${t + 3} 4,${t + 3} 8,${t} C14,${t + 0.4} 19.6,${t + 1.8} 21.6,${t + 6} C23.6,${t + 10} 23.2,${t + 22} 22.4,${t + 40} C21.8,${t + 62} 20.6,${b - t - 20 + t} 20,${b} C12,${b + 3.2} -12,${b + 3.2} -20,${b} C-20.6,${b - 20} -21.8,${t + 62} -22.4,${t + 40} C-23.2,${t + 22} -23.6,${t + 10} -21.6,${t + 6} C-19.6,${t + 1.8} -14,${t + 0.4} -8,${t} Z`;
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
  const farShade = false; // flat colour; outlines carry the overlap
  const [farLeg, nearLeg] = sk.legs;
  const fk = nearLeg.pts[1];
  const fa = nearLeg.pts[2];
  const tone = (l: Leg, col: string) => (farShade && l === farLeg ? depth(col) : col);
  // Standing, both calves curve outward; seen from the side, the calf is at the back.
  const mirrorShin = (l: Leg) => !sk.seated && l.dir === 1;

  const hips = sk.seated
    ? `M-20,${b - 8} C-6,${b - 10} 10,${b - 10} 18,${b - 8} L24,${b + 9} C10,${b + 11} -4,${b + 11} -12,${b + 10} C-18,${b + 9} -20.5,${b + 5} -20,${b - 2} Z`
    : `M-20.4,${b - 6} C-8,${b - 8} 8,${b - 8} 20.4,${b - 6} C20.6,${b + 2} 20,${b + 10} 18.6,${b + 16} Q0,${b + 30} -18.6,${b + 16} C-20,${b + 10} -20.6,${b + 2} -20.4,${b - 6} Z`;

  let skirt: string | null = null;
  if (c.bottom === 'skirt') {
    skirt = sk.seated
      ? `M-21,${b - 10} C-4,${b - 12} 10,${b - 12} 18,${b - 10} C${fk[0] - 18},${fk[1] - 13} ${fk[0] + 4},${fk[1] - 12} ${fk[0] + 10},${fk[1] - 6} C${fk[0] + 13},${fk[1] - 1} ${fk[0] + 12},${fk[1] + 7} ${fk[0] + 6},${fk[1] + 10} C${fk[0] - 20},${fk[1] + 12} -8,${b + 14} -21,${b + 12} Z`
      : `M-20.4,${b - 6} C-8,${b - 8} 8,${b - 8} 20.4,${b - 6} C22.6,${b + 16} 25.6,${b + 40} 28.4,-91 C14,-86.4 -14,-86.4 -28.4,-91 C-25.6,${b + 40} -22.6,${b + 16} -20.4,${b - 6} Z`;
  } else if (c.bottom === 'longskirt') {
    skirt = sk.seated
      ? `M-21,${b - 10} C-4,${b - 12} 10,${b - 12} 18,${b - 10} C${fk[0] - 18},${fk[1] - 13} ${fk[0] + 4},${fk[1] - 12} ${fk[0] + 10},${fk[1] - 6} C${fk[0] + 12},${fk[1] + 20} ${fa[0] + 9},-50 ${fa[0] + 10},-24 C${fa[0] + 2},-21 ${fa[0] - 8},-21 ${fa[0] - 14},-24 C${fa[0] - 14},-50 ${fk[0] - 12},${fk[1] + 30} ${fk[0] - 14},${fk[1] + 10} C${fk[0] - 30},${fk[1] + 12} -8,${b + 14} -21,${b + 12} Z`
      : `M-20.4,${b - 6} C-8,${b - 8} 8,${b - 8} 20.4,${b - 6} C24,${b + 30} 29,-70 31.6,-20 C14,-15.4 -14,-15.4 -31.6,-20 C-29,-70 -24,${b + 30} -20.4,${b - 6} Z`;
  }

  return (
    <g>
      {sk.legs.map((l, i) => {
        const [h, k, a] = l.pts;
        return (
          <g key={i}>
            <Outlined>
              <Part d={thigh(dist(h, k))} a={h} b={k} fill={tone(l, skin)} />
              <Part d={shin(dist(k, a))} a={k} b={a} fill={tone(l, skin)} mirror={mirrorShin(l)} />
            </Outlined>
            <Outlined>
              <path d={SHOE} fill={tone(l, shoe)} transform={`translate(${a[0]} ${a[1] + 12}) scale(${l.dir} 1)`} />
              <path d={SOLE} fill={depth(tone(l, shoe))} transform={`translate(${a[0]} ${a[1] + 12}) scale(${l.dir} 1)`} />
            </Outlined>
          </g>
        );
      })}
      {(c.bottom === 'trousers' || c.bottom === 'shorts') &&
        (() => {
          const leg = (l: Leg) => {
            const [h, k, a] = l.pts;
            const col = tone(l, bottom);
            return c.bottom === 'trousers' ? (
              <g>
                <Part d={trouserThigh(dist(h, k))} a={h} b={k} fill={col} />
                <Part d={trouserShin(dist(k, a) - 3)} a={k} b={a} fill={col} />
              </g>
            ) : (
              <Part d={trouserThigh(dist(h, k) * 0.78)} a={h} b={k} fill={col} />
            );
          };
          // Seated, the near leg overlaps the far one and needs its own contour.
          return sk.seated ? (
            <g>
              <Outlined>{leg(farLeg)}</Outlined>
              <Outlined>
                {leg(nearLeg)}
                <path d={hips} fill={bottom} />
              </Outlined>
            </g>
          ) : (
            <Outlined>
              {leg(farLeg)}
              {leg(nearLeg)}
              <path d={hips} fill={bottom} />
            </Outlined>
          );
        })()}
      {skirt && <Outlined><path d={skirt} fill={bottom} /></Outlined>}
    </g>
  );
}

// ---- Head ------------------------------------------------------------------------------

function HairBack({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const hair = p.hair[c.hairColour];
  switch (c.hairStyle) {
    case 'long':
      return <path d="M-18,-290 C-22,-306 -12,-313 0,-313 C12,-313 22,-306 18,-290 C21,-274 22,-257 25.6,-240 C26.6,-235.6 24.6,-232 20.6,-233 C14.6,-234.4 7.6,-236 0,-236 C-7.6,-236 -14.6,-234.4 -20.6,-233 C-24.6,-232 -26.6,-235.6 -25.6,-240 C-22,-257 -21,-274 -18,-290 Z" fill={hair} />;
    case 'bun':
      return <path d="M0,-314.5 C6.4,-314.5 10,-310.6 10,-306 C10,-301.4 6.4,-298.6 0,-298.6 C-6.4,-298.6 -10,-301.4 -10,-306 C-10,-310.6 -6.4,-314.5 0,-314.5 Z" fill={hair} />;
    case 'ponytail':
      return <path d="M10,-300 C20,-302 27.4,-294 27.8,-282 C28.2,-270 24.6,-259 22.6,-247 C21,-253 19.6,-263 17.6,-272 C16,-280 13.4,-288 8.6,-293 Z" fill={hair} />;
    default:
      return null;
  }
}

function HairFront({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const hair = p.hair[c.hairColour];
  const tight = 'M-17.8,-281 C-18.6,-291 -15.6,-298.6 -9.6,-302 C-3.6,-305.2 4.6,-305.2 10.4,-302 C16,-298.6 18.8,-291 17.8,-281 C16.4,-287.6 12.6,-291.6 7,-292.6 C2.4,-293.4 -2.4,-293.4 -7,-292.6 C-12.6,-291.6 -16.4,-287.6 -17.8,-281 Z';
  switch (c.hairStyle) {
    case 'short':
      return <path d="M-17.8,-280 C-18.8,-288 -17.6,-295 -12.6,-299.6 C-8,-303.6 -1,-305 5.6,-304 C12,-303 17.6,-298.6 18.6,-291 C19,-287 18.6,-283 17.8,-279.6 C17,-284 15.6,-288 13,-290 C9,-288.6 3,-288.8 -1.6,-291 C-4.6,-288.6 -9.6,-287.6 -13.6,-288.6 C-15.6,-286.6 -17,-283.6 -17.8,-280 Z" fill={hair} />;
    case 'side':
      return <path d="M-17.8,-278 C-20,-290 -16,-301 -6,-304.6 C2,-307.6 12,-305.6 16.6,-299 C19.6,-294.6 19.6,-286 18,-279 C16.8,-285 14.6,-290 10.6,-292.6 C4,-292 -2.6,-293.6 -7,-297.6 C-9,-292 -13.6,-287.6 -17.8,-278 Z" fill={hair} />;
    case 'buzz':
      return <path d="M-17.4,-284 C-17,-294 -9.6,-301.4 0,-301.4 C9.6,-301.4 17,-294 17.4,-284 C15.6,-288.6 12,-291.2 8,-292 C4,-291.4 -4,-291.4 -8,-292 C-12,-291.2 -15.6,-288.6 -17.4,-284 Z" fill={hair} />;
    case 'long':
      return <path d="M-18.4,-268 C-21,-286 -18,-300 -8,-304.6 C0,-308 11,-306.6 16.6,-300 C20.6,-295 20.6,-284 18.6,-266 C17,-278 15,-287 11,-291.6 C5,-291 -1,-292.6 -6,-297 C-10,-288 -15,-280 -18.4,-268 Z" fill={hair} />;
    case 'bun':
    case 'ponytail':
      return <path d={tight} fill={hair} />;
    case 'curly':
      return <path d={curls(0, -287, 18.6, 15.6, 188, 352, 7, 0.64, 'L17.6,-281 C14.6,-288.6 7.6,-291.6 0,-291.6 C-7.6,-291.6 -14.6,-288.6 -17.6,-281')} fill={hair} />;
    case 'curlyshort':
      return <path d={curls(0, -288, 21, 17.4, 170, 370, 10, 0.62, 'L19.6,-279 C16.6,-289.6 8.6,-292.6 0,-292.6 C-8.6,-292.6 -16.6,-289.6 -19.6,-279')} fill={hair} />;
    case 'balding':
      return (
        <g fill={hair}>
          <path d="M-17.4,-276 C-19.6,-284 -18.6,-291 -13.6,-295 C-14.6,-290 -14.6,-284 -13.4,-277.6 C-14.6,-276.6 -16.2,-276 -17.4,-276 Z" />
          <path d="M17.4,-276 C19.6,-284 18.6,-291 13.6,-295 C14.6,-290 14.6,-284 13.4,-277.6 C14.6,-276.6 16.2,-276 17.4,-276 Z" />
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
      mouth = (
        <g>
          <path d={`M-6.5,${m - 1.5} Q0,${m - 0.4} 6.5,${m - 1.5} Q5.6,${m + 7} 0,${m + 7} Q-5.6,${m + 7} -6.5,${m - 1.5} Z`} fill={ink} />
          <path d={`M-5.6,${m - 0.9} Q0,${m + 0.2} 5.6,${m - 0.9} L5,${m + 1.4} Q0,${m + 2.4} -5,${m + 1.4} Z`} fill="#ffffff" />
        </g>
      );
      break;
    case 'smile':
      mouth = <Detail d={`M-5,${m - 0.5} Q0,${m + 4} 5,${m - 0.5}`} color={ink} />;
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
          : `M-9.5,${cy - 8} Q-7,${cy - 10} -4,${cy - 8.6} M4,${cy - 8.6} Q7,${cy - 10} 9.5,${cy - 8}`;
  return (
    <g>
      <Detail d={`M${0.8 + ex},${cy + 0.5} q1.8,2.6 -0.8,3.2`} color={ink} />
      <circle cx={-6.5 + ex} cy={eyeY} r={1.6} fill={ink} />
      <circle cx={6.5 + ex} cy={eyeY} r={1.6} fill={ink} />
      <Detail d={`M${-9.4 + ex},${eyeY - 1.4} Q${-6.5 + ex},${eyeY - 3.6} ${-3.6 + ex},${eyeY - 1.4} M${3.6 + ex},${eyeY - 1.4} Q${6.5 + ex},${eyeY - 3.6} ${9.4 + ex},${eyeY - 1.4}`} color={ink} />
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
    const face = 'M0,-297 C8.6,-297 14.2,-291 14.2,-282.6 C14.2,-272 8,-263.6 0,-263.6 C-8,-263.6 -14.2,-272 -14.2,-282.6 C-14.2,-291 -8.6,-297 0,-297 Z';
    return (
      <g>
        <Outlined><path d="M0,-306.6 C-14,-306.6 -23,-298.6 -24.6,-286 C-26,-272 -25,-262 -27,-252 C-29,-242 -33,-234 -34,-228 C-22,-220 -10,-216 0,-215 C10,-216 22,-220 34,-228 C33,-234 29,-242 27,-252 C25,-262 26,-272 24.6,-286 C23,-298.6 14,-306.6 0,-306.6 Z" fill={scarf} /></Outlined>
        <path d="M-26.6,-250 C-18,-239 -5,-235 9,-237.6 C3,-231 -10,-229.4 -21,-235.6 C-24,-239 -25.6,-244 -26.6,-250 Z" fill={depth(scarf)} />
        <path d={face} fill={depth(scarf)} transform="translate(0 -282) scale(1.13 1.1) translate(0 282)" />
        <Outlined><path d={face} fill={skin} /></Outlined>
        <Face c={c} p={p} cy={-281} />
      </g>
    );
  }
  return (
    <g>
      <Outlined>
        <path d={EAR_L} fill={skin} />
        <path d={EAR_R} fill={skin} />
        <path d={HEAD} fill={skin} />
      </Outlined>
      <Face c={c} p={p} cy={HEAD_Y} />
      <Outlined><HairFront c={c} p={p} /></Outlined>
    </g>
  );
}

// ---- Wheelchair ----------------------------------------------------------------------------

function WheelchairBack({ p }: { p: Palette }) {
  return (
    <g>
      <rect x={-31} y={-204} width={13} height={94} rx={5} fill={p.n5} />
      <Limb pts={[[-25, -200], [-36, -202]]} widths={[6, 6]} fill={p.n4} />
      <Limb pts={[[-22, -114], [56, -114], [70, -20], [88, -20]]} widths={[5, 5, 5, 5]} fill={p.n4} />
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
  const hs = c.age === 'child' ? 1.04 : 1.2; // heads read large, as in the reference
  const neckTop = (-262 + sk.dy) * bs;
  const headT = `translate(0 ${neckTop}) scale(${hs}) translate(0 262)`;
  const skin = p.skin[c.skin];
  return (
    <g>
      <g transform={`scale(${bs})`}>{c.body === 'wheelchair' && <Outlined><WheelchairBack p={p} /></Outlined>}</g>
      <g transform={headT}><Outlined><HairBack c={c} p={p} /></Outlined></g>
      <g transform={`scale(${bs})`}>
        {!sk.arms.L.front && <ArmPart arm={sk.arms.L} c={c} p={p} isRight={false} />}
        {!sk.arms.R.front && <ArmPart arm={sk.arms.R} c={c} p={p} isRight />}
        <Legs c={c} p={p} sk={sk} />
        <Outlined><path d={NECK} fill={skin} transform={`translate(0 ${sk.dy})`} /></Outlined>
        <Outlined><Torso c={c} p={p} dy={sk.dy} /></Outlined>
      </g>
      <g transform={headT}><Head c={c} p={p} /></g>
      <g transform={`scale(${bs})`}>
        {sk.arms.L.front && <ArmPart arm={sk.arms.L} c={c} p={p} isRight={false} />}
        {sk.arms.R.front && <ArmPart arm={sk.arms.R} c={c} p={p} isRight />}
        {c.body === 'wheelchair' && <Outlined><WheelchairFront p={p} /></Outlined>}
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
