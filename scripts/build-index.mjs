#!/usr/bin/env node
// Generate the data of the catalog site from the repository. See docs/SITE-SPEC.md.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { components, frontmatter, git, readJson } from './lib/repo.mjs';

const TEXT_LIMIT = 6000;
const body = (markdown) => markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim();
const plain = (markdown) =>
  markdown.replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`|>[\]()-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, TEXT_LIMIT);

export function parseChangelog(text) {
  return text.split(/^## /m).slice(1).flatMap((section) => {
    const m = /^\[(\d+\.\d+\.\d+)\](?: - (\S+))?\s*\n([\s\S]*)$/.exec(section);
    if (!m) return [];
    return [{ version: m[1], date: /^\d{4}-\d{2}-\d{2}$/.test(m[2] ?? '') ? m[2] : null, notes: m[3].trim() }];
  });
}

export function buildIndex(root) {
  const market = readJson(join(root, '.claude-plugin/marketplace.json'));
  const tags = new Set(git(root, 'tag', '--list').split('\n'));
  const bodies = new Map();
  const releases = [];
  const plugins = market.plugins.map(({ name, source }) => {
    const dir = join(root, source);
    const m = readJson(join(dir, '.claude-plugin/plugin.json'));
    const readme = readFileSync(join(dir, 'README.md'), 'utf8');
    bodies.set(`plugin/${name}`, readme);
    for (const r of parseChangelog(readFileSync(join(dir, 'CHANGELOG.md'), 'utf8'))) {
      releases.push({ plugin: name, ...r, released: tags.has(`${name}--v${r.version}`) });
    }
    return {
      name,
      version: m.version,
      status: tags.has(`${name}--v${m.version}`) ? 'released' : 'unreleased',
      description: m.description,
      owner: m.author.name,
      license: m.license,
      keywords: m.keywords ?? [],
      dependencies: (m.dependencies ?? []).map((d) => ({ name: d.name, range: d.version })),
      compatibility: m.engines?.['claude-code'] ? `Claude Code ${m.engines['claude-code']}` : null,
      updated: git(root, 'log', '-1', '--format=%cs', '--', relative(root, dir)) || null,
      path: relative(root, dir),
      text: plain(readme),
      components: components(dir).map((c) => {
        const source = readFileSync(c.file, 'utf8');
        const fm = frontmatter(source);
        const id = `${c.kind}/${name}/${c.name}`;
        bodies.set(id, body(source));
        return {
          id, kind: c.kind, name: c.name, plugin: name,
          reference: `${name}:${c.name}`,
          manual: fm['disable-model-invocation'] === 'true',
          description: fm.description,
          tools: (fm.tools ?? '').split(',').map((t) => t.trim()).filter(Boolean),
          path: relative(root, c.file),
          text: plain(body(source)),
        };
      }),
    };
  });
  releases.sort((a, b) => (b.date ?? '9').localeCompare(a.date ?? '9') || a.plugin.localeCompare(b.plugin));
  const all = plugins.flatMap((p) => p.components);
  return {
    index: { marketplace: market.name, repository: readJson(join(root, 'package.json')).repository.url, plugins },
    releases,
    stats: {
      plugins: plugins.length,
      skills: all.filter((c) => c.kind === 'skill').length,
      agents: all.filter((c) => c.kind === 'agent').length,
      dependencies: plugins.reduce((n, p) => n + p.dependencies.length, 0),
    },
    bodies,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const out = join(root, 'site/public');
  const { index, releases, stats, bodies } = buildIndex(root);
  if (existsSync(join(out, 'bodies'))) rmSync(join(out, 'bodies'), { recursive: true });
  const write = (file, text) => {
    mkdirSync(dirname(join(out, file)), { recursive: true });
    writeFileSync(join(out, file), text);
  };
  for (const [name, data] of Object.entries({ index, releases, stats })) write(`${name}.json`, JSON.stringify(data));
  for (const [id, text] of bodies) write(`bodies/${id}.md`, text);
  console.log(`index: ${stats.plugins} plugins, ${stats.skills} skills, ${stats.agents} agents, ${releases.length} releases`);
}
