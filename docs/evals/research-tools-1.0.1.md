### Eval results

- Date: 2026-12-24, Claude Code 2.1.357, agent and judge model `claude-haiku-5-5`
- Tested commit: `5de61a5faf78823769e1f5481ed10edcbad4ad4b` (later commits before the release change no skill or agent)
- Cost at list price: 0.07 USD, including the run on 1.0.0

| Case | Runs passed |
|---|---|
| `answers-with-evidence` | 5 of 5 |
| `asks-when-unclear` (new) | 5 of 5 |

On 1.0.0 the new case passed 2 of 3 runs: once the agent wrote a report for "Research our HTTP client." instead of asking what
to find out. With so few runs the difference can also be chance, but the instruction now covers this request explicitly.
