// Authored vector paths for body parts.
// Each limb part is drawn pointing DOWN its own axis, from the joint at (0,0)
// to the next joint at (0, L), so it can be generated at any length and then
// rotated into a pose. Contours follow real anatomy: deltoid and bicep on the
// upper arm, taper to the wrist, thigh to knee, calf on the shin.

const f = (n: number) => +n.toFixed(2);

/** Upper arm, skin. Rounded at both ends so it merges into shoulder and elbow. */
export function upperArm(L: number, w = 9.2) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.9)},${f(L * 0.28)} ${f(-h + 0.2)},${f(L * 0.72)} ${f(-h + 1.1)},${L} C${f(-h + 1.2)},${f(L + 5.4)} ${f(h - 1.2)},${f(L + 5.4)} ${f(h - 1.1)},${L} C${f(h - 0.3)},${f(L * 0.7)} ${f(h + 0.8)},${f(L * 0.3)} ${h},0 C${f(h - 0.4)},-6.2 ${f(-h + 0.4)},-6.2 ${-h},0 Z`;
}

/** Forearm, skin: fuller below the elbow, narrow at the wrist. */
export function forearm(L: number, w = 8) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.7)},${f(L * 0.3)} ${f(-h + 0.7)},${f(L * 0.8)} ${f(-h + 1.2)},${L} L${f(h - 1.2)},${L} C${f(h - 0.4)},${f(L * 0.75)} ${f(h + 0.8)},${f(L * 0.28)} ${h},0 C${f(h - 0.3)},-5.2 ${f(-h + 0.3)},-5.2 ${-h},0 Z`;
}

/** Open hand pointing down, thumb towards +x. Mirror with scale(-1,1). */
export const HAND =
  'M-4.6,-0.6 C-6.2,1.8 -6.6,5.6 -6.2,8.6 L-6.3,13.6 C-6.3,15.4 -4.3,15.4 -4.3,13.6 L-4.2,11 L-4,16 C-3.9,17.8 -1.8,17.8 -1.9,16 L-2,11.4 L-1.5,16.8 C-1.3,18.6 0.8,18.4 0.6,16.6 L0.2,11.4 L1.5,15.8 C1.9,17.4 3.8,16.9 3.4,15.3 L2.5,10.6 C3,9.4 4,8.8 5.4,9.6 C7,10.4 8.6,9.4 7.7,8 C6.6,6.2 5.5,3.8 4.7,1.4 C3.7,-1 -2,-2 -4.6,-0.6 Z';

/** Hand pointing along its axis: a fist with the index finger out, thumb towards +x. */
export const POINT =
  'M-4.4,-0.4 C-6.2,2.2 -6.4,7 -5,10 C-3.8,12.4 -1.6,13.2 0.4,12.8 L0.6,22.4 C0.7,24.2 3,24.2 3,22.4 L3.2,12 C5.4,10.6 6.4,7 5.6,3.6 C7.2,3.8 8.4,2.6 7.8,1.2 C7,-0.4 4.2,-1.4 1.4,-1.8 C-1,-2 -3.2,-1.6 -4.4,-0.4 Z';

/** Closed hand gripping something (fist seen from the side), thumb on top. */
export const FIST =
  'M-4.6,0 C-6.4,2.4 -6.6,8 -5,11.6 C-3.6,14.6 1.6,15.2 4.4,13 C6.6,11.2 6.8,6.2 5.6,3.4 C7.4,3.6 8.6,2.4 8,1 C7.2,-0.6 4.4,-1.6 1.4,-1.8 C-1,-2 -3.4,-1.4 -4.6,0 Z';

/** Thigh, skin. */
export function thigh(L: number, w = 14) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.9)},${f(L * 0.34)} ${f(-h + 1.6)},${f(L * 0.8)} ${f(-h + 2.6)},${L} C${f(-h + 2.8)},${f(L + 6.4)} ${f(h - 2.8)},${f(L + 6.4)} ${f(h - 2.6)},${L} C${f(h - 1.4)},${f(L * 0.74)} ${f(h + 1)},${f(L * 0.3)} ${h},0 C${f(h - 0.6)},-7 ${f(-h + 0.6)},-7 ${-h},0 Z`;
}

/** Shin with a calf curve on the back (-x) side, narrow at the ankle. */
export function shin(L: number, w = 9.6) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 1.8)},${f(L * 0.2)} ${f(-h - 1.4)},${f(L * 0.46)} ${f(-h + 0.4)},${f(L * 0.66)} C${f(-h + 1.4)},${f(L * 0.84)} ${f(-h + 1.6)},${f(L * 0.95)} ${f(-h + 1.8)},${L} L${f(h - 1.6)},${L} C${f(h - 1.4)},${f(L * 0.88)} ${f(h - 0.8)},${f(L * 0.62)} ${f(h - 0.2)},${f(L * 0.42)} C${f(h + 0.4)},${f(L * 0.24)} ${f(h + 0.4)},${f(L * 0.08)} ${h},0 C${f(h - 0.4)},-6 ${f(-h + 0.4)},-6 ${-h},0 Z`;
}

