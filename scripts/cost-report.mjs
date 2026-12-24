#!/usr/bin/env node
// Medians per eval case from result directories made with `npm run evals -- <plugin> --keep-temp --out <dir>`.
// Usage: cost-report.mjs <result dir> [...]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export function readRun(run) {
  const events = readFileSync(run.tracePath, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const models = Object.entries(events.findLast((e) => e.type === 'result')?.modelUsage ?? {});
  const sum = (key) => models.reduce((n, [, u]) => n + u[key], 0);
  const messages = events.filter((e) => e.type === 'assistant').map((e) => e.message);
  return {
    models: models.map(([name]) => name),
    input: sum('inputTokens'),
    cacheWrite: sum('cacheCreationInputTokens'),
    cacheRead: sum('cacheReadInputTokens'),
    output: sum('outputTokens'),
    apiCalls: new Set(messages.map((m) => m.id)).size,
    toolCalls: new Set(messages.flatMap((m) => m.content).filter((c) => c.type === 'tool_use').map((c) => c.id)).size,
    seconds: run.durationSeconds,
    usd: run.costUsd - (run.judgeCostUsd ?? 0),
  };
}

const METRICS = ['input', 'cacheWrite', 'cacheRead', 'output', 'apiCalls', 'toolCalls', 'seconds', 'usd'];
console.log(`| Case | Runs | Passed | ${METRICS.join(' | ')} | usd min to max | Model |`);
console.log(`|---|---|---|${METRICS.map(() => '---|').join('')}---|---|`);
for (const dir of process.argv.slice(2)) {
  const doc = JSON.parse(readFileSync(join(dir, 'aggregate-result.json'), 'utf8'));
  for (const c of doc.cases) {
    const runs = c.arms.with;
    const data = runs.map(readRun);
    const cells = METRICS.map((m) => {
      const v = median(data.map((d) => d[m]));
      return m === 'usd' ? v.toFixed(4) : Math.round(v);
    });
    const usd = data.map((d) => d.usd);
    const range = `${Math.min(...usd).toFixed(4)} to ${Math.max(...usd).toFixed(4)}`;
    const models = [...new Set(data.flatMap((d) => d.models))].join(', ');
    console.log(`| ${c.name} | ${runs.length} | ${runs.filter((r) => r.score === 1).length} | ${cells.join(' | ')} | ${range} | ${models} |`);
  }
}
