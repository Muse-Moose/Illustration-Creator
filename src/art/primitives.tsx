// Shared drawing primitives for the flat, outlined style.
//
// Rules every piece of art follows:
// 1. Shapes are flat fills with no shading or gradients.
// 2. Every part is wrapped in <Outlined>: one near-black contour around its
//    silhouette only, so a body part never shows internal seams, while a
//    part that overlaps another (a hand over a sleeve, an arm over a torso)
//    gets a line where it overlaps.
// 3. Outlines and detail lines share ONE width in scene units, whatever
//    the item's scale.
import { createContext, useContext, type ReactNode } from 'react';

export type Pt = readonly [number, number];

/** Outline and detail line width in scene units. */
export const LINE = 1.3;
/** The one line colour: near-black, as in the reference vectors. */
export const OUTLINE = '#111111';

/** Current item scale, so detail lines can stay one width across items. */
export const ScaleContext = createContext(1);
/** Detail line width in the current item's local units. */
export const useLine = () => LINE / useContext(ScaleContext);

/**
 * Draws its children twice: first with a thick dark stroke (which shows only
 * outside the silhouette), then plain on top. The result is a single clean
 * contour around the union of the children.
 */
export function Outlined({ children }: { children: ReactNode }) {
  const w = useLine();
  return (
    <g>
      <g stroke={OUTLINE} strokeWidth={w * 2} strokeLinejoin="round" strokeLinecap="round">
        {children}
      </g>
      {children}
    </g>
  );
}

export function Detail({ d, color, opacity, dash }: { d: string; color: string; opacity?: number; dash?: boolean }) {
  const w = useLine();
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={dash ? `${w * 3} ${w * 3}` : undefined}
    />
  );
}

export function DetailCircle({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={useLine()} />;
}

const norm = (x: number, y: number): Pt => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

/**
 * A tapered limb along joints, as one continuous filled shape:
 * an offset polygon plus round joints and caps. widths[i] is the
 * thickness at pts[i].
 */
export function Limb({ pts, widths, fill, flatEnd }: { pts: readonly Pt[]; widths: readonly number[]; fill: string; flatEnd?: boolean }) {
  const n = pts.length;
  // One tapered quad per segment, joined by round joints. Convex pieces can't
  // fold over themselves, so sharp elbows and knees stay clean.
  const segs: string[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const [dx, dy] = norm(b[0] - a[0], b[1] - a[1]);
    const ha = widths[i] / 2;
    const hb = widths[i + 1] / 2;
    const q: Pt[] = [
      [a[0] - dy * ha, a[1] + dx * ha],
      [b[0] - dy * hb, b[1] + dx * hb],
      [b[0] + dy * hb, b[1] - dx * hb],
      [a[0] + dy * ha, a[1] - dx * ha],
    ];
    segs.push('M' + q.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' L') + ' Z');
  }
  return (
    <g fill={fill}>
      <path d={segs.join(' ')} />
      {pts.map((p, i) => (flatEnd && i === n - 1 ? null : <circle key={i} cx={p[0]} cy={p[1]} r={widths[i] / 2} />))}
    </g>
  );
}

/** Several circles as one silhouette (curly hair, bushes, clouds). */
export function Blob({ circles, fill }: { circles: readonly (readonly [number, number, number])[]; fill: string }) {
  return (
    <g fill={fill}>
      {circles.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

export function G({ children, t }: { children: ReactNode; t?: string }) {
  return <g transform={t}>{children}</g>;
}

export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const add = (a: Pt, dx: number, dy: number): Pt => [a[0] + dx, a[1] + dy];
export const angle = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
