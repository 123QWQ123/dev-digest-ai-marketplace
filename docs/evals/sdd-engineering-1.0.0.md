### Eval results

- Date: 2026-12-24, Claude Code 2.1.357, agent and judge model `claude-haiku-5-5`
- Tested commit: `720dd01bbf22819361a06c7533f62da927276a14` (later commits before the release change no skill or agent)
- Cost at list price: 0.52 USD

| Case | Runs passed |
|---|---|
| `ignores-unrelated-request` | 3 of 3 |
| `plan-from-approved-spec` | 3 of 3 |
| `plan-refuses-draft-spec` | 3 of 3 |
| `retro-only-on-request` | 3 of 3 |
| `spec-asks-when-vague` | 3 of 3 |
| `spec-from-clear-request` | 3 of 3 |
| `verifier-finds-missing-criterion` | 3 of 3 |
| `run-plan-full-cycle` | 5 of 5 |
