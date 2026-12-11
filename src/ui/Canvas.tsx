import { useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { Item, Palette, Scene } from '../engine/types';
import { Backdrop, ItemArt, itemTransform } from '../art/scene';
import { PROP_LABELS } from '../art/props';

const itemLabel = (it: Item) => (it.kind === 'character' ? `Person, ${it.character.age}` : PROP_LABELS[it.prop.prop]);

interface Props {
  scene: Scene;
  p: Palette;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Called once when a drag or resize starts, so it becomes one undo step. */
  onGestureStart: () => void;
  onLiveChange: (scene: Scene) => void;
}

type Box = { x: number; y: number; w: number; h: number };
type Gesture =
  | { kind: 'move'; id: string; start: [number, number]; origin: [number, number]; moved: boolean }
  | { kind: 'scale'; id: string; start: [number, number]; origin: [number, number]; startScale: number };

export function Canvas({ scene, p, selectedId, onSelect, onGestureStart, onLiveChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const contentRefs = useRef(new Map<string, SVGGElement>());
  const [box, setBox] = useState<Box | null>(null);
  const [viewScale, setViewScale] = useState(1);
  const gesture = useRef<Gesture | null>(null);
  const selected = scene.items.find((i) => i.id === selectedId) ?? null;

  // Measure the selected item's bounds in scene units.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (svg) setViewScale(svg.getBoundingClientRect().width / scene.width || 1);
    if (!selected) return setBox(null);
    const g = contentRefs.current.get(selected.id);
    if (!g) return setBox(null);
    const b = g.getBBox();
    const s = selected.scale;
    const xs = [b.x, b.x + b.width].map((x) => selected.x + (selected.flip ? -x : x) * s);
    setBox({
      x: Math.min(...xs),
      y: selected.y + b.y * s,
      w: Math.abs(xs[1] - xs[0]),
      h: b.height * s,
    });
  }, [selected, scene.width]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(() => setViewScale(svg.getBoundingClientRect().width / scene.width || 1));
    ro.observe(svg);
    return () => ro.disconnect();
  }, [scene.width]);

  const toScene = (e: RPointerEvent): [number, number] => {
    const svg = svgRef.current!;
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  };

  const startMove = (e: RPointerEvent, it: Item) => {
    e.stopPropagation();
    onSelect(it.id);
    svgRef.current?.setPointerCapture(e.pointerId);
    gesture.current = { kind: 'move', id: it.id, start: toScene(e), origin: [it.x, it.y], moved: false };
  };

  const startScale = (e: RPointerEvent) => {
    if (!selected) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    onGestureStart();
    gesture.current = { kind: 'scale', id: selected.id, start: toScene(e), origin: [selected.x, selected.y], startScale: selected.scale };
  };

  const onMove = (e: RPointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const [x, y] = toScene(e);
    if (g.kind === 'move') {
      const dx = x - g.start[0];
      const dy = y - g.start[1];
      if (!g.moved) {
        if (Math.hypot(dx, dy) < 2) return;
        g.moved = true;
        onGestureStart();
      }
      onLiveChange({
        ...scene,
        items: scene.items.map((it) => (it.id === g.id ? { ...it, x: Math.round(g.origin[0] + dx), y: Math.round(g.origin[1] + dy) } : it)),
      });
    } else {
      const d0 = Math.hypot(g.start[0] - g.origin[0], g.start[1] - g.origin[1]) || 1;
      const d1 = Math.hypot(x - g.origin[0], y - g.origin[1]);
      const next = Math.min(5, Math.max(0.2, +(g.startScale * (d1 / d0)).toFixed(3)));
      onLiveChange({ ...scene, items: scene.items.map((it) => (it.id === g.id ? { ...it, scale: next } : it)) });
    }
  };

  const endGesture = () => {
    gesture.current = null;
  };

  const u = 1 / viewScale; // one screen pixel in scene units
  const handle = 10 * u;

  return (
    <svg
      ref={svgRef}
      className="artboard"
      viewBox={`0 0 ${scene.width} ${scene.height}`}
      onPointerDown={() => onSelect(null)}
      onPointerMove={onMove}
      onPointerUp={endGesture}
      onPointerCancel={endGesture}
      role="group"
      aria-label={`Canvas: ${scene.name}`}
    >
      <rect width={scene.width} height={scene.height} fill="#fff" />
      <Backdrop scene={scene} p={p} />
      {scene.items.map((it) => (
        <g
          key={it.id}
          transform={itemTransform(it)}
          className="item"
          tabIndex={0}
          role="button"
          aria-label={`${itemLabel(it)}. Press Enter to select, then arrow keys to move.`}
          aria-pressed={it.id === selectedId}
          onPointerDown={(e) => startMove(e, it)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(it.id); } }}
        >
          <g ref={(el) => { if (el) contentRefs.current.set(it.id, el); else contentRefs.current.delete(it.id); }}>
            <ItemArt it={it} p={p} />
          </g>
        </g>
      ))}
      {box && (
        <g className="selection" pointerEvents="none">
          <rect x={box.x - 6 * u} y={box.y - 6 * u} width={box.w + 12 * u} height={box.h + 12 * u} fill="none" stroke="#fff" strokeWidth={4 * u} />
          <rect x={box.x - 6 * u} y={box.y - 6 * u} width={box.w + 12 * u} height={box.h + 12 * u} fill="none" stroke="#1c1b1f" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
          <rect
            x={box.x + box.w + 6 * u - handle / 2}
            y={box.y + box.h + 6 * u - handle / 2}
            width={handle}
            height={handle}
            rx={2 * u}
            fill="#fff"
            stroke="#1c1b1f"
            strokeWidth={1.5 * u}
            pointerEvents="all"
            className="scale-handle"
            onPointerDown={startScale}
          >
            <title>Drag to resize</title>
          </rect>
        </g>
      )}
    </svg>
  );
}
