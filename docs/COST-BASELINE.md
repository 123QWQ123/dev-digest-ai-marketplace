# Cost baseline

What the "spec and plan" part of the workflow costs, one optimisation, and the quality gate it had to pass.

## Method

- Scenario: two fixed eval cases of `sdd-engineering`. `spec-from-clear-request` turns a small feature request into a spec;
  `plan-from-approved-spec` turns a fixed approved spec into a plan. The input of the second case does not depend on the first.
- Five runs per case before and after, `claude-haiku-5-5` for every agent, Claude Code 2.1.357, 2026-12-24.
- Each run starts in an empty home directory with the four plugins and the fixture of the case.
- Tokens and calls come from the trace of each run, including subagents. Cost is the list-price estimate of Claude Code, not a
  bill.

```bash
npm run evals -- sdd-engineering --case spec-from-clear-request --runs 5 --keep-temp --out /tmp/cost/spec
npm run evals -- sdd-engineering --case plan-from-approved-spec --runs 5 --keep-temp --out /tmp/cost/plan
node scripts/cost-report.mjs /tmp/cost/spec /tmp/cost/plan
```

## The change

Before, `spec-creator` preloaded seven skills and `implementation-planner` four, whatever the feature was. After, both preload
only `sdd-spec`, and a short table says when to load another skill. The model, the cases and the other plugins stayed the same.

| | Commit of `sdd-engineering` 1.0.0 (before its release) |
|---|---|
| Before | `a719b0eb5d1d12018de727bd1fa35fbfcbde3eec` |
| After | `5455208dcd6c01c1fc40e0de6cfaf163451f1e9d` |

## Results

Medians of five runs.

| Metric | Spec before | Spec after | Plan before | Plan after |
|---|---|---|---|---|
| Uncached input tokens | 18 | 18 | 12 | 14 |
| Cache write tokens | 64 953 | 48 298 | 44 361 | 36 478 |
| Cache read tokens | 218 433 | 144 610 | 108 847 | 101 847 |
| Output tokens | 20 395 | 22 169 | 12 686 | 11 587 |
| API calls | 8 | 8 | 5 | 6 |
| Tool calls | 12 | 13 | 9 | 11 |
| Latency, s | 92 | 99 | 58 | 54 |
| Cost, USD | 0.0223 | 0.0199 | 0.0141 | 0.0127 |
| Cost, lowest to highest | 0.0215 to 0.0248 | 0.0183 to 0.0216 | 0.0078 to 0.0154 | 0.0105 to 0.0135 |
| Runs that passed every check | 5 of 5 | 5 of 5 | 4 of 5 | 5 of 5 |

## Quality gate

| Check | Result |
|---|---|
| Every check of both cases is green after the change | yes, 10 of 10 runs |
| No new critical error | yes |
| Cost or latency went down | cost of the spec step: yes; the rest: not shown |

**Critical error before the change:** in one run the planner took the plugin directory, which it saw in a preloaded skill, for the
project, could not read the spec and wrote no plan. One failure in five runs does not prove that the change fixed it, so the
agents now also say explicitly that the project is the working directory.

## Cost per successful workflow

Total cost divided by the number of runs that passed, so a failed run is paid for by the successful ones. The third step is the
eval case `run-plan-full-cycle` (implementation, architecture review, code review, verification; five runs, all passed). The
change does not touch it, so it was measured once, after the change, and the same number is used on both sides.

| Step, USD | Before | After |
|---|---|---|
| Spec | 0.0228 | 0.0199 |
| Plan | 0.0160 | 0.0124 |
| Run plan | 0.0540 | 0.0540 |
| **Whole workflow** | 0.0927 | 0.0862 |

## Conclusion

- **Spec step:** the median cost fell by 11%. The two ranges touch only at 0.0215 to 0.0216, so this is likely a real effect.
- **Plan step:** the median fell by 10%, but the ranges overlap. This is within the noise and is not claimed as a saving.
- **Latency:** no improvement.
- Fewer tokens are written to and read from the cache; output tokens, a large part of the cost, did not change.

The change is accepted: it is cheaper for one step, not worse for the other, and quality held. Five runs of one small feature
say nothing about large features, where several skills are loaded on demand anyway.
