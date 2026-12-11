import { converter, formatHex, wcagContrast, clampChroma } from 'culori';
import type { Palette } from './types';

const toOklch = converter('oklch');

type Lch = { mode: 'oklch'; l: number; c: number; h?: number };

function lch(hex: string): Lch {
  const c = toOklch(hex);
  if (!c) return { mode: 'oklch', l: 0.5, c: 0, h: 0 };
  return { mode: 'oklch', l: c.l, c: c.c, h: c.h ?? 0 };
}

function hex(c: Lch): string {
  return formatHex(clampChroma({ ...c, l: Math.min(1, Math.max(0, c.l)) }, 'oklch')) ?? '#000000';
}

export function isValidHex(v: string): boolean {
  return /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
}

export function normaliseHex(v: string): string {
  let s = v.trim().replace('#', '').toLowerCase();
  if (s.length === 3) s = s.split('').map((ch) => ch + ch).join('');
  return '#' + s;
}

/** Lighter or darker version of a colour, keeping its hue. */
function shift(hexIn: string, dl: number, chromaScale = 1): string {
  const c = lch(hexIn);
  return hex({ ...c, l: c.l + dl, c: c.c * chromaScale });
}

/** A quiet tint for backdrops: very light, low chroma, same hue. */
function soft(hexIn: string): string {
  const c = lch(hexIn);
  return hex({ ...c, l: 0.945, c: Math.min(c.c, 0.16) * 0.28 });
}

/**
 * Keep a fill visible against the surfaces it usually sits on.
 * Flat art has black outlines, so the bar is "clearly a different tone",
 * not text contrast: at least 1.35:1 against paper and its own soft tint.
 * If too light, darken in small steps while keeping hue and chroma.
 */
function keepVisible(fill: string, surfaces: string[], min = 1.35): string {
  let c = lch(fill);
  for (let i = 0; i < 30; i++) {
    const h = hex(c);
    if (surfaces.every((s) => wcagContrast(h, s) >= min)) return h;
    c = { ...c, l: c.l - 0.02 };
  }
  return hex(c);
}

/**
 * Skin, hair, wood and plants are natural colours and never take
 * the user's accents. Accents too close to skin get nudged away from it in
 * lightness so clothes don't melt into arms and faces.
 */
const SKIN = {
  s1: '#f7dcc4',
  s2: '#f5b896',
  s3: '#dba57e',
  s4: '#c08259',
  s5: '#9a6342',
  s6: '#6f452c',
} as const;

const HAIR = {
  black: '#211d1b',
  darkbrown: '#46301f',
  brown: '#7a5232',
  grey: '#a8a5a0',
  white: '#ebe8e2',
} as const;

function awayFromSkin(fill: string): string {
  const f = lch(fill);
  for (const s of Object.values(SKIN)) {
    const k = lch(s);
    const hueGap = Math.abs((((f.h ?? 0) - (k.h ?? 0)) % 360 + 540) % 360 - 180);
    const close = hueGap < 28 && Math.abs(f.l - k.l) < 0.07 && f.c < 0.13;
    if (close) {
      return hex({ ...f, l: f.l > 0.6 ? f.l - 0.14 : f.l + 0.12, c: Math.max(f.c, 0.1) });
    }
  }
  return fill;
}

export const DEFAULT_COLOURS = ['#3b6fe0', '#ef6a4c', '#f4b63f'];

/**
 * Turn 0–3 user colours into a full palette.
 * - 3 colours: used as accents 1–3.
 * - 2 colours: accent 3 is a lighter version of accent 1.
 * - 1 colour: accents 2 and 3 are darker and lighter versions of it.
 * - 0 colours: the art falls back to an all-neutral palette.
 */
export function buildPalette(colours: string[]): Palette {
  const valid = colours.filter(isValidHex).map(normaliseHex);
  let a1: string, a2: string, a3: string;
  if (valid.length === 0) {
    a1 = '#55534f'; a2 = '#8d8a85'; a3 = '#c9c6c0';
  } else if (valid.length === 1) {
    a1 = valid[0];
    a2 = shift(a1, -0.2, 0.9);
    a3 = shift(a1, +0.2, 0.7);
  } else if (valid.length === 2) {
    [a1, a2] = valid;
    a3 = shift(a1, lch(a1).l > 0.7 ? -0.22 : +0.2, 0.7);
  } else {
    [a1, a2, a3] = valid;
  }

  const paper = '#ffffff';
  const fix = (c: string) => keepVisible(awayFromSkin(c), [paper, soft(c)]);

  const skinShade = Object.fromEntries(
    Object.entries(SKIN).map(([k, v]) => [k, shift(v, -0.07, 1.1)]),
  ) as Palette['skinShade'];

  return {
    ink: '#111111',
    paper,
    n1: '#f1f4f8',
    n2: '#d1d5db',
    n3: '#9aa4b2',
    n4: '#64748b',
    n5: '#3a3e46',
    beige: '#e9dac3',
    brown: '#8b5c3c',
    wood: '#c49563',
    woodDark: '#9a6f45',
    leaf: '#5f9467',
    leafDark: '#43704b',
    a1: fix(a1),
    a2: fix(a2),
    a3: fix(a3),
    a1Soft: soft(a1),
    a2Soft: soft(a2),
    a3Soft: soft(a3),
    skin: { ...SKIN },
    skinShade,
    hair: { ...HAIR },
  };
}

/** Hex for a role name, including soft tints. */
export function roleHex(p: Palette, role: string): string {
  const v = (p as unknown as Record<string, unknown>)[role];
  return typeof v === 'string' ? v : p.n3;
}

/** Ink or paper, whichever reads better on top of a fill (for small marks on props). */
export function onFill(p: Palette, fill: string): string {
  return wcagContrast(fill, p.ink) >= wcagContrast(fill, p.paper) ? p.ink : p.paper;
}

export const SKIN_TONES = SKIN;
export const HAIR_COLOURS = HAIR;

const shadeCache = new Map<string, string>();
/** A slightly darker (amt < 0) or lighter (amt > 0) version of a fill, for flat depth. */
export function shade(hexIn: string, amt = -0.07): string {
  const key = hexIn + amt;
  let v = shadeCache.get(key);
  if (!v) {
    const c = lch(hexIn);
    v = hex({ ...c, l: c.l + amt });
    shadeCache.set(key, v);
  }
  return v;
}

/** Depth tone for an overlapping part: darker on light fills, lighter on dark ones. */
export function depth(hexIn: string): string {
  return shade(hexIn, lch(hexIn).l < 0.45 ? 0.09 : -0.07);
}

/** Strand highlight for hair: a tone close to the hair, lighter on dark hair and darker on light hair. */
export function strand(hexIn: string): string {
  return shade(hexIn, lch(hexIn).l < 0.5 ? 0.11 : -0.08);
}
