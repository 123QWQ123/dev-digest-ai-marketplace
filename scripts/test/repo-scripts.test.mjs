import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { git } from '../lib/repo.mjs';
import { satisfies } from '../lib/semver.mjs';
import { changelogSection, checkRelease } from '../release.mjs';
import { nextLockVersion, stableChannel } from '../stable-channel.mjs';
import { validateRepo } from '../validate.mjs';

const made = [];
afterEach(() => made.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const README = ['Use case', 'Components', 'Requirements', 'Installation', 'Quick start', 'Verification', 'Support']
  .map((s) => `## ${s}\n\ntext\n`).join('\n');

function write(root, path, content) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content));
}

function plugin(root, name, version = '1.0.0', dependencies = []) {
  const p = `plugins/${name}`;
  write(root, `${p}/.claude-plugin/plugin.json`, { name, version, description: 'd', license: 'MIT', author: { name: 'a' }, dependencies });
  write(root, `${p}/README.md`, README);
  write(root, `${p}/CHANGELOG.md`, `# Changelog\n\n## [${version}]\n\n- change ${version}\n`);
  write(root, `${p}/COMPATIBILITY.md`, 'x');
  write(root, `${p}/evals/case/prompt.md`, 'x');
  write(root, `${p}/agents/${name}-agent.md`, `---\nname: ${name}-agent\ndescription: d\ntools: Read\n---\nbody\n`);
}

/** A valid repository: `app` depends on `lib`. */
function repo() {
  const root = mkdtempSync(join(tmpdir(), 'market-'));
  made.push(root);
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'config', 'user.email', 'test@example.com');
  git(root, 'config', 'user.name', 'test');
  git(root, 'config', 'commit.gpgsign', 'false');
  write(root, '.claude-plugin/marketplace.json', {
    name: 'm', owner: { name: 'o' },
    plugins: ['lib', 'app'].map((name) => ({ name, source: `./plugins/${name}` })),
  });
  plugin(root, 'lib');
  plugin(root, 'app', '1.0.0', [{ name: 'lib', version: '^1.0.0' }]);
  return root;
}

function commit(root) {
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'c');
}

test('semver ranges', () => {
  assert.equal(satisfies('1.4.0', '^1.2.0'), true);
  assert.equal(satisfies('2.0.0', '^1.2.0'), false);
  assert.equal(satisfies('0.3.0', '^0.2.0'), false);
  assert.equal(satisfies('1.3.0', '~1.2.0'), false);
  assert.equal(satisfies('1.2.0', '=1.2.0'), true);
  assert.equal(satisfies(undefined, '^1.0.0'), false);
});

test('a complete repository passes', () => {
  assert.deepEqual(validateRepo(repo()).errors, []);
});

test('reports missing README sections, changelog entries and unregistered plugins', () => {
  const root = repo();
  write(root, 'plugins/lib/README.md', '## Use case\n');
  write(root, 'plugins/lib/CHANGELOG.md', '## [0.9.0]\n');
  write(root, 'plugins/ghost/README.md', 'x');
  const text = validateRepo(root).errors.join('\n');
  assert.match(text, /plugins\/lib: README\.md needs a "## Support" section/);
  assert.match(text, /plugins\/lib: CHANGELOG\.md has no entry for 1\.0\.0/);
  assert.match(text, /plugins\/ghost: not registered/);
});

test('reports secrets, home paths and Cyrillic text with a line number', () => {
  const root = repo();
  // Built at run time so that this file passes the same rules.
  write(root, 'a.md', `ok\n${'ghp_' + 'a'.repeat(36)}\n${'/Us' + 'ers/ivan/x'}\n\u043f\u0440\u0438\u0432\u0456\u0442\n`);
  const { errors } = validateRepo(root);
  assert.deepEqual(errors, ['a.md:2: possible secret', 'a.md:3: absolute home path', 'a.md:4: non-English (Cyrillic) text']);
});

test('references need an existing component and a declared dependency', () => {
  const root = repo();
  write(root, 'plugins/app/agents/app-agent.md', '---\nname: app-agent\ndescription: d\ntools: Read\n---\nlib:lib-agent lib:nope\n');
  write(root, 'plugins/lib/README.md', `${README}\napp:app-agent\n`);
  assert.deepEqual(validateRepo(root).errors, [
    'plugins/lib/README.md: app:app-agent used without a dependency on app',
    'plugins/app/agents/app-agent.md: unknown component lib:nope',
  ]);
});

