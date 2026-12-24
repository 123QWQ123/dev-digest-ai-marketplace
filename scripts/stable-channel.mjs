#!/usr/bin/env node
// Write the stable channel: a catalog pinned to released commits, and the plugin that locks their versions.
// Usage: stable-channel.mjs <directory> <plugin>@<version> ...   (one argument per plugin in the channel)
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { git, readJson } from './lib/repo.mjs';
import { satisfies } from './lib/semver.mjs';

export const STABLE_NAME = 'dev-digest-ai-stable';
export const LOCK_NAME = 'stable-lock';

/**
 * A pinned catalog entry alone does not hold a dependency: Claude Code resolves the range `^1.0.0` to the highest matching
 * tag of the repository, not to the pin. An installed plugin that requires the exact versions does hold them.
 */
const lockManifest = (picks, version) => ({
  $schema: 'https://json.schemastore.org/claude-code-plugin-manifest.json',
  name: LOCK_NAME,
  version,
  description: 'Installs the plugins of the stable channel and holds them at their verified versions',
  author: { name: '123QWQ123' },
  license: 'MIT',
  dependencies: [...picks].map(([name, v]) => ({ name, version: `=${v}` })),
});

export function stableChannel(root, specs, url, lockVersion = '1.0.0') {
  const picks = new Map(specs.map((s) => {
    const m = /^([a-z0-9-]+)@(\d+\.\d+\.\d+)$/.exec(s);
    if (!m) throw new Error(`Expected <plugin>@<X.Y.Z>, got "${s}"`);
    return [m[1], m[2]];
  }));
  if (!picks.size) throw new Error('Name at least one <plugin>@<version>');
  const plugins = [...picks].map(([name, version]) => {
    const ref = `${name}--v${version}`;
    const sha = git(root, 'rev-parse', '--verify', `refs/tags/${ref}^{commit}`);
    const manifest = JSON.parse(git(root, 'show', `${sha}:plugins/${name}/.claude-plugin/plugin.json`));
    if (manifest.version !== version) throw new Error(`${ref} holds version ${manifest.version}`);
    for (const dep of manifest.dependencies ?? []) {
      if (!satisfies(picks.get(dep.name), dep.version)) {
        throw new Error(`${name}@${version} needs ${dep.name}@${dep.version} in the channel`);
      }
    }
    return {
      name,
      description: manifest.description,
      source: { source: 'git-subdir', url, path: `plugins/${name}`, ref, sha },
    };
  });
  const lock = lockManifest(picks, lockVersion);
  plugins.push({ name: LOCK_NAME, description: lock.description, source: `./plugins/${LOCK_NAME}` });
  const catalog = {
    $schema: 'https://json.schemastore.org/claude-code-marketplace.json',
    name: STABLE_NAME,
    description: 'Verified releases of dev-digest-ai-marketplace, pinned to exact commits',
    owner: { name: '123QWQ123' },
    plugins,
  };
  return { '.claude-plugin/marketplace.json': catalog, [`plugins/${LOCK_NAME}/.claude-plugin/plugin.json`]: lock };
}

/** The lock needs a new version whenever its content changes, or installed copies are not updated. */
export function nextLockVersion(previous, picks) {
  if (!previous) return '1.0.0';
  const wanted = JSON.stringify(picks.map((s) => s.replace('@', '@=')).sort());
  const current = JSON.stringify(previous.dependencies.map((d) => `${d.name}@${d.version}`).sort());
  if (wanted === current) return previous.version;
  const [major, minor] = previous.version.split('.').map(Number);
  return `${major}.${minor + 1}.0`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  try {
    const [dir, ...specs] = process.argv.slice(2);
    if (!dir || dir.includes('@') || !existsSync(dir)) throw new Error('Usage: stable-channel.mjs <directory> <plugin>@<version> ...');
    const url = process.env.CHANNEL_URL ?? 'https://github.com/123QWQ123/dev-digest-ai-marketplace.git';
    const lockFile = join(dir, 'plugins', LOCK_NAME, '.claude-plugin/plugin.json');
    const version = nextLockVersion(existsSync(lockFile) ? readJson(lockFile) : null, specs);
    for (const [file, data] of Object.entries(stableChannel(root, specs, url, version))) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      writeFileSync(join(dir, file), `${JSON.stringify(data, null, 2)}\n`);
      console.log(`wrote ${file}`);
    }
  } catch (e) {
    console.error(`error ${e.message}`);
    process.exitCode = 1;
  }
}
