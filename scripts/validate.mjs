#!/usr/bin/env node
// Repository rules that `claude plugin validate` does not check. Usage: validate.mjs [--base <git ref>]
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { components, frontmatter, git, listFiles, readJson } from './lib/repo.mjs';
import { compare, parse, satisfies } from './lib/semver.mjs';

const README_SECTIONS = [
  'Use case', 'Components', 'Requirements', 'Installation', 'Quick start', 'Verification', 'Support',
];
const REQUIRED_FILES = ['README.md', 'CHANGELOG.md', 'COMPATIBILITY.md'];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CONTENT_RULES = [
  ['possible secret', /\b(sk-(?:ant-|or-|proj-)?[\w-]{20,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[\w-]{10,})|-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['absolute home path', /(?:\/Users|\/home)\/[a-z][\w.-]*\/|[A-Z]:\\Users\\/],
  ['non-English (Cyrillic) text', /[\u0400-\u04FF]/],
];

export function validateRepo(root, { base } = {}) {
  const errors = [];
  const notes = [];
  const fail = (where, message) => errors.push(`${where}: ${message}`);

  let market;
  try {
    market = readJson(join(root, '.claude-plugin/marketplace.json'));
  } catch (e) {
    return { errors: [`.claude-plugin/marketplace.json: ${e.message}`], notes };
  }

  const plugins = new Map();
  for (const entry of market.plugins ?? []) {
    const where = `marketplace entry "${entry.name}"`;
    if (!KEBAB.test(entry.name ?? '')) { fail(where, 'name must be kebab-case'); continue; }
    if (plugins.has(entry.name)) { fail(where, 'duplicate name'); continue; }
    if (entry.source !== `./plugins/${entry.name}`) { fail(where, `source must be ./plugins/${entry.name}`); continue; }
    if ('version' in entry) fail(where, 'keep version only in plugin.json');
    const dir = join(root, 'plugins', entry.name);
    try {
      plugins.set(entry.name, { dir, manifest: readJson(join(dir, '.claude-plugin/plugin.json')) });
    } catch (e) {
      fail(where, `cannot read plugin.json: ${e.message}`);
    }
  }
  const pluginsRoot = join(root, 'plugins');
  for (const d of existsSync(pluginsRoot) ? readdirSync(pluginsRoot, { withFileTypes: true }) : []) {
    if (d.isDirectory() && !(market.plugins ?? []).some((p) => p.name === d.name)) {
      fail(`plugins/${d.name}`, 'not registered in marketplace.json');
    }
  }

  for (const [name, { dir, manifest }] of plugins) checkPlugin(name, dir, manifest);
  checkContent();
  if (base) checkBumps();
  return { errors, notes };

  function checkPlugin(name, dir, m) {
    const where = `plugins/${name}`;
    if (m.name !== name) fail(where, `plugin.json name is "${m.name}"`);
    if (!parse(m.version)) fail(where, 'version must be X.Y.Z');
    for (const key of ['description', 'license']) if (!m[key]) fail(where, `plugin.json needs ${key}`);
    if (!m.author?.name) fail(where, 'plugin.json needs author.name');
    for (const file of REQUIRED_FILES) if (!existsSync(join(dir, file))) fail(where, `missing ${file}`);

    const read = (f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : '');
    const headings = new Set([...read('README.md').matchAll(/^## (.+?)\s*$/gm)].map((h) => h[1]));
    for (const s of README_SECTIONS) if (!headings.has(s)) fail(where, `README.md needs a "## ${s}" section`);
    if (!read('CHANGELOG.md').includes(`## [${m.version}]`)) fail(where, `CHANGELOG.md has no entry for ${m.version}`);
    const evals = join(dir, 'evals');
    if (!existsSync(evals) || readdirSync(evals).length === 0) fail(where, 'evals/ must hold at least one case');

    const deps = new Map();
    for (const d of m.dependencies ?? []) {
      const dep = typeof d === 'string' ? { name: d } : d;
      deps.set(dep.name, dep);
      if (!dep.version) fail(where, `dependency ${dep.name} needs a version range`);
      const target = plugins.get(dep.name);
      if (!target) fail(where, `dependency ${dep.name} is not in this marketplace`);
      else if (dep.version && !satisfies(target.manifest.version, dep.version)) {
        fail(where, `dependency ${dep.name}@${dep.version} does not accept ${target.manifest.version}`);
      }
    }
    for (const c of components(dir)) {
      const at = relative(root, c.file);
      const fm = existsSync(c.file) ? frontmatter(readFileSync(c.file, 'utf8')) : null;
      if (!fm) { fail(at, 'missing file or frontmatter'); continue; }
      if (fm.name !== c.name) fail(at, `frontmatter name "${fm.name}" must be "${c.name}"`);
      if (!fm.description) fail(at, 'frontmatter needs a description');
      if (c.kind === 'agent' && !fm.tools) fail(at, 'agent must list its tools explicitly');
      // allowed-tools of a skill grants tools without asking; a bare name grants every command or file.
      const open = String(fm['allowed-tools'] ?? '').match(/\b(Bash|Write|Edit)\b(?!\()/);
      if (open) fail(at, `allowed-tools must not grant all of ${open[1]}`);
    }
    checkReferences(name, dir, deps);
  }

  /** `plugin:component` mentions must exist and come from this plugin or a declared dependency. */
  function checkReferences(name, dir, deps) {
    const known = [...plugins.keys()].join('|');
    const pattern = new RegExp(`\\b(${known}):([a-z0-9]+(?:-[a-z0-9]+)*)`, 'g');
    for (const file of listFiles(dir).filter((f) => f.endsWith('.md'))) {
      if (file === 'CHANGELOG.md') continue;
      for (const [ref, plugin, component] of readFileSync(join(dir, file), 'utf8').matchAll(pattern)) {
        const at = `plugins/${name}/${file}`;
        if (!components(plugins.get(plugin).dir).some((c) => c.name === component)) fail(at, `unknown component ${ref}`);
        else if (plugin !== name && !deps.has(plugin)) fail(at, `${ref} used without a dependency on ${plugin}`);
      }
    }
  }

  function checkContent() {
    for (const file of listFiles(root)) {
      const path = join(root, file);
      if (lstatSync(path).isSymbolicLink()) { fail(file, 'symlinks are not allowed'); continue; }
      const buffer = readFileSync(path);
      if (buffer.includes(0)) continue;
      buffer.toString('utf8').split('\n').forEach((line, i) => {
        for (const [label, rule] of CONTENT_RULES) if (rule.test(line)) fail(`${file}:${i + 1}`, label);
      });
    }
  }

  function checkBumps() {
    const from = git(root, 'merge-base', base, 'HEAD');
    const show = (path) => {
      try { return git(root, 'show', `${from}:${path}`); } catch { return null; }
    };
    for (const [name, { dir, manifest }] of plugins) {
      const old = show(`plugins/${name}/.claude-plugin/plugin.json`);
      if (old === null) { notes.push(`${name}: new plugin ${manifest.version}`); continue; }
      const changed = git(root, 'diff', '--name-only', from, '--', `plugins/${name}`);
      const before = JSON.parse(old).version;
      if (changed && compare(manifest.version, before) <= 0) {
        fail(`plugins/${name}`, `files changed but version is still ${before}; users would not get the update`);
      }
      for (const c of components(dir).filter((c) => c.kind === 'agent')) {
        const prev = show(relative(root, c.file));
        const tools = (text) => (text ? frontmatter(text)?.tools : undefined) ?? '(none)';
        const [was, now] = [tools(prev), tools(readFileSync(c.file, 'utf8'))];
        if (was !== now) notes.push(`permission change in ${name}:${c.name}: ${was} -> ${now}`);
      }
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--base');
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const { errors, notes } = validateRepo(root, { base: i > 0 ? process.argv[i + 1] : undefined });
  for (const n of notes) console.log(`note  ${n}`);
  for (const e of errors) console.error(`error ${e}`);
  console.log(errors.length ? `FAILED: ${errors.length} problem(s)` : 'OK: repository rules hold');
  process.exitCode = errors.length ? 1 : 0;
}
