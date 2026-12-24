import MiniSearch from 'minisearch';

export type Kind = 'plugin' | 'skill' | 'agent';
export interface Component {
  id: string; kind: 'skill' | 'agent'; name: string; plugin: string; reference: string; manual: boolean;
  description: string; tools: string[]; path: string; text: string;
}
export interface Plugin {
  name: string; version: string; status: 'released' | 'unreleased'; description: string; owner: string; license: string;
  keywords: string[]; dependencies: { name: string; range: string }[]; compatibility: string | null; updated: string | null;
  path: string; text: string; components: Component[];
}
export interface Release { plugin: string; version: string; date: string | null; notes: string; released: boolean }
export interface Stats { plugins: number; skills: number; agents: number; dependencies: number }
export interface Entry { id: string; kind: Kind; name: string; description: string; plugin: Plugin; href: string }
export interface Catalog {
  marketplace: string; repository: string; plugins: Plugin[]; releases: Release[]; stats: Stats;
  entries: Entry[]; search: (query: string) => Entry[];
}

async function get<T>(file: string): Promise<T> {
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function loadCatalog(): Promise<Catalog> {
  const [index, releases, stats] = await Promise.all([
    get<Pick<Catalog, 'marketplace' | 'repository' | 'plugins'>>('index.json'),
    get<Release[]>('releases.json'),
    get<Stats>('stats.json'),
  ]);
  const entries: Entry[] = [];
  const mini = new MiniSearch({
    fields: ['name', 'description', 'keywords', 'text'],
    searchOptions: { boost: { name: 5, keywords: 3, description: 2 }, prefix: true, fuzzy: 0.2, combineWith: 'AND' },
  });
  const add = (entry: Entry, keywords: string[], text: string) => {
    entries.push(entry);
    mini.add({ id: entry.id, name: entry.name, description: entry.description, keywords: keywords.join(' '), text });
  };
  for (const plugin of index.plugins) {
    const { name, description } = plugin;
    add({ id: `plugin/${name}`, kind: 'plugin', name, description, plugin, href: `#/plugin/${name}` }, plugin.keywords, plugin.text);
    for (const c of plugin.components) {
      add({ id: c.id, kind: c.kind, name: c.name, description: c.description, plugin, href: `#/artifact/${c.id}` }, [name], c.text);
    }
  }
  const byId = new Map(entries.map((e) => [e.id, e]));
  const search = (query: string) =>
    query.trim() ? mini.search(query).flatMap((r) => byId.get(String(r.id)) ?? []) : entries;
  return { ...index, releases, stats, entries, search };
}

export const installCommand = (plugin: string, marketplace: string) => `/plugin install ${plugin}@${marketplace}`;
