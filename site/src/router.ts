import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [page = '', ...rest] = path.split('/').map(safeDecode);
  return { page, rest: rest.join('/'), params: new URLSearchParams(query) };
}

function safeDecode(part: string) {
  try { return decodeURIComponent(part); } catch { return part; }
}

export const searchHref = (q: string, kind?: string) => {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  if (kind) p.set('kind', kind);
  const s = p.toString();
  return `#/search${s ? `?${s}` : ''}`;
};
