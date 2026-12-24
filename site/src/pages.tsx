import type { Catalog, Kind } from './data';
import { installCommand } from './data';
import { Body } from './Markdown';
import { searchHref } from './router';
import { t } from './strings';
import { Card, Command, Graph, KindBadge, Message, ReleaseItem, StatusBadge } from './ui';

const KINDS: Kind[] = ['plugin', 'skill', 'agent'];
const blob = (c: Catalog, path: string) => `${c.repository}/blob/main/${path}`;

export const NotFound = () => (
  <Message title={t.notFound} text={t.notFoundText}><a className="button" href="#/">{t.goHome}</a></Message>
);

export function Home({ catalog }: { catalog: Catalog }) {
  if (!catalog.plugins.length) {
    return <Message title={t.emptyTitle} text={t.emptyText}><a className="button" href={blob(catalog, 'CONTRIBUTING.md')}>{t.contribute}</a></Message>;
  }
  const { stats } = catalog;
  const numbers = [
    { n: stats.plugins, label: t.kindsPlural.plugin, kind: 'plugin' }, { n: stats.skills, label: t.kindsPlural.skill, kind: 'skill' },
    { n: stats.agents, label: t.kindsPlural.agent, kind: 'agent' },
  ];
  return (
    <>
      <section className="hero">
        <p className="mono accent">{t.tagline}</p>
        <h1>{t.heroTitle}</h1>
        <p className="dim">{t.heroText}</p>
        <form role="search" onSubmit={(e) => {
          e.preventDefault();
          window.location.hash = searchHref(String(new FormData(e.currentTarget).get('q') ?? ''));
        }}>
          <input type="search" name="q" aria-label={t.searchLabel} placeholder={t.searchPlaceholder} />
          <button className="primary">{t.nav.search}</button>
        </form>
      </section>
      <section className="stats">
        {numbers.map((s) => <a key={s.kind} className="card" href={searchHref('', s.kind)}><span className="big mono">{s.n}</span><span className="dim">{s.label}</span></a>)}
      </section>
      <section>
        <h2>{t.plugins}</h2>
        <div className="grid">{catalog.entries.filter((e) => e.kind === 'plugin').map((e) => <Card key={e.id} entry={e} />)}</div>
      </section>
      <section>
        <h2>{t.graph}</h2>
        <p className="dim">{t.graphText}</p>
        <Graph plugins={catalog.plugins} />
      </section>
      <section>
        <div className="row"><h2>{t.latest}</h2><a className="push" href="#/whats-new">{t.allReleases}</a></div>
        <ul className="list">{catalog.releases.slice(0, 4).map((r) => <ReleaseItem key={r.plugin + r.version} release={r} catalog={catalog} />)}</ul>
      </section>
    </>
  );
}

export function Search({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const q = params.get('q') ?? '';
  const kind = params.get('kind') ?? '';
  const found = catalog.search(q);
  const shown = found.filter((e) => !kind || e.kind === kind);
  // replace: typing must not fill the browser history
  const go = (query: string, k: string) => window.location.replace(searchHref(query, k));
  return (
    <>
      <h1>{t.nav.search}</h1>
      <input type="search" className="wide" value={q} aria-label={t.searchLabel} placeholder={t.searchPlaceholder}
        onChange={(e) => go(e.target.value, kind)} />
      <div className="row wrap filters" role="group" aria-label={t.nav.search}>
        {['', ...KINDS].map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => go(q, k)}>
            {k ? t.kindsPlural[k as Kind] : t.all} <span className="mono faint">{found.filter((e) => !k || e.kind === k).length}</span>
          </button>
        ))}
        <span className="dim push" aria-live="polite">{t.results(shown.length)}</span>
      </div>
      {shown.length
        ? <div className="grid">{shown.map((e) => <Card key={e.id} entry={e} />)}</div>
        : <section className="message"><h2>{t.noResults}</h2><p className="dim">{t.noResultsText}</p><button onClick={() => go('', '')}>{t.clear}</button></section>}
    </>
  );
}

