# engineering-paved-path

Shared engineering skills for TypeScript teams: architecture, React, Fastify, Drizzle, PostgreSQL, Zod, testing, security, UX states and diagrams.

## Use case

A team wants the same engineering rules in every TypeScript repository without copying skill folders around. Claude
loads a skill only when a task matches it.

## Components

| Skill | Covers | Origin |
|---|---|---|
| `onion-architecture` | Backend layers, placement, enforcement | this marketplace |
| `frontend-architecture` | React and Next.js code placement, import boundaries | this marketplace |
| `unit-testing` | Hermetic unit tests | this marketplace |
| `ux-states-a11y` | UI states and accessibility | this marketplace |
| `react-best-practices` | React patterns and anti-patterns | DevDigest course repository |
| `react-testing-library` | Component tests | DevDigest course repository |
| `security` | OWASP-based secure coding | DevDigest course repository |
| `mermaid-diagram` | Diagrams in Markdown | DevDigest course repository |
| `fastify-best-practices` | Fastify servers | mcollina/skills |
| `drizzle-orm-patterns` | Drizzle ORM | giuseppe-trisciuoglio/developer-kit |
| `postgresql-table-design` | PostgreSQL schemas | wshobson/agents |
| `typescript-expert` | TypeScript | sickn33/antigravity-awesome-skills |
| `zod` | Zod schemas | pproenca/dot-skills |

Third-party skills are MIT-licensed; notices and the list of changes are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). There is no separate Next.js skill: the one DevDigest uses has no licence
that allows republishing, so Next.js structure is covered by `frontend-architecture`.

## Requirements

- Claude Code 2.1.110 or later.
- No MCP servers, hooks, scripts, network access or credentials.

## Installation

```bash
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace
claude plugin install engineering-paved-path@dev-digest-ai-marketplace --scope project
```

The plugin has no dependencies.

## Quick start

Work as usual. Claude picks a skill from its description, or you name one:

```text
Use engineering-paved-path:zod and write a schema for this payload.
```

Skills give advice. When a project documents its own rule, that rule wins.

## Verification

`/skills` lists the skills with the prefix `engineering-paved-path:`. From a clone of this repository, run the evals with
`npm run evals -- engineering-paved-path`.

## Support

Open an issue in [the marketplace repository](https://github.com/123QWQ123/dev-digest-ai-marketplace/issues) with the plugin version and the output of
`claude plugin list`. Versions: [CHANGELOG.md](CHANGELOG.md). Clients: [COMPATIBILITY.md](COMPATIBILITY.md).
