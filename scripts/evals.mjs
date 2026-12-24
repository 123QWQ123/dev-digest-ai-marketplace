#!/usr/bin/env node
// Paid: runs a plugin's evals with pinned models and a cost ceiling.
// Usage: evals.mjs <plugin> [--runs N] [--case glob] [--tag tag] [--max-cost-usd N] [--out dir] [--keep-temp]
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const MODEL = 'claude-haiku-5-5';
const root = resolve(fileURLToPath(import.meta.url), '../..');
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    runs: { type: 'string', default: '1' },
    case: { type: 'string' },
    tag: { type: 'string' },
    'max-cost-usd': { type: 'string', default: '1' },
    out: { type: 'string' },
    'keep-temp': { type: 'boolean', default: false },
  },
});
const [plugin] = positionals;
if (!plugin || !existsSync(join(root, 'plugins', plugin, 'evals'))) {
  console.error('usage: npm run evals -- <plugin> [--runs N] [--case glob] [--tag tag] [--max-cost-usd N] [--out dir]');
  process.exit(1);
}
const args = [
  // The target is the repository, not the plugin: a case may only load plugins below its target, and it needs the
  // dependencies next to the plugin under test.
  'plugin', 'eval', root, '--eval-dir', `plugins/${plugin}/evals`,
  '--trust-plugin', '--scaffold', '--no-publish',
  '--model', MODEL, '--judge-model', MODEL,
  '--ablation', 'none', '--runs', values.runs, '--concurrency', '4',
  '--max-cost-usd', values['max-cost-usd'],
];
if (values.case) args.push('--case', values.case);
if (values['keep-temp']) args.push('--keep-temp'); // keeps trace.jsonl, which scripts/cost-report.mjs reads
if (values.out) args.push('--output-dir', resolve(values.out));
if (values.tag) args.push('--tag', values.tag);
args.push('--allow-tools', 'Write', 'Edit', 'Bash');
process.exitCode = spawnSync('claude', args, { stdio: ['ignore', 'inherit', 'inherit'] }).status ?? 1;
