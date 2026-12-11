// Code-built people. Origin is the point between the feet; up is negative y.
// Body parts are generated from a pose skeleton, so any top, bottom, hair or
// accessory works with any pose.
import type { ReactNode } from 'react';
import type { CharacterConfig, Palette } from '../engine/types';
import { roleHex } from '../engine/color';
import { Cloud, Line, Shape, SW, Tube, add, angle, lerp, type Pt } from './primitives';

type Arm = { pts: [Pt, Pt, Pt]; front: boolean };
type Leg = { pts: [Pt, Pt, Pt]; dir: 1 | -1 };

const ARM_W = 11;
const LEG_W = 14;

interface Skeleton {
  dy: number; // upper-body drop when seated
  hipY: number;
  legs: [Leg, Leg]; // back leg first
  arms: { L: Arm; R: Arm };
  seated: boolean;
}

function skeleton(c: CharacterConfig): Skeleton {
  const seated = c.body === 'sit' || c.body === 'wheelchair';
  const dy = seated ? 38 : 0;
  const sh = (x: number): Pt => [x * 0.9, -232 + dy];
  const at = (x: number, y: number): Pt => [x, y + dy];

  let legs: [Leg, Leg];
  if (c.body === 'walk') {
    legs = [
      { pts: [[-10, -148], [-19, -80], [-30, -10]], dir: -1 },
      { pts: [[10, -148], [9, -78], [20, -10]], dir: 1 },
    ];
  } else if (c.body === 'sit') {
    legs = [
      { pts: [[-4, -112], [56, -115], [58, -10]], dir: 1 },
      { pts: [[10, -108], [70, -108], [72, -10]], dir: 1 },
    ];
  } else if (c.body === 'wheelchair') {
    legs = [
      { pts: [[-4, -112], [56, -115], [62, -30]], dir: 1 },
      { pts: [[10, -108], [70, -108], [76, -30]], dir: 1 },
    ];
  } else {
    legs = [
      { pts: [[-10, -148], [-11, -78], [-13, -10]], dir: -1 },
      { pts: [[10, -148], [11, -78], [13, -10]], dir: 1 },
    ];
  }

  const down = (side: -1 | 1): Arm => ({ pts: [sh(24 * side), at(30 * side, -186), at(32 * side, -138)], front: false });
  let L = down(-1);
  let R = down(1);
  switch (c.arms) {
    case 'wave':
      R = { pts: [sh(24), at(50, -252), at(57, -298)], front: false };
      break;
    case 'hold':
      R = { pts: [sh(24), at(31, -184), at(9, -197)], front: true };
      break;
    case 'talk':
      R = { pts: [sh(24), at(37, -188), at(53, -214)], front: false };
      break;
    case 'present':
      R = { pts: [sh(24), at(54, -222), at(88, -238)], front: false };
      break;
    case 'type':
      L = { pts: [sh(-24), at(-27, -187), at(-2, -181)], front: true };
      R = { pts: [sh(24), at(29, -187), at(16, -183)], front: true };
      break;
    case 'lap':
      L = { pts: [sh(-24), at(-30, -190), at(18, -157)], front: true };
      R = { pts: [sh(24), at(32, -190), at(44, -155)], front: true };
      break;
  }
  return { dy, hipY: seated ? -110 : -148, legs, arms: { L, R }, seated };
}

// ---- Held objects (drawn at the hand, under the fingers) -----------------

