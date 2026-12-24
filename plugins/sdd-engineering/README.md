# sdd-engineering

Spec-driven development workflow: spec, plan, implementation, review gate, verification and retrospective.

## Use case

A feature is too big or too ambiguous to code from one prompt. The workflow turns it into an approved spec, a plan that
traces every task to an acceptance criterion, and a change that is reviewed and verified against the spec.

## Components

```mermaid
flowchart LR
  R[request] --> S[spec-creator] --> A1{you approve} --> P[implementation-planner] --> A2{you approve}
  A2 --> I[implementer] --> V[architecture-reviewer and code review] --> F{open findings}
  F -->|yes| I
  F -->|no| C[plan-verifier] --> D[run summary]
```

| Component | Type | Role |
|---|---|---|
| `spec-creator` | Agent | Request to spec. Writes only spec files |
| `implementation-planner` | Agent | Approved spec to plan. Writes only the plan |
| `implementer` | Agent | Executes the plan, tests first. The only agent that edits code |
| `plan-verifier` | Agent | Checks every criterion, read-only |
| `run-plan` | Skill, manual | Runs implementation, reviews, fix rounds and verification |
| `workflow-retro` | Skill, manual | Cost and lessons of a finished run |
| `sdd-spec` | Skill | The spec standard |
| `engineering-insights` | Skill | Records lessons in `INSIGHTS.md` |

From the dependencies: `research-tools:researcher` for facts, `architecture-review:architecture-reviewer` for the review
gate, and the skills of `engineering-paved-path`.

## Requirements

- Claude Code 2.1.110 or later and git.
- A test command in the project. Without one the workflow still runs, but criteria that need a test end as "cannot verify".
- Python 3 for `workflow-retro --deep`. It reads the session logs of Claude Code on your machine and sends nothing.
- Read access to the plugin's own reference files. Claude Code asks for it, or denies it when no one can answer. To allow it for
  the project, add this to `.claude/settings.json`; the rule works after the folder is trusted in an interactive session:

  ```json
  { "permissions": { "allow": ["Read(~/.claude/plugins/cache/dev-digest-ai-marketplace/**)"] } }
  ```

- `implementer` edits files and runs the project's check commands. No component pushes or opens a pull request.

## Installation

```bash
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

Claude Code installs the dependencies with it: `engineering-paved-path`, `research-tools`, `architecture-review`.

## Quick start

1. `Use sdd-engineering:spec-creator to write a spec for <feature>`. Answer its questions, then set the status of the spec to
   `approved`.
2. `Use sdd-engineering:implementation-planner on specs/<file>.md`. Choose the execution mode and set the plan to `APPROVED`.
3. `/sdd-engineering:run-plan docs/plans/<file>.md`
4. Optional: `/sdd-engineering:workflow-retro --plan docs/plans/<file>.md`

| File | Default location |
|---|---|
| Specs and their index | `specs/<YYYY-MM-DD>-<slug>.md`, `specs/README.md` |
| Plans | `docs/plans/<same name>.md` |
| State of a run | `docs/plans/<same name>.run.md` |
| Retrospectives | `docs/retros/ledger.md` |

Name other folders in the project's `CLAUDE.md` and the agents follow them. Agents use the model of your session.

## Verification

`claude plugin list` shows this plugin and its three dependencies as enabled. From a clone of this repository, run the evals
with `npm run evals -- sdd-engineering`.

## Support

Open an issue in [the marketplace repository](https://github.com/123QWQ123/dev-digest-ai-marketplace/issues) with the plugin version and the output of
`claude plugin list`. Versions: [CHANGELOG.md](CHANGELOG.md). Clients: [COMPATIBILITY.md](COMPATIBILITY.md).