/** Trouser thigh: a straight, slightly tapered drape. */
export function trouserThigh(L: number, w = 19) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.4)},${f(L * 0.4)} ${f(-h + 1.6)},${f(L * 0.85)} ${f(-h + 2.4)},${L} C${f(-h + 2.4)},${f(L + 7.6)} ${f(h - 2.4)},${f(L + 7.6)} ${f(h - 2.4)},${L} C${f(h - 1.6)},${f(L * 0.8)} ${f(h + 0.4)},${f(L * 0.36)} ${h},0 C${f(h - 0.6)},-8 ${f(-h + 0.6)},-8 ${-h},0 Z`;
}

/** Trouser shin: straight leg with a gently curved hem. */
export function trouserShin(L: number, top = 15, hem = 13.6) {
  const a = top / 2;
  const b = hem / 2;
  return `M${-a},0 C${f(-a + 0.2)},${f(L * 0.5)} ${f(-b - 0.2)},${f(L * 0.8)} ${-b},${L} Q0,${f(L + 2.6)} ${b},${L} C${f(b + 0.2)},${f(L * 0.8)} ${f(a - 0.2)},${f(L * 0.5)} ${a},0 C${f(a - 0.4)},-6.4 ${f(-a + 0.4)},-6.4 ${-a},0 Z`;
}

/** Sleeve over the upper arm, with a straight, slightly flared hem. */
export function shortSleeve(L: number, w = 13.4) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.6)},${f(L * 0.4)} ${f(-h - 0.3)},${f(L * 0.75)} ${f(-h - 0.4)},${L} L${f(h + 0.4)},${f(L + 0.6)} C${f(h + 0.3)},${f(L * 0.75)} ${f(h + 0.6)},${f(L * 0.4)} ${h},0 C${f(h - 0.4)},-8 ${f(-h + 0.4)},-8 ${-h},0 Z`;
}

/** Upper part of a long sleeve (to just past the elbow). */
export function sleeveUpper(L: number, w = 12.6) {
  const h = w / 2;
  return `M${-h},0 C${f(-h - 0.6)},${f(L * 0.35)} ${f(-h + 0.4)},${f(L * 0.8)} ${f(-h + 0.8)},${L} C${f(-h + 0.8)},${f(L + 7)} ${f(h - 0.8)},${f(L + 7)} ${f(h - 0.8)},${L} C${f(h - 0.2)},${f(L * 0.75)} ${f(h + 0.6)},${f(L * 0.3)} ${h},0 C${f(h - 0.4)},-8 ${f(-h + 0.4)},-8 ${-h},0 Z`;
}

/** Lower part of a long sleeve, ending in a cuff before the wrist. */
export function sleeveLower(L: number, w = 11) {
  const h = w / 2;
  const c = h - 1;
  return `M${-h},0 C${f(-h - 0.4)},${f(L * 0.35)} ${f(-c)},${f(L * 0.8)} ${-c},${L} L${c},${L} C${c},${f(L * 0.8)} ${f(h + 0.4)},${f(L * 0.35)} ${h},0 C${f(h - 0.3)},-6.6 ${f(-h + 0.3)},-6.6 ${-h},0 Z`;
}

/** Shoe at the ankle, pointing towards +x, sole on y=0. */
export const SHOE = 'M-6.2,-9 C-6.4,-12.2 -2.4,-13 1,-12 C5,-10.8 9.4,-7.8 12.6,-5.8 C15.4,-4.2 16.6,-1.8 16,0 L-6.8,0 C-7.2,-3.2 -7,-6.4 -6.2,-9 Z';
export const SOLE = 'M-6.9,-2.2 L16.4,-2.2 C16.3,-1.4 16.2,-0.6 16,0 L-6.8,0 Z';

// ---- Head ----------------------------------------------------------------------

/** Face shape with a soft jaw and chin. Centre x=0, crown y=-300, chin y=-261.5. */
export const HEAD =
  'M0,-300 C10.6,-300 17.6,-293 17.6,-283 C17.6,-276 16,-270.4 12.6,-266.4 C9.6,-263.1 5.1,-261.5 0,-261.5 C-5.1,-261.5 -9.6,-263.1 -12.6,-266.4 C-16,-270.4 -17.6,-276 -17.6,-283 C-17.6,-293 -10.6,-300 0,-300 Z';
export const EAR_R = 'M16.2,-285.6 C19.8,-287.6 22.4,-284.4 21.4,-280.6 C20.6,-277.6 18.2,-276.2 16,-277.2 Z';
export const EAR_L = 'M-16.2,-285.6 C-19.8,-287.6 -22.4,-284.4 -21.4,-280.6 C-20.6,-277.6 -18.2,-276.2 -16,-277.2 Z';
export const NECK = 'M-5.2,-268 C-5.1,-259 -5.6,-252.6 -7,-248.4 L7,-248.4 C5.6,-252.6 5.1,-259 5.2,-268 Z';

/** Scalloped hair silhouette: arcs bulging outward along an ellipse, then back along a hairline. */
export function curls(cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number, bump: number, hairline: string) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    const [px, py] = pts[i - 1];
    const r = Math.hypot(x - px, y - py) * bump;
    d += ` A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y)}`;
  }
  return `${d} ${hairline} Z`;
}

/** Angle (deg) to rotate a down-pointing part so it runs from a to b. */
export function rotTo(a: readonly [number, number], b: readonly [number, number]) {
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;
}
export function dist(a: readonly [number, number], b: readonly [number, number]) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}
