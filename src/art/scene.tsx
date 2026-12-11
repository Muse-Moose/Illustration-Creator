import type { Item, Palette, Scene } from '../engine/types';
import { roleHex } from '../engine/color';
import { Character } from './character';
import { Prop } from './props';
import { Outlined, ScaleContext } from './primitives';

export function itemTransform(it: Item) {
  return `translate(${it.x} ${it.y}) scale(${it.flip ? -it.scale : it.scale} ${it.scale})`;
}

export function ItemArt({ it, p }: { it: Item; p: Palette }) {
  return (
    <ScaleContext.Provider value={it.scale}>
      {it.kind === 'character' ? <Character c={it.character} p={p} /> : <Outlined><Prop c={it.prop} p={p} /></Outlined>}
    </ScaleContext.Provider>
  );
}

export function Backdrop({ scene, p }: { scene: Scene; p: Palette }) {
  const { width: w, height: h, backdrop } = scene;
  const fill = roleHex(p, scene.backdropColour);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.42;
  switch (backdrop) {
    case 'circle':
      return <circle cx={cx} cy={cy} r={r} fill={fill} />;
    case 'blob': {
      const k = r / 100;
      const d =
        'M 0,-96 C 46,-100 92,-70 98,-22 C 104,26 84,70 40,90 C -4,110 -58,98 -86,62 C -112,28 -104,-26 -78,-60 C -58,-86 -30,-94 0,-96 Z';
      return <path d={d} fill={fill} transform={`translate(${cx} ${cy}) scale(${k * 1.25} ${k})`} />;
    }
    case 'arch': {
      const aw = Math.min(w * 0.7, h * 0.9);
      const ah = h * 0.86;
      const x = cx - aw / 2;
      const y = h - ah - h * 0.04;
      return <path d={`M${x},${y + aw / 2} a${aw / 2},${aw / 2} 0 0 1 ${aw},0 V${y + ah} H${x} Z`} fill={fill} />;
    }
    case 'ground':
      return <ellipse cx={cx} cy={h * 0.86} rx={w * 0.42} ry={h * 0.06} fill={fill} />;
    default:
      return null;
  }
}

/** Static scene render: used for thumbnails and export (no selection UI). */
export function SceneArt({ scene, p, background }: { scene: Scene; p: Palette; background?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${scene.width} ${scene.height}`} width={scene.width} height={scene.height}>
      {background && <rect width={scene.width} height={scene.height} fill={background} />}
      <Backdrop scene={scene} p={p} />
      {scene.items.map((it) => (
        <g key={it.id} transform={itemTransform(it)}>
          <ItemArt it={it} p={p} />
        </g>
      ))}
    </svg>
  );
}