export function PluginPage({ catalog, name }: { catalog: Catalog; name: string }) {
  const p = catalog.plugins.find((x) => x.name === name);
  if (!p) return <NotFound />;
  const usedBy = catalog.plugins.filter((x) => x.dependencies.some((d) => d.name === name));
  const facts: [string, React.ReactNode][] = [
    [t.owner, p.owner], [t.license, p.license], [t.compatibility, p.compatibility ?? '-'], [t.updated, p.updated ?? '-'],
    [t.support, <a href={`${catalog.repository}/issues`}>{t.openIssue}</a>],
  ];
  return (
    <>
      <div className="row wrap"><KindBadge kind="plugin" /><h1>{p.name}</h1><span className="mono version">v{p.version}</span><StatusBadge released={p.status === 'released'} /></div>
      <p className="lead dim">{p.description}</p>
      <section>
        <h2>{t.install}</h2>
        <p className="dim">{t.installText} <a href="#/getting-started">{t.nav.gettingStarted}</a></p>
        <Command command={installCommand(p.name, catalog.marketplace)} label={t.copy} />
      </section>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <section>
        <h2>{t.dependencies}</h2>
        <p className="dim">{p.dependencies.length ? t.dependenciesText : t.noDependencies}</p>
        <div className="row wrap">{p.dependencies.map((d) => <a key={d.name} className="chip mono" href={`#/plugin/${d.name}`}>{d.name}@{d.range}</a>)}</div>
        {usedBy.length > 0 && <p className="dim">{t.usedBy}: {usedBy.map((u, i) => <span key={u.name}>{i > 0 && ', '}<a href={`#/plugin/${u.name}`}>{u.name}</a></span>)}</p>}
      </section>
      <section>
        <h2>{t.components}</h2>
        <div className="grid">{catalog.entries.filter((e) => e.plugin === p && e.kind !== 'plugin').map((e) => <Card key={e.id} entry={e} />)}</div>
      </section>
      <section>
        <div className="row"><h2>{t.readme}</h2><a className="push" href={`${catalog.repository}/tree/main/${p.path}`}>{t.viewOnGithub}</a></div>
        <div className="panel"><Body id={`plugin/${p.name}`} base={blob(catalog, `${p.path}/`)} /></div>
      </section>
      <section>
        <h2>{t.changelog}</h2>
        <ul className="list">{catalog.releases.filter((r) => r.plugin === p.name).map((r) => <ReleaseItem key={r.version} release={r} catalog={catalog} link={false} />)}</ul>
      </section>
    </>
  );
}

export function ArtifactPage({ catalog, id }: { catalog: Catalog; id: string }) {
  const c = catalog.plugins.flatMap((p) => p.components).find((x) => x.id === id);
  if (!c) return <NotFound />;
  return (
    <>
      <p className="dim">{t.partOf} <a href={`#/plugin/${c.plugin}`}>{c.plugin}</a></p>
      <div className="row wrap"><KindBadge kind={c.kind} /><h1>{c.name}</h1>{c.manual && <span className="badge warn" title={t.manualText}>{t.manual}</span>}</div>
      <p className="lead dim">{c.description}</p>
      <dl className="facts">
        <div><dt>{t.reference}</dt><dd className="mono">{c.reference}</dd></div>
        {c.kind === 'agent' && <div><dt>{t.tools}</dt><dd className="mono" title={t.toolsText}>{c.tools.join(', ')}</dd></div>}
      </dl>
      <section><h2>{t.install}</h2><Command command={installCommand(c.plugin, catalog.marketplace)} label={t.copy} /></section>
      <section>
        <div className="row"><h2>{t.document}</h2><a className="push" href={blob(catalog, c.path)}>{t.viewOnGithub}</a></div>
        <div className="panel"><Body id={c.id} base={blob(catalog, c.path)} /></div>
      </section>
    </>
  );
}

export const WhatsNew = ({ catalog }: { catalog: Catalog }) => (
  <>
    <h1>{t.nav.whatsNew}</h1>
    <p className="lead dim">{t.whatsNewText}</p>
    <ul className="list">{catalog.releases.map((r) => <ReleaseItem key={r.plugin + r.version} release={r} catalog={catalog} />)}</ul>
  </>
);

export function GettingStarted({ catalog }: { catalog: Catalog }) {
  const g = t.gettingStarted;
  return (
    <>
      <h1>{g.title}</h1>
      <p className="lead dim">{g.intro}</p>
      <ol className="steps">
        {g.steps(catalog.marketplace, catalog.repository.replace('https://github.com/', '')).map((s) => (
          <li key={s.title}><h2>{s.title}</h2><p className="dim">{s.text}</p><Command command={s.command} /></li>
        ))}
      </ol>
      <section className="panel"><h2>{g.team}</h2><p className="dim">{g.teamText}</p><a href={blob(catalog, 'docs/RELEASES.md')}>{g.teamLink}</a></section>
    </>
  );
}
