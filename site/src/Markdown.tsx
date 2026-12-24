import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from './strings';

/** Repository content is untrusted: every result of marked goes through DOMPurify. */
function render(source: string, base: string): string {
  const html = DOMPurify.sanitize(marked.parse(source, { async: false }), { FORBID_TAGS: ['style', 'form'], FORBID_ATTR: ['style'] });
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelector('h1')?.remove(); // the page already has its title
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') ?? '';
    if (href.startsWith('#')) { a.replaceWith(...a.childNodes); continue; } // hashes are routes here
    if (!/^[a-z][a-z0-9+.-]*:/i.test(href)) a.setAttribute('href', new URL(href, base).href);
    a.setAttribute('rel', 'noreferrer');
  }
  for (const table of doc.querySelectorAll('table')) {
    const box = doc.createElement('div');
    box.className = 'scroll';
    table.replaceWith(box);
    box.append(table);
  }
  return doc.body.innerHTML;
}

let diagram = 0;

export function Markdown({ source, base }: { source: string; base: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => render(source, base), [source, base]);
  useEffect(() => {
    const blocks = [...(ref.current?.querySelectorAll('code.language-mermaid') ?? [])];
    if (!blocks.length) return;
    let active = true;
    void import('mermaid').then(async ({ default: mermaid }) => {
      const theme = document.documentElement.dataset.theme === 'light' ? 'neutral' : 'dark';
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme });
      for (const block of blocks) {
        try {
          const { svg } = await mermaid.render(`diagram-${++diagram}`, block.textContent ?? '');
          if (!active || !block.parentElement) return;
          const figure = document.createElement('div');
          figure.className = 'scroll diagram';
          figure.innerHTML = svg;
          block.parentElement.replaceWith(figure);
        } catch { /* the source stays visible */ }
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [html]);
  return <div ref={ref} className="markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Body({ id, base }: { id: string; base: string }) {
  const [state, setState] = useState<{ id: string; text?: string; failed?: boolean }>({ id });
  useEffect(() => {
    let active = true;
    fetch(`bodies/${id}.md`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => active && setState({ id, text }), () => active && setState({ id, failed: true }));
    return () => { active = false; };
  }, [id]);
  if (state.id === id && state.failed) return <p role="alert" className="dim">{t.bodyFailed}</p>;
  if (state.id !== id || state.text === undefined) return <div className="skeleton tall" aria-busy="true" />;
  return <Markdown source={state.text} base={base} />;
}