test('a skill may pre-approve exact commands, not a whole tool', () => {
  const root = repo();
  const skill = (tools) => write(root, 'plugins/lib/skills/s/SKILL.md', `---\nname: s\ndescription: d\nallowed-tools: ${tools}\n---\n`);
  skill('Read, Bash(npm test)');
  assert.deepEqual(validateRepo(root).errors, []);
  skill('Read, Bash');
  assert.deepEqual(validateRepo(root).errors, ['plugins/lib/skills/s/SKILL.md: allowed-tools must not grant all of Bash']);
});

test('a changed plugin needs a bump, and tool changes are reported', () => {
  const root = repo();
  commit(root);
  git(root, 'switch', '-qc', 'feat');
  write(root, 'plugins/lib/agents/lib-agent.md', '---\nname: lib-agent\ndescription: d\ntools: Read, Bash\n---\n');
  const r = validateRepo(root, { base: 'main' });
  assert.match(r.errors.join(), /version is still 1\.0\.0/);
  assert.deepEqual(r.notes, ['permission change in lib:lib-agent: Read -> Read, Bash']);
  plugin(root, 'lib', '1.0.1');
  assert.deepEqual(validateRepo(root, { base: 'main' }).errors, []);
});

test('release needs dependency tags and eval evidence, and never reuses a tag', () => {
  const root = repo();
  commit(root);
  assert.deepEqual(checkRelease(root, 'app').problems, [
    'release lib@^1.0.0 first: no matching tag',
    'missing eval evidence docs/evals/app-1.0.0.md',
  ]);
  write(root, 'docs/evals/app-1.0.0.md', 'evals: 3/3');
  commit(root);
  git(root, 'tag', 'lib--v1.0.0');
  const ok = checkRelease(root, 'app');
  assert.equal(ok.tag, 'app--v1.0.0');
  assert.ok(ok.notes.includes('- change 1.0.0') && ok.notes.includes(ok.sha) && ok.notes.includes('evals: 3/3'));
  git(root, 'tag', 'app--v1.0.0');
  assert.match(checkRelease(root, 'app').problems.join(), /already exists/);
});

test('changelog section stops at the next version', () => {
  assert.equal(changelogSection('# C\n\n## [1.1.0]\n\nnew\n\n## [1.0.0]\n\nold\n', '1.1.0'), '## [1.1.0]\n\nnew');
});

test('stable channel pins the tagged commit, not the current one', () => {
  const root = repo();
  commit(root);
  const sha = git(root, 'rev-parse', 'HEAD');
  git(root, 'tag', '-am', 'r', 'lib--v1.0.0');
  git(root, 'tag', '-am', 'r', 'app--v1.0.0');
  plugin(root, 'app', '1.1.0', [{ name: 'lib', version: '^1.0.0' }]);
  commit(root);
  const files = stableChannel(root, ['lib@1.0.0', 'app@1.0.0'], 'https://example.com/r.git');
  assert.deepEqual(files['.claude-plugin/marketplace.json'].plugins[1].source, { source: 'git-subdir', url: 'https://example.com/r.git', path: 'plugins/app', ref: 'app--v1.0.0', sha });
  assert.throws(() => stableChannel(root, ['app@1.0.0'], 'u'), /needs lib@\^1\.0\.0/);
});

test('the stable lock requires exact versions and gets a new version when they change', () => {
  const root = repo();
  commit(root);
  git(root, 'tag', '-am', 'r', 'lib--v1.0.0');
  git(root, 'tag', '-am', 'r', 'app--v1.0.0');
  const lock = stableChannel(root, ['lib@1.0.0', 'app@1.0.0'], 'u')['plugins/stable-lock/.claude-plugin/plugin.json'];
  assert.deepEqual(lock.dependencies, [{ name: 'lib', version: '=1.0.0' }, { name: 'app', version: '=1.0.0' }]);
  assert.equal(nextLockVersion(null, ['lib@1.0.0']), '1.0.0');
  assert.equal(nextLockVersion(lock, ['app@1.0.0', 'lib@1.0.0']), '1.0.0');
  assert.equal(nextLockVersion(lock, ['app@1.1.0', 'lib@1.0.0']), '1.1.0');
});
