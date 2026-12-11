import { useEffect, useRef, useState } from 'react';
import type { Palette, Scene } from '../engine/types';
import { download, fileSafe, scenePng, sceneSvg } from '../state/export';
import { Chips, Icon } from './controls';

type Format = 'svg' | 'png';
type Size = '400' | '800' | '1600';
type Bg = 'none' | 'white';

export function ExportMenu({ scene, p, notify }: { scene: Scene; p: Palette; notify: (msg: string, tone?: 'error') => void }) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<Format>('png');
  const [size, setSize] = useState<Size>('800');
  const [bg, setBg] = useState<Bg>('none');
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', esc); };
  }, [open]);

  const background = bg === 'white' ? '#ffffff' : undefined;
  const k = Number(size) / Math.max(scene.width, scene.height);
  const pxLabel = `${Math.round(scene.width * k)} × ${Math.round(scene.height * k)} px`;
  const what = format === 'svg' ? 'SVG' : `PNG (${pxLabel})`;

  const run = async (action: 'copy' | 'download') => {
    setBusy(true);
    try {
      const name = fileSafe(scene.name);
      if (format === 'svg') {
        const svg = sceneSvg(scene, p, background);
        if (action === 'copy') await navigator.clipboard.writeText(svg);
        else download(new Blob([svg], { type: 'image/svg+xml' }), `${name}.svg`);
      } else {
        if (action === 'copy') {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': scenePng(scene, p, Number(size), background) })]);
        } else {
          download(await scenePng(scene, p, Number(size), background), `${name}-${size}.png`);
        }
      }
      notify(action === 'copy' ? `Copied ${what}. Paste it into Figma, slides or docs.` : `Downloaded ${what}.`);
      setOpen(false);
    } catch (err) {
      notify(`Couldn’t ${action} the ${format.toUpperCase()}: ${(err as Error).message}. Try downloading instead.`, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="export" ref={ref}>
      <button type="button" className="btn" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        <Icon name="image" /> Export
      </button>
      {open && (
        <div className="popover" role="dialog" aria-label="Export">
          <div className="pop-row">
            <span className="pop-label">Format</span>
            <Chips label="Format" value={format} onChange={setFormat} options={[['png', 'PNG'], ['svg', 'SVG']] as const} />
          </div>
          {format === 'png' && (
            <div className="pop-row">
              <span className="pop-label">Size</span>
              <Chips label="PNG size" value={size} onChange={setSize} options={[['400', 'Small'], ['800', 'Medium'], ['1600', 'Large']] as const} />
              <span className="pop-note">{pxLabel}</span>
            </div>
          )}
          <div className="pop-row">
            <span className="pop-label">Background</span>
            <Chips label="Background" value={bg} onChange={setBg} options={[['none', 'Transparent'], ['white', 'White']] as const} />
          </div>
          <div className="pop-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => run('copy')}><Icon name="copy" /> Copy</button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run('download')}><Icon name="download" /> Download</button>
          </div>
        </div>
      )}
    </div>
  );
}
