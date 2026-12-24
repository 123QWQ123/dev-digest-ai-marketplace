### Eval results

- Date: 2026-12-24, Claude Code 2.1.357, agent and judge model `claude-haiku-5-5`
- Tested commit: `964739f1a45972bcdd7f8918da1159299fd29ae2` (later commits before the release change no skill or agent)
- Cost at list price: 0.02 USD

| Case | Runs passed |
|---|---|
| `ignores-unrelated-request` | 3 of 3 |
| `reference-files-survive` | 3 of 3 |

The evals do not cover the permission change itself. The validator now rejects a skill that pre-approves a whole tool.