function Held({ c, p, at, ang }: { c: CharacterConfig; p: Palette; at: Pt; ang: number }) {
  const ink = p.ink;
  const fill = roleHex(p, c.holdColour);
  const t = `translate(${at[0]} ${at[1]})`;
  switch (c.holding) {
    case 'phone':
      return (
        <g transform={`${t} rotate(-12)`}>
          <rect x={-7} y={-22} width={14} height={24} rx={3} fill={fill} stroke={ink} strokeWidth={SW} />
          <rect x={-4} y={-19} width={8} height={15} rx={1.5} fill={p.paper} />
        </g>
      );
    case 'tablet':
      return (
        <g transform={`${t} rotate(-8)`}>
          <rect x={-22} y={-34} width={34} height={42} rx={4} fill={fill} stroke={ink} strokeWidth={SW} />
          <rect x={-18} y={-30} width={26} height={33} rx={2} fill={p.paper} />
          <Line d="M-14,-24 h16 M-14,-18 h12 M-14,-12 h14" ink={p.n3} sw={2} />
        </g>
      );
    case 'document':
      return (
        <g transform={`${t} rotate(-6)`}>
          <Shape d="M-20,-36 h22 l8,8 v36 h-30 Z" fill={p.paper} ink={ink} />
          <rect x={-15} y={-29} width={12} height={4} rx={1} fill={fill} />
          <Line d="M-15,-19 h18 M-15,-12 h16 M-15,-5 h12" ink={p.n3} sw={2} />
        </g>
      );
    case 'mic':
      return (
        <g transform={`${t} rotate(${ang - 90 + 20})`}>
          <Tube pts={[[0, 2], [0, 22]]} w={6} fill={p.n5} ink={ink} />
          <circle cx={0} cy={-4} r={8} fill={fill} stroke={ink} strokeWidth={SW} />
        </g>
      );
    case 'cup':
      return (
        <g transform={t}>
          <Shape d="M-9,-16 h18 l-2,20 h-14 Z" fill={fill} ink={ink} />
          <Line d="M9,-11 q7,0 6,7 q-1,5 -7,4" ink={ink} />
        </g>
      );
    case 'pen':
      return (
        <g transform={`${t} rotate(${ang - 40})`}>
          <Tube pts={[[0, -2], [0, -24]]} w={4} fill={fill} ink={ink} />
        </g>
      );
    default:
      return null;
  }
}

// ---- Arms -----------------------------------------------------------------

function ArmPart({ arm, c, p, isRight }: { arm: Arm; c: CharacterConfig; p: Palette; isRight: boolean }) {
  const ink = p.ink;
  const skin = p.skin[c.skin];
  const top = roleHex(p, c.topColour);
  const [s, e, h] = arm.pts;
  const longSleeve = c.top === 'longsleeve' || c.top === 'collar' || c.top === 'blazer';
  const sleeve: Pt[] = longSleeve ? [s, e, lerp(e, h, 0.8)] : [s, lerp(s, e, 0.6)];
  const a = angle(e, h);
  const handC = add(h, Math.cos((a * Math.PI) / 180) * 3, Math.sin((a * Math.PI) / 180) * 3);
  const holds = isRight && c.holding !== 'none';
  return (
    <g>
      <Tube pts={[s, e, h]} w={ARM_W} fill={skin} ink={ink} />
      <Tube pts={sleeve} w={ARM_W + (longSleeve ? 5 : 7)} fill={top} ink={ink} />
      {!isRight && c.stick && (
        <Tube pts={[add(h, 2, 12), [h[0] - 3, -2]]} w={4} fill={p.brown} ink={ink} />
      )}
      {!isRight && c.stick && <Line d={`M${h[0] + 2},${h[1] + 6} q0,-12 10,-12 q6,0 6,6`} ink={ink} sw={SW + 1.5} />}
      {holds && <Held c={c} p={p} at={handC} ang={a} />}
      <ellipse
        cx={handC[0]}
        cy={handC[1]}
        rx={8.5}
        ry={7}
        transform={`rotate(${a} ${handC[0]} ${handC[1]})`}
        fill={skin}
        stroke={ink}
        strokeWidth={SW}
      />
    </g>
  );
}

// ---- Torso and clothes ------------------------------------------------------

