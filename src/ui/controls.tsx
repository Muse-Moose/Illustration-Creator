import type { ReactNode } from 'react';

// ---- Icons: one authored set, 16px grid, 1.5 stroke -----------------------------

const paths: Record<string, ReactNode> = {
  panelLeft: <><rect x="2.5" y="3" width="11" height="10" rx="2" /><path d="M6.5 3v10" /></>,
  panelRight: <><rect x="2.5" y="3" width="11" height="10" rx="2" /><path d="M9.5 3v10" /></>,
  undo: <path d="M5.5 4 2.5 7l3 3M2.5 7h7a4 4 0 0 1 0 8H8" />,
  redo: <path d="M10.5 4l3 3-3 3M13.5 7h-7a4 4 0 0 0 0 8H8" />,
  flip: <path d="M8 2v12M5.5 4.5 2 11h3.5zM10.5 4.5 14 11h-3.5z" />,
  forward: <><rect x="5" y="2.5" width="8.5" height="8.5" rx="1.5" /><path d="M2.5 6v6a1.5 1.5 0 0 0 1.5 1.5h6" /></>,
  backward: <><rect x="2.5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M5.5 2.5h6.5A1.5 1.5 0 0 1 13.5 4v6.5" strokeDasharray="2 2" /></>,
  duplicate: <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v6.5a1 1 0 0 0 1 1h.5" /></>,
  trash: <path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 9h6.6l.7-9" />,
  plus: <path d="M8 3v10M3 8h10" />,
  close: <path d="M4 4l8 8M12 4l-8 8" />,
  search: <><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5 14 14" /></>,
  download: <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11" />,
  copy: <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v6.5a1 1 0 0 0 1 1h.5" /></>,
  check: <path d="M3 8.5 6.5 12 13 4.5" />,
  wand: <path d="M3 13 10 6M9 3v2M12 6h2M11.5 3.5 13 2M4 3l.5 1.5L6 5l-1.5.5L4 7l-.5-1.5L2 5l1.5-.5z" />,
  upload: <path d="M8 10.5v-8M4.5 6 8 2.5 11.5 6M2.5 13.5h11" />,
  image: <><rect x="2.5" y="3" width="11" height="10" rx="1.5" /><circle cx="6" cy="6.5" r="1.2" /><path d="m2.5 11 3.5-3 3 2.5 2-1.5 2.5 2" /></>,
};

export function Icon({ name, size = 16 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function IconButton({ icon, label, onClick, disabled, pressed }: { icon: string; label: string; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return (
    <button type="button" className="icon-btn" onClick={onClick} disabled={disabled} aria-label={label} title={label} aria-pressed={pressed}>
      <Icon name={icon} />
    </button>
  );
}

// ---- Layout ---------------------------------------------------------------------

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="row">
      <div className="row-label">{label}</div>
      <div className="row-body">{children}</div>
    </div>
  );
}

// ---- Choice controls ------------------------------------------------------------

export function Chips<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} className="chip" onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function Swatches<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (readonly [T, string, string])[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {options.map(([v, hex, name]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} aria-label={name} title={name} className="swatch" style={{ background: hex }} onClick={() => onChange(v)} />
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
