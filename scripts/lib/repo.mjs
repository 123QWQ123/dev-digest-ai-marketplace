import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const git = (root, ...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** Tracked and new files, without ignored ones; deleted files are skipped. */
export function listFiles(root) {
  return git(root, 'ls-files', '-co', '--exclude-standard', '-z')
    .split('\0')
    .filter((f) => f && existsSync(join(root, f)));
}

/** Flat `key: value` frontmatter, which is all that skills and agents use. */
export function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([\w-]+):\s*(.*)$/.exec(line);
    if (kv) out[kv[1]] = kv[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return out;
}

export function components(pluginDir) {
  const dirs = (p) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }) : []);
  const skills = dirs(join(pluginDir, 'skills'))
    .filter((d) => d.isDirectory())
    .map((d) => ({ kind: 'skill', name: d.name, file: join(pluginDir, 'skills', d.name, 'SKILL.md') }));
  const agents = dirs(join(pluginDir, 'agents'))
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => ({ kind: 'agent', name: d.name.slice(0, -3), file: join(pluginDir, 'agents', d.name) }));
  return [...skills, ...agents];
}