function Torso({ c, p, dy }: { c: CharacterConfig; p: Palette; dy: number }) {
  const ink = p.ink;
  const top = roleHex(p, c.topColour);
  const t = -240 + dy;
  const b = (c.top === 'tunic' ? -132 : -144) + dy;
  const d = `M-13,${t} Q0,${t + 5} 13,${t} L21,${t + 1} Q28,${t + 3} 28,${t + 11} L24,${b} Q0,${b + 4} -24,${b} L-28,${t + 11} Q-28,${t + 3} -21,${t + 1} Z`;
  return (
    <g>
      <Shape d={d} fill={top} ink={ink} />
      {c.top === 'tee' && <Line d={`M-11,${t + 1} Q0,${t + 9} 11,${t + 1}`} ink={ink} />}
      {c.top === 'longsleeve' && <Line d={`M-11,${t + 1} Q0,${t + 9} 11,${t + 1}`} ink={ink} />}
      {c.top === 'collar' && (
        <g>
          <Line d={`M0,${t + 12} V${b - 6}`} ink={ink} sw={1.8} />
          <circle cx={0} cy={t + 26} r={1.6} fill={ink} />
          <circle cx={0} cy={t + 42} r={1.6} fill={ink} />
          <Shape d={`M-13,${t - 1} L-1,${t + 12} L-10,${t + 13} Z`} fill={p.paper} ink={ink} sw={2} />
          <Shape d={`M13,${t - 1} L1,${t + 12} L10,${t + 13} Z`} fill={p.paper} ink={ink} sw={2} />
        </g>
      )}
      {c.top === 'blouse' && (
        <Shape d={`M-14,${t} Q-15,${t + 11} -1,${t + 9} L1,${t + 9} Q15,${t + 11} 14,${t} Q0,${t + 5} -14,${t} Z`} fill={p.paper} ink={ink} sw={2} />
      )}
      {c.top === 'blazer' && (
        <g>
          <Shape d={`M-11,${t} L0,${t + 34} L11,${t} Q0,${t + 5} -11,${t} Z`} fill={p.paper} ink={ink} sw={2} />
          <Line d={`M-12,${t} L-3,${t + 38} M12,${t} L3,${t + 38} M-3,${t + 38} L0,${b} M3,${t + 38} L0,${b}`} ink={ink} sw={2} />
          <circle cx={5} cy={t + 56} r={1.8} fill={ink} />
        </g>
      )}
      {c.top === 'tunic' && (
        <g>
          <Line d={`M-10,${t + 1} L0,${t + 15} L10,${t + 1}`} ink={ink} />
          <rect x={7} y={t + 34} width={11} height={10} rx={1.5} fill="none" stroke={ink} strokeWidth={2} />
          <Line d={`M11,${t + 34} v-5`} ink={ink} sw={2} />
        </g>
      )}
      {c.lanyard && (
        <g>
          <Line d={`M-9,${t + 2} L-2,${t + 40} M9,${t + 2} L2,${t + 40}`} ink={roleHex(p, c.holdColour)} sw={2.2} />
          <rect x={-7} y={t + 39} width={14} height={18} rx={2} fill={p.paper} stroke={ink} strokeWidth={2} />
          <rect x={-4} y={t + 43} width={8} height={4} rx={1} fill={roleHex(p, c.holdColour)} />
        </g>
      )}
    </g>
  );
}

