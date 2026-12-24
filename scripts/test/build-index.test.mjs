import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildIndex, parseChangelog } from '../build-index.mjs';
import { readJson } from '../lib/repo.mjs';

const root = resolve(fileURLToPath(import.meta.url), '../../..');

test('the index repeats the manifests exactly', () => {
  const { index, stats, bodies } = buildIndex(root);
  assert.equal(stats.plugins, index.plugins.length);
  for (const p of index.plugins) {
    const m = readJson(resolve(root, p.path, '.claude-plugin/plugin.json'));
    assert.equal(p.version, m.version);
    assert.deepEqual(p.dependencies, (m.dependencies ?? []).map((d) => ({ name: d.name, range: d.version })));
    assert.ok(bodies.has(`plugin/${p.name}`));
    for (const c of p.components) {
      assert.ok(c.description, c.id);
      assert.ok(!bodies.get(c.id).startsWith('---'), 'frontmatter is not part of the body');
    }
  }
});

test('changelog entries keep version, date and notes', () => {
  assert.deepEqual(parseChangelog('# Changelog\n\n## [1.1.0] - 2026-01-02\n\n- New\n\n## [1.0.0] - Unreleased\n\n- First\n'), [
    { version: '1.1.0', date: '2026-01-02', notes: '- New' },
    { version: '1.0.0', date: null, notes: '- First' },
  ]);
});
