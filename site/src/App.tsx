import { useEffect, useRef, useState } from 'react';
import { loadCatalog, type Catalog } from './data';
import { ArtifactPage, GettingStarted, Home, NotFound, PluginPage, Search, WhatsNew } from './pages';
import { useRoute } from './router';
import { t } from './strings';
import { KindBadge, Message } from './ui';

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* private mode: the choice lasts for this page */ }
  }, [theme]);
  return [theme, () => setTheme((v) => (v === 'dark' ? 'light' : 'dark'))] as const;
}

function Palette({ catalog, onClose }: { catalog: Catalog; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const results = catalog.search(query).slice(0, 12);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="palette" aria-label={t.openPalette} onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <form method="dialog" onSubmit={() => { if (results[0]) window.location.hash = results[0].href; }}>
        <input type="search" autoFocus value={query} aria-label={t.searchLabel} placeholder={t.searchPlaceholder}
          onChange={(e) => setQuery(e.target.value)} />
      </form>
      <ul>
        {results.map((e) => (
          <li key={e.id}><a href={e.href} onClick={() => ref.current?.close()}><KindBadge kind={e.kind} /> {e.name}</a></li>
        ))}
      </ul>
      {!results.length && <p className="dim">{t.paletteEmpty}</p>}
      <button onClick={() => ref.current?.close()}>{t.close}</button>
    </dialog>
  );
}

function Page({ catalog }: { catalog: Catalog }) {
  const { page, rest, params } = useRoute();
  switch (page) {
    case '': return <Home catalog={catalog} />;
    case 'search': return <Search catalog={catalog} params={params} />;
    case 'plugin': return <PluginPage catalog={catalog} name={rest} />;
    case 'artifact': return <ArtifactPage catalog={catalog} id={rest} />;
    case 'whats-new': return <WhatsNew catalog={catalog} />;
    case 'getting-started': return <GettingStarted catalog={catalog} />;
    default: return <NotFound />;
  }
}

export function App() {
  const [theme, toggleTheme] = useTheme();
  const [catalog, setCatalog] = useState<Catalog>();
  const [failed, setFailed] = useState(false);
  const [palette, setPalette] = useState(false);
  const { page, rest } = useRoute();
  const main = useRef<HTMLElement>(null);

  const load = () => {
    setFailed(false);
    loadCatalog().then(setCatalog, () => setFailed(true));
  };
  useEffect(load, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = [rest.split('/').at(-1), catalog?.marketplace ?? t.brand].filter(Boolean).join(' · ');
  }, [page, rest, catalog]);

  const nav = [['search', t.nav.search], ['whats-new', t.nav.whatsNew], ['getting-started', t.nav.gettingStarted]] as const;
  return (
    <>
      <button className="skip" onClick={() => main.current?.focus()}>{t.skipToContent}</button>
      <header>
        <a className="brand" href="#/"><span aria-hidden="true">◆</span> {t.brand}</a>
        <nav>
          {nav.map(([route, label]) => <a key={route} href={`#/${route}`} aria-current={page === route ? 'page' : undefined}>{label}</a>)}
          {catalog && <a href={catalog.repository}>{t.nav.github}</a>}
        </nav>
        <button className="mono" onClick={() => setPalette(true)} disabled={!catalog} aria-label={t.openPalette}>⌘K</button>
        <button onClick={toggleTheme} aria-label={theme === 'dark' ? t.toLight : t.toDark}>{theme === 'dark' ? '☀' : '☾'}</button>
      </header>
      <main ref={main} tabIndex={-1}>
        {failed && <Message alert title={t.loadFailed} text={t.loadFailedText}><button className="primary" onClick={load}>{t.retry}</button></Message>}
        {!failed && !catalog && <div aria-busy="true" aria-label={t.loading}><div className="skeleton" /><div className="skeleton tall" /></div>}
        {!failed && catalog && <Page catalog={catalog} />}
      </main>
      {palette && catalog && <Palette catalog={catalog} onClose={() => setPalette(false)} />}
    </>
  );
}
