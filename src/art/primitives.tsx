// Shared drawing primitives for the flat, outlined style.
import type { ReactNode } from 'react';

/** Outline weight for every shape, in art units at scale 1. */
export const SW = 2.6;

export type Pt = readonly [number, number];

const ptsAttr = (pts: readonly Pt[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/**
 * An outlined tube along a polyline: arms, legs, sleeves, trouser legs.
 * Drawn as a wide ink stroke under a narrower fill stroke, so overlapping
 * tubes merge into one clean silhouette.
 */
export function Tube({ pts, w, fill, ink }: { pts: readonly Pt[]; w: number; fill: string; ink: string }) {
  const p = ptsAttr(pts);
  return (
    <g>
      <polyline points={p} fill="none" stroke={ink} strokeWidth={w + SW * 2} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={p} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Several circles merged into one outlined cloud (curly hair, bushes, clouds). */
export function Cloud({ circles, fill, ink }: { circles: readonly (readonly [number, number, number])[]; fill: string; ink: string }) {
  return (
    <g>
      {circles.map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={r + SW} fill={ink} />
      ))}
      {circles.map(([x, y, r], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
    </g>
  );
}

/** Filled path with the standard outline. */
export function Shape({ d, fill, ink, sw = SW }: { d: string; fill: string; ink: string; sw?: number }) {
  return <path d={d} fill={fill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Stroke-only line in ink. */
export function Line({ d, ink, sw = SW, opacity }: { d: string; ink: string; sw?: number; opacity?: number }) {
  return <path d={d} fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;
}

export function G({ children, t }: { children: ReactNode; t?: string }) {
  return <g transform={t}>{children}</g>;
}

export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const add = (a: Pt, dx: number, dy: number): Pt => [a[0] + dx, a[1] + dy];
export const angle = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
