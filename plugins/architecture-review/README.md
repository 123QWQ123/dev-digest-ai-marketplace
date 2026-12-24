# architecture-review

A read-only architecture reviewer agent that checks a change against the rules the repository documents.

## Use case

You want to know whether a change breaks the architecture the team agreed on, with a proof for each finding.

## Components

| Component | Type | Tools |
|---|---|---|
| `architecture-reviewer` | Agent | `Read`, `Grep`, `Glob`, `Bash`, `Skill` |

The rules come from the repository: `CLAUDE.md`, `AGENTS.md`, architecture docs, ADRs and checker configs. Only for a layer
without documented rules does the agent use `onion-architecture` and `frontend-architecture` from
`engineering-paved-path`, and it labels those findings as fallback.

## Requirements

- Claude Code 2.1.110 or later and git.
- `Bash` is needed for `git diff` and the project's own architecture check. The agent is told to run read-only commands, but
  a plugin cannot enforce that: Claude Code's permission rules do. Keep `Bash` on "ask" if you want to see every command.

## Installation

```bash
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace
claude plugin install architecture-review@dev-digest-ai-marketplace --scope project
```

Claude Code installs the dependencies with it: `engineering-paved-path`.

## Quick start

```text
Use architecture-review:architecture-reviewer on this branch against main.
```

The last line of the report is `Blocking: yes (...)` or `Blocking: no`.

## Verification

`/agents` shows `architecture-review:architecture-reviewer`. From a clone of this repository, run the evals with
`npm run evals -- architecture-review`.

## Support

Open an issue in [the marketplace repository](https://github.com/123QWQ123/dev-digest-ai-marketplace/issues) with the plugin version and the output of
`claude plugin list`. Versions: [CHANGELOG.md](CHANGELOG.md). Clients: [COMPATIBILITY.md](COMPATIBILITY.md).
