import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import type { Palette, Scene } from '../engine/types';
import { SceneArt } from '../art/scene';

export function sceneSvg(scene: Scene, p: Palette, background?: string): string {
  const markup = renderToStaticMarkup(createElement(SceneArt, { scene, p, background }));
  return `<?xml version="1.0" encoding="UTF-8"?>\n${markup}`;
}

export async function scenePng(scene: Scene, p: Palette, longSide: number, background?: string): Promise<Blob> {
  const svg = sceneSvg(scene, p, background);
  const k = longSide / Math.max(scene.width, scene.height);
  const w = Math.round(scene.width * k);
  const h = Math.round(scene.height * k);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available');
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make the PNG'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const fileSafe = (name: string) =>
  name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'illustration';
