#!/usr/bin/env node
// Print the marketplace.json of the stable channel, pinned to released commits.
// Usage: stable-channel.mjs <plugin>@<version> ...   (one argument per plugin in the channel)
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { git } from './lib/repo.mjs';
import { satisfies } from './lib/semver.mjs';

export const STABLE_NAME = 'dev-digest-ai-stable';

export function stableManifest(root, specs, url) {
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
  return {
    $schema: 'https://json.schemastore.org/claude-code-marketplace.json',
    name: STABLE_NAME,
    description: 'Verified releases of dev-digest-ai-marketplace, pinned to exact commits',
    owner: { name: '123QWQ123' },
    plugins,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../..');
  try {
    const url = 'https://github.com/123QWQ123/dev-digest-ai-marketplace.git';
    console.log(JSON.stringify(stableManifest(root, process.argv.slice(2), url), null, 2));
  } catch (e) {
    console.error(`error ${e.message}`);
    process.exitCode = 1;
  }
}
