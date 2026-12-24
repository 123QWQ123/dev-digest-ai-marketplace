import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Catalog, Entry, Kind, Plugin, Release } from './data';
import { Markdown } from './Markdown';
import { t } from './strings';

export const KindBadge = ({ kind }: { kind: Kind }) => <span className={`badge kind-${kind}`}>{t.kinds[kind]}</span>;

export const StatusBadge = ({ released }: { released: boolean }) => (
  <span className={`badge ${released ? 'ok' : 'warn'}`}>{released ? t.released : t.unreleased}</span>
);

export function Command({ command, label = t.copyShort }: { command: string; label?: string }) {
  const code = useRef<HTMLElement>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState('copied');
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setState('failed');
    }
  };
  return (
    <div>
      <div className="command">
        <code ref={code}>{command}</code>
        <button className="primary" onClick={copy}>{state === 'copied' ? t.copied : label}</button>
      </div>
      <p className="note" aria-live="polite">{state === 'failed' ? t.copyFailed : ''}</p>
    </div>
  );
}

export function Card({ entry }: { entry: Entry }) {
  return (
    <a className="card" href={entry.href}>
      <span className="row">
        <KindBadge kind={entry.kind} />
        <span className="mono faint">{entry.kind === 'plugin' ? `v${entry.plugin.version}` : entry.plugin.name}</span>
      </span>
      <strong>{entry.name}</strong>
      <span className="clamp dim">{entry.description}</span>
    </a>
  );
}

export function ReleaseItem({ release, catalog, link = true }: { release: Release; catalog: Catalog; link?: boolean }) {
  const plugin = catalog.plugins.find((p) => p.name === release.plugin);
  return (
    <li className="panel">
      <div className="row wrap">
        <span className="mono version">v{release.version}</span>
        {link && <a href={`#/plugin/${release.plugin}`}><strong>{release.plugin}</strong></a>}
        <StatusBadge released={release.released} />
        <span className="mono faint push">{release.date ?? t.noDate}</span>
      </div>
      <Markdown source={release.notes} base={`${catalog.repository}/blob/main/${plugin?.path ?? ''}/`} />
    </li>
  );
}

export const Message = ({ title, text, children, alert }: { title: string; text: string; children?: ReactNode; alert?: boolean }) => (
  <section className="message" role={alert ? 'alert' : undefined}>
    <h1>{title}</h1>
    <p className="dim">{text}</p>
    {children}
  </section>
);

/** Layers by dependency depth, drawn left to right. */
export function Graph({ plugins }: { plugins: Plugin[] }) {
  const byName = new Map(plugins.map((p) => [p.name, p]));
  const depth = (name: string, seen: string[] = []): number =>
    seen.includes(name) ? 0
      : Math.max(0, ...(byName.get(name)?.dependencies ?? []).map((d) => 1 + depth(d.name, [...seen, name])));
  const [W, H, GX, GY] = [210, 48, 90, 34];
  const max = Math.max(0, ...plugins.map((p) => depth(p.name)));
  const layers = Array.from({ length: max + 1 }, (_, i) => plugins.filter((p) => max - depth(p.name) === i));
  const rows = Math.max(1, ...layers.map((l) => l.length));
  const height = rows * (H + GY) + 70;
  const pos = new Map(layers.flatMap((l, x) => l.map((p, y) => [p.name, {
    x: x * (W + GX) + 4, y: (height - l.length * (H + GY) + GY) / 2 + y * (H + GY),
  }] as const)));
  const width = layers.length * (W + GX) - GX + 8;
  return (
    <div className="scroll">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="group" aria-label={t.graph}>
        <defs>
          <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0L8 4L0 8z" fill="var(--text-dim)" />
          </marker>
        </defs>
        {plugins.flatMap((p) => p.dependencies.map((d) => {
          const [a, b] = [pos.get(p.name), pos.get(d.name)];
          if (!a || !b) return null;
          const [x1, y1, x2, y2] = [a.x + W, a.y + H / 2, b.x - 2, b.y + H / 2];
          // An edge that skips a layer goes around the boxes: over the top to an upper box, below to a lower one.
          const up = b.y + H / 2 < height / 2;
          const [edge, from, to] = up ? [4, a.y, b.y - 2] : [height - 4, a.y + H, b.y + H + 2];
          const path = x2 - x1 > GX + 10
            ? `M${a.x + W / 2} ${from} C ${a.x + W / 2} ${edge}, ${b.x + W / 2} ${edge}, ${b.x + W / 2} ${to}`
            : `M${x1} ${y1} C ${x1 + GX / 2} ${y1}, ${x2 - GX / 2} ${y2}, ${x2} ${y2}`;
          return <path key={`${p.name}-${d.name}`} d={path} fill="none" stroke="var(--text-dim)" markerEnd="url(#arrow)" />;
        }))}
        {plugins.map((p) => {
          const at = pos.get(p.name)!;
          return (
            <a key={p.name} href={`#/plugin/${p.name}`}>
              <rect x={at.x} y={at.y} width={W} height={H} rx="10" className="node" />
              <text x={at.x + W / 2} y={at.y + 21} textAnchor="middle" className="node-name">{p.name}</text>
              <text x={at.x + W / 2} y={at.y + 37} textAnchor="middle" className="node-version">v{p.version}</text>
            </a>
          );
        })}
      </svg>
    </div>
  );
}
