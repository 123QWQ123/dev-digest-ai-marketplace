# research-tools

A read-only researcher agent that answers questions about a repository or external documentation with evidence.

## Use case

You need a fact before you decide: where something is implemented, what depends on it, or what the documentation of a
library says for the version you use.

## Components

| Component | Type | Tools |
|---|---|---|
| `researcher` | Agent | `Read`, `Grep`, `Glob`, `WebSearch`, `WebFetch` |

## Requirements

- Claude Code 2.1.110 or later.
- Network access for external questions. No credentials.
- The agent has no shell and no tool that edits files. It cannot read git history.

## Installation

```bash
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace
claude plugin install research-tools@dev-digest-ai-marketplace --scope project
```

The plugin has no dependencies.

## Quick start

```text
Use research-tools:researcher: where is the retry policy of the HTTP client defined, and who relies on it?
```

A request without a concrete question gets clarifying questions instead of a report.

## Verification

`/agents` shows `research-tools:researcher`. From a clone of this repository, run the evals with
`npm run evals -- research-tools`.

## Support

Open an issue in [the marketplace repository](https://github.com/123QWQ123/dev-digest-ai-marketplace/issues) with the plugin version and the output of
`claude plugin list`. Versions: [CHANGELOG.md](CHANGELOG.md). Clients: [COMPATIBILITY.md](COMPATIBILITY.md).
