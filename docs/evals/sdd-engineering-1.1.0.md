### Eval results

- Date: 2026-12-24, Claude Code 2.1.357, agent and judge model `claude-haiku-5-5`
- Tested commit: `c0d6a57c51bd2c5dab44c106562c6c458f12a0a8` (later commits before the release change no skill or agent)
- Cost at list price: 0.63 USD, including the run on 1.0.0

| Case | Runs passed |
|---|---|
| `spec-covers-every-requirement` (new) | 5 of 5 |
| `ignores-unrelated-request` | 3 of 3 |
| `plan-from-approved-spec` | 3 of 3 |
| `plan-refuses-draft-spec` | 3 of 3 |
| `retro-only-on-request` | 3 of 3 |
| `run-plan-full-cycle` | 3 of 3 |
| `spec-asks-when-vague` | 3 of 3 |
| `spec-from-clear-request` | 3 of 3 |
| `verifier-finds-missing-criterion` | 3 of 3 |

The new case fails on 1.0.0 in 3 of 3 runs: the spec has no requirement coverage. Its first run on 1.1.0 passed 2 of 3: one
reply said "not ready for approval", and the check accepted only "Ready for approval: no". The check now accepts both wordings;
the plugin was not changed, and the case was run again five times.
