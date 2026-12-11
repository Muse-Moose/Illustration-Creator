// Dev-only parts review sheet: open /?parts
// Shows each body part on its own, large, in both views, before assembly.
import { useState, type ReactNode } from 'react';
import { buildPalette, DEFAULT_COLOURS, depth } from '../engine/color';
import { ScaleContext } from '../art/primitives';
import { Head, HEAD_HAIR_STYLES, type HeadSpec } from '../art/parts/head';
import type { View } from '../art/parts/contract';
import type { Expression, SkinTone } from '../engine/types';

const p = buildPalette(DEFAULT_COLOURS);
const Z = 2.6; // review zoom
const VIEWS: View[] = ['front', 'turn'];
const EXPRESSIONS: Expression[] = ['smile', 'happy', 'neutral', 'talking', 'surprised', 'worried', 'thinking'];
const SKINS: SkinTone[] = ['s1', 's2', 's3', 's4', 's5', 's6'];

const spec = (o: Partial<HeadSpec>): HeadSpec => ({
  view: 'front', skin: p.skin.s2, hair: p.hair.black, style: 'short', expression: 'smile', ink: p.ink, ...o,
});

function Cell({ label, children, anchors }: { label: string; children: ReactNode; anchors: boolean }) {
  return (
    <figure style={{ margin: 0, textAlign: 'center' }}>
      <svg viewBox="-34 -72 68 84" width={68 * Z} height={84 * Z} style={{ background: '#f6f6f4', borderRadius: 10 }}>
        <ScaleContext.Provider value={1}>{children}</ScaleContext.Provider>
        {anchors && <circle r={1.4} fill="#e11d48" />}
      </svg>
      <figcaption style={{ font: '12px Parkinsans, sans-serif', color: '#555', marginTop: 4 }}>{label}</figcaption>
    </figure>
  );
}

function Row({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2 style={{ font: '600 18px Sen, sans-serif', margin: '0 0 4px' }}>{title}</h2>
      {note && <p style={{ font: '13px Parkinsans, sans-serif', color: '#666', margin: '0 0 12px' }}>{note}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>{children}</div>
    </section>
  );
}

export default function Parts() {
  const [anchors, setAnchors] = useState(false);
  return (
    <div style={{ background: '#fff', minHeight: '100vh', padding: 28, overflow: 'auto', height: '100vh', boxSizing: 'border-box' }}>
      <header style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 24 }}>
        <h1 style={{ font: '700 24px Sen, sans-serif', margin: 0 }}>Parts: heads</h1>
        <label style={{ font: '14px Parkinsans, sans-serif' }}>
          <input type="checkbox" checked={anchors} onChange={(e) => setAnchors(e.target.checked)} /> Show connection point
        </label>
      </header>

      <Row title="Hair styles" note="Each style in the front and three-quarter (turn) views.">
        {HEAD_HAIR_STYLES.flatMap((style) =>
          VIEWS.map((view) => (
            <Cell key={style + view} label={`${style} · ${view}`} anchors={anchors}>
              <Head spec={spec({ style, view, hair: style === 'balding' ? p.hair.grey : p.hair.black })} />
            </Cell>
          )),
        )}
      </Row>

      <Row title="Expressions">
        {EXPRESSIONS.flatMap((expression) =>
          VIEWS.map((view) => (
            <Cell key={expression + view} label={`${expression} · ${view}`} anchors={anchors}>
              <Head spec={spec({ expression, view, style: 'bob' })} />
            </Cell>
          )),
        )}
      </Row>

      <Row title="Skin tones and hair colours">
        {SKINS.map((s, i) => (
          <Cell key={s} label={s} anchors={anchors}>
            <Head spec={spec({ skin: p.skin[s], hair: Object.values(p.hair)[i % 5], style: (['short', 'long', 'curly', 'side', 'curlyshort', 'bun'] as const)[i] })} />
          </Cell>
        ))}
      </Row>

      <Row title="Glasses and hijab">
        {VIEWS.map((view) => (
          <Cell key={'g' + view} label={`glasses · ${view}`} anchors={anchors}>
            <Head spec={spec({ view, glasses: true, style: 'curlyshort', hair: p.hair.grey, skin: p.skin.s1 })} />
          </Cell>
        ))}
        {VIEWS.map((view) => (
          <Cell key={'h' + view} label={`hijab · ${view}`} anchors={anchors}>
            <Head spec={spec({ view, hijab: p.a1, hijabInner: depth(p.a1), skin: p.skin.s3, expression: 'happy' })} />
          </Cell>
        ))}
        {VIEWS.map((view) => (
          <Cell key={'hg' + view} label={`hijab + glasses · ${view}`} anchors={anchors}>
            <Head spec={spec({ view, hijab: p.n5, hijabInner: depth(p.n5), skin: p.skin.s4, glasses: true, expression: 'talking' })} />
          </Cell>
        ))}
      </Row>
    </div>
  );
}
