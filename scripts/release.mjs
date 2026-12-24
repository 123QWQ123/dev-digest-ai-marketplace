#!/usr/bin/env node
// Release one plugin from main. Usage: release.mjs <plugin> [--publish]
// Without --publish it only runs the checks and prints the release notes.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { git, readJson } from './lib/repo.mjs';
import { satisfies } from './lib/semver.mjs';
import { validateRepo } from './validate.mjs';

export const tagName = (plugin, version) => `${plugin}--v${version}`;

export function changelogSection(text, version) {
  const start = text.indexOf(`## [${version}]`);
  if (start < 0) return null;
  const next = text.indexOf('\n## [', start + 1);
  return text.slice(start, next < 0 ? undefined : next).trim();
}

/** Everything that can be checked without the network. */
export function checkRelease(root, plugin) {
  const dir = join(root, 'plugins', plugin);
  if (!existsSync(dir)) return { problems: [`unknown plugin ${plugin}`] };
  const manifest = readJson(join(dir, '.claude-plugin/plugin.json'));
  const tag = tagName(plugin, manifest.version);
  const problems = [...validateRepo(root).errors];
  if (git(root, 'branch', '--show-current') !== 'main') problems.push('not on main');
  if (git(root, 'status', '--porcelain')) problems.push('working tree is not clean');
  const tags = git(root, 'tag', '--list').split('\n');
  if (tags.includes(tag)) problems.push(`${tag} already exists; tags are immutable, bump the version`);
  for (const dep of manifest.dependencies ?? []) {
    const prefix = `${dep.name}--v`;
    const released = tags.some((t) => t.startsWith(prefix) && satisfies(t.slice(prefix.length), dep.version));
    if (!released) problems.push(`release ${dep.name}@${dep.version} first: no matching tag`);
  }
  const evidence = join('docs', 'evals', `${plugin}-${manifest.version}.md`);
  if (!existsSync(join(root, evidence))) problems.push(`missing eval evidence ${evidence}`);
  if (problems.length) return { problems };

  const sha = git(root, 'rev-parse', 'HEAD');
  const notes = [
    changelogSection(readFileSync(join(dir, 'CHANGELOG.md'), 'utf8'), manifest.version),
    `### Release evidence\n\n- Tag: \`${tag}\`\n- Commit: \`${sha}\``,
    readFileSync(join(root, evidence), 'utf8').trim(),
  ].join('\n\n');
  return { problems, tag, sha, dir, notes, version: manifest.version };
}

function main() {
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  const [plugin] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!plugin) throw new Error('Usage: release.mjs <plugin> [--publish]');
  git(root, 'fetch', '--quiet', '--tags', 'origin', 'main');
  const r = checkRelease(root, plugin);
  if (r.sha && r.sha !== git(root, 'rev-parse', 'origin/main')) r.problems.push('HEAD is not origin/main');
  if (r.sha) {
    const checks = JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/commits/${r.sha}/check-runs`], { cwd: root, encoding: 'utf8' }));
    const validate = checks.check_runs.find((c) => c.name === 'validate');
    if (validate?.conclusion !== 'success') r.problems.push(`CI job "validate" is not green for ${r.sha}`);
  }
  if (r.problems.length) {
    for (const p of r.problems) console.error(`error ${p}`);
    process.exitCode = 1;
    return;
  }
  console.log(r.notes);
  if (!process.argv.includes('--publish')) {
    console.log(`\nDry run: all checks passed. Add --publish to create ${r.tag}.`);
    return;
  }
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] });
  run('claude', ['plugin', 'tag', r.dir, '--push']);
  run('gh', ['release', 'create', r.tag, '--verify-tag', '--title', `${plugin} ${r.version}`, '--notes', r.notes]);
  run('gh', ['workflow', 'run', 'pages.yml', '--ref', 'main']); // Pages deploys only from main, not from a tag
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(`error ${e.message}`); process.exitCode = 1; }
}