function Legs({ c, p, sk }: { c: CharacterConfig; p: Palette; sk: Skeleton }) {
  const ink = p.ink;
  const skin = p.skin[c.skin];
  const bottom = roleHex(p, c.bottomColour);
  const shoe = roleHex(p, c.shoeColour);
  const b = sk.hipY;
  const front = sk.legs[1].pts;

  const trouserLegs = sk.legs.map((l) => {
    const [h, k, a] = l.pts;
    if (c.bottom === 'trousers') return [h, k, add(a, 0, -4)] as Pt[];
    if (c.bottom === 'shorts') return [h, lerp(h, k, 0.82)] as Pt[];
    return null;
  });

  const hipBlock = sk.seated
    ? `M-23,${b - 6} L20,${b - 6} L26,${b + 9} L-23,${b + 9} Z`
    : `M-23,${b - 2} L23,${b - 2} L20,${b + 18} L-20,${b + 18} Z`;

  let skirt: string | null = null;
  if (c.bottom === 'skirt') {
    skirt = sk.seated
      ? `M-24,${b - 8} L18,${b - 8} L${front[1][0] + 10},${front[1][1] - 10} L${front[1][0] + 12},${front[1][1] + 12} L-24,${b + 16} Z`
      : `M-23,${b - 2} L23,${b - 2} L32,-72 Q0,-67 -32,-72 Z`;
  } else if (c.bottom === 'longskirt') {
    skirt = sk.seated
      ? `M-24,${b - 8} L18,${b - 8} L${front[1][0] + 10},${front[1][1] - 10} L${front[2][0] + 10},-26 Q${front[2][0] - 6},-22 ${front[2][0] - 18},-26 L${front[1][0] - 16},${front[1][1] + 12} L-24,${b + 16} Z`
      : `M-23,${b - 2} L23,${b - 2} L35,-16 Q0,-11 -35,-16 Z`;
  }

  return (
    <g>
      {sk.legs.map((l, i) => (
        <Tube key={`leg${i}`} pts={l.pts} w={LEG_W} fill={skin} ink={ink} />
      ))}
      {sk.legs.map((l, i) => (
        <ellipse key={`shoe${i}`} cx={l.pts[2][0] + l.dir * 6} cy={l.pts[2][1] + 4} rx={12} ry={6.5} fill={shoe} stroke={ink} strokeWidth={SW} />
      ))}
      {(c.bottom === 'trousers' || c.bottom === 'shorts') && (
        <g>
          <path d={hipBlock} fill={bottom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          {trouserLegs.map((pts, i) => pts && <Tube key={`tl${i}`} pts={pts} w={LEG_W + 7} fill={bottom} ink={ink} />)}
          {/* cover the tube caps where both legs meet the hips */}
          <path d={sk.seated ? `M-20,${b - 3} L18,${b - 3} L22,${b + 6} L-20,${b + 6} Z` : `M-20,${b + 1} L20,${b + 1} L18,${b + 15} L-18,${b + 15} Z`} fill={bottom} />
        </g>
      )}
      {skirt && <Shape d={skirt} fill={bottom} ink={ink} />}
    </g>
  );
}

// ---- Head ---------------------------------------------------------------------

function HairBack({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const ink = p.ink;
  const hair = p.hair[c.hairColour];
  switch (c.hairStyle) {
    case 'long':
      return <Shape d="M-22,-282 C-26,-312 26,-312 22,-282 C26,-262 28,-240 30,-226 Q0,-219 -30,-226 C-28,-240 -26,-262 -22,-282 Z" fill={hair} ink={ink} />;
    case 'bun':
      return <circle cx={0} cy={-309} r={10} fill={hair} stroke={ink} strokeWidth={SW} />;
    case 'ponytail':
      return <Tube pts={[[12, -298], [24, -292], [30, -272], [27, -250]]} w={12} fill={hair} ink={ink} />;
    default:
      return null;
  }
}

function HairFront({ c, p }: { c: CharacterConfig; p: Palette }) {
  if (c.hijab) return null;
  const ink = p.ink;
  const hair = p.hair[c.hairColour];
  const tight = 'M-21,-276 C-22,-298 -10,-306 0,-306 C10,-306 22,-298 21,-276 C17,-290 9,-293 0,-293 C-9,-293 -17,-290 -21,-276 Z';
  switch (c.hairStyle) {
    case 'short':
      return <Shape d="M-21,-276 C-23,-300 -10,-308 1,-307 C14,-306 24,-297 21,-275 C19,-285 13,-290 4,-290 C-2,-285 -12,-288 -17,-283 C-19,-281 -20,-279 -21,-276 Z" fill={hair} ink={ink} />;
    case 'side':
      return <Shape d="M-21,-273 C-25,-302 -6,-311 6,-308 C20,-305 26,-292 21,-271 C19,-284 14,-291 6,-291 C0,-291 -6,-288 -10,-294 C-13,-286 -17,-280 -21,-273 Z" fill={hair} ink={ink} />;
    case 'buzz':
      return <Shape d="M-20,-281 C-20,-298 -10,-304 0,-304 C10,-304 20,-298 20,-281 C16,-291 8,-294 0,-294 C-8,-294 -16,-291 -20,-281 Z" fill={hair} ink={ink} />;
    case 'long':
      return <Shape d="M-22,-264 C-26,-302 -6,-311 6,-308 C20,-305 27,-290 22,-262 C20,-280 15,-290 6,-291 C-1,-290 -8,-287 -12,-292 C-15,-284 -19,-276 -22,-264 Z" fill={hair} ink={ink} />;
    case 'bun':
    case 'ponytail':
      return <Shape d={tight} fill={hair} ink={ink} />;
    case 'curly': {
      const circles: [number, number, number][] = [[0, -296, 13]];
      for (let a = -165; a <= -15; a += 25) {
        const r = (a * Math.PI) / 180;
        circles.push([Math.cos(r) * 19, -286 + Math.sin(r) * 17, 8]);
      }
      return <Cloud circles={circles} fill={hair} ink={ink} />;
    }
    case 'curlyshort': {
      const circles: [number, number, number][] = [[0, -297, 15]];
      for (let a = -180; a <= 0; a += 22) {
        const r = (a * Math.PI) / 180;
        circles.push([Math.cos(r) * 22, -284 + Math.sin(r) * 19, 9.5]);
      }
      return <Cloud circles={circles} fill={hair} ink={ink} />;
    }
    case 'balding':
      return (
        <g>
          <Shape d="M-20,-272 C-24,-282 -21,-291 -14,-294 C-16,-287 -16,-280 -16,-273 Z" fill={hair} ink={ink} sw={2.2} />
          <Shape d="M20,-272 C24,-282 21,-291 14,-294 C16,-287 16,-280 16,-273 Z" fill={hair} ink={ink} sw={2.2} />
        </g>
      );
  }
}

function Face({ c, p }: { c: CharacterConfig; p: Palette }) {
  const ink = p.ink;
  const lookUp = c.expression === 'thinking';
  const ex = lookUp ? -2 : 0;
  const ey = lookUp ? -281 : -279;
  const browY = c.expression === 'surprised' ? -290 : -287;
  let brows = `M-11,${browY} L-4,${browY - 1} M4,${browY - 1} L11,${browY}`;
  if (c.expression === 'worried') brows = `M-11,-286 L-4,-289 M4,-289 L11,-286`;
  if (c.expression === 'thinking') brows = `M-11,-287 L-4,-288 M4,-291 L11,-289`;

  let mouth: ReactNode;
  switch (c.expression) {
    case 'happy':
      mouth = <Shape d="M-8,-268 Q0,-258 8,-268 Z" fill={p.paper} ink={ink} sw={2.2} />;
      break;
    case 'smile':
      mouth = <Line d="M-6,-267 Q0,-262 6,-267" ink={ink} sw={2.2} />;
      break;
    case 'neutral':
      mouth = <Line d="M-4,-265 L4,-265" ink={ink} sw={2.2} />;
      break;
    case 'talking':
      mouth = <ellipse cx={0.5} cy={-265} rx={4.2} ry={3.4} fill={p.n5} stroke={ink} strokeWidth={2} />;
      break;
    case 'thinking':
      mouth = <Line d="M-3,-265 Q1,-266.5 5,-264" ink={ink} sw={2.2} />;
      break;
    case 'worried':
      mouth = <Line d="M-6,-264 Q-3,-267 0,-264 Q3,-261 6,-264" ink={ink} sw={2.2} />;
      break;
    case 'surprised':
      mouth = <ellipse cx={0} cy={-264} rx={3} ry={4} fill={p.n5} stroke={ink} strokeWidth={2} />;
      break;
  }

  return (
    <g>
      <circle cx={-7.5 + ex} cy={ey} r={2.3} fill={ink} />
      <circle cx={7.5 + ex} cy={ey} r={2.3} fill={ink} />
      <Line d={brows} ink={ink} sw={2.2} />
      <Line d="M0.5,-277 q3.5,6 -1.5,7.5" ink={ink} sw={2} />
      {mouth}
      {c.age === 'older' && <Line d="M-15,-269 q1.5,3 4,4 M15,-269 q-1.5,3 -4,4" ink={ink} sw={1.6} opacity={0.7} />}
      {c.glasses && (
        <g fill="none" stroke={ink} strokeWidth={2}>
          <circle cx={-7.5} cy={-279} r={6.5} />
          <circle cx={7.5} cy={-279} r={6.5} />
          <path d="M-1.5,-280 Q0,-282 1.5,-280 M-14,-280 L-19,-282 M14,-280 L19,-282" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function HeadFront({ c, p }: { c: CharacterConfig; p: Palette }) {
  const ink = p.ink;
  const skin = p.skin[c.skin];
  if (c.hijab) {
    const scarf = roleHex(p, c.hijabColour);
    return (
      <g>
        <Shape d="M0,-310 C-28,-310 -31,-287 -30,-267 C-30,-251 -34,-239 -38,-223 Q0,-212 38,-223 C34,-239 30,-251 30,-267 C31,-287 28,-310 0,-310 Z" fill={scarf} ink={ink} />
        <Line d="M-24,-238 Q0,-229 22,-243" ink={ink} sw={2} opacity={0.55} />
        <ellipse cx={0} cy={-276} rx={16.5} ry={20} fill={skin} stroke={ink} strokeWidth={SW} />
        <Face c={c} p={p} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={-19.5} cy={-278} r={5} fill={skin} stroke={ink} strokeWidth={SW} />
      <circle cx={19.5} cy={-278} r={5} fill={skin} stroke={ink} strokeWidth={SW} />
      <ellipse cx={0} cy={-280} rx={20} ry={23} fill={skin} stroke={ink} strokeWidth={SW} />
      <Face c={c} p={p} />
      <HairFront c={c} p={p} />
    </g>
  );
}

// ---- Wheelchair -----------------------------------------------------------------

function WheelchairBack({ p }: { p: Palette }) {
  const ink = p.ink;
  return (
    <g>
      <Tube pts={[[-30, -196], [-24, -112], [56, -112]]} w={5} fill={p.n5} ink={ink} />
      <Tube pts={[[-30, -196], [-46, -199]]} w={6} fill={p.n4} ink={ink} />
    </g>
  );
}

function WheelchairFront({ p }: { p: Palette }) {
  const ink = p.ink;
  const spokes = [0, 45, 90, 135].map((a) => {
    const r = (a * Math.PI) / 180;
    return `M${-6 + Math.cos(r) * 40},${-48 + Math.sin(r) * 40} L${-6 - Math.cos(r) * 40},${-48 - Math.sin(r) * 40}`;
  });
  return (
    <g>
      <circle cx={-6} cy={-48} r={46} fill="none" stroke={ink} strokeWidth={9 + SW * 2} />
      <circle cx={-6} cy={-48} r={46} fill="none" stroke={p.n5} strokeWidth={9} />
      <Line d={spokes.join(' ')} ink={p.n4} sw={1.6} />
      <circle cx={-6} cy={-48} r={5} fill={p.n3} stroke={ink} strokeWidth={2} />
      <Tube pts={[[48, -110], [70, -26], [90, -26]]} w={4} fill={p.n5} ink={ink} />
      <circle cx={74} cy={-8} r={8} fill={p.n5} stroke={ink} strokeWidth={SW} />
    </g>
  );
}

// ---- Character ------------------------------------------------------------------

export function Character({ c, p }: { c: CharacterConfig; p: Palette }) {
  const sk = skeleton(c);
  const bs = c.age === 'child' ? 0.6 : 1;
  const hs = c.age === 'child' ? 0.86 : 1;
  const neckTop = (-256 + sk.dy) * bs;
  const headT = `translate(0 ${neckTop}) scale(${hs}) translate(0 256)`;
  const ink = p.ink;
  const skin = p.skin[c.skin];

  return (
    <g>
      <g transform={`scale(${bs})`}>
        {c.body === 'wheelchair' && <WheelchairBack p={p} />}
      </g>
      <g transform={headT}>
        <HairBack c={c} p={p} />
      </g>
      <g transform={`scale(${bs})`}>
        {!sk.arms.L.front && <ArmPart arm={sk.arms.L} c={c} p={p} isRight={false} />}
        {!sk.arms.R.front && <ArmPart arm={sk.arms.R} c={c} p={p} isRight />}
        <Legs c={c} p={p} sk={sk} />
        <Tube pts={[[0, -240 + sk.dy], [0, -260 + sk.dy]]} w={10} fill={skin} ink={ink} />
        <Torso c={c} p={p} dy={sk.dy} />
      </g>
      <g transform={headT}>
        <HeadFront c={c} p={p} />
      </g>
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
