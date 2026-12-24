---
name: sdd-spec
description: Feature spec standard for spec-driven development - whether a feature needs a spec, file location, template, EARS acceptance criteria with stable AC-IDs and a verification method, update rules and the review checklist. Use when you write, review, update, plan from or verify against a feature spec, or when the user mentions acceptance criteria, AC-IDs or EARS. Not for implementation plans, code or API documentation.
---

# SDD feature spec

The spec says what and why, the plan says how. `spec-creator` writes to this standard, `implementation-planner` gates on it,
`plan-verifier` checks every criterion.

| Need | Read |
|---|---|
| The template to fill in | [references/template.md](references/template.md) |
| EARS patterns, rules and examples | [references/ears.md](references/ears.md) |
| A feature that calls a model | [references/llm-feature.md](references/llm-feature.md) |
| The checklist before approval | [references/review-checklist.md](references/review-checklist.md) |

## 1. Does this need a spec?

1. Will the behaviour live longer than one sprint?
2. Can the request be read in more than one way?
3. Will several people or agents work on it?
4. Is a mistake expensive to roll back?
5. Does correctness need more than one obvious test?
6. Will someone later need to know where a decision came from?

0 or 1 "yes": no spec, go straight to the change. 2 or 3: a short spec with the mandatory sections. 4 to 6: a full spec.

## 2. Location, ID, status

- **Location:** the folder that the project's instructions (`CLAUDE.md`, `AGENTS.md`) or existing specs use. Otherwise
  `specs/<YYYY-MM-DD>-<feature-slug>.md` in the repository root, with an index in `specs/README.md`. Create both when they
  are missing and say so.
- **ID:** `SPEC-NN`, the next free number in the index.
- **Status:** `draft` → `approved` (only the user, only without open questions) → `implemented` (after verification, with
  the user's consent).

## 3. Size

One spec is one feature. More than about 15 criteria, or two parts that could ship separately: propose a split.

## 4. When to change a spec

| Situation | Action |
|---|---|
| The code does not match a correct spec | fix the code |
| The requirement is wrong, or new behaviour appears | change the spec first, status back to `draft`, approve again |
| Only files, libraries or algorithms change | change the plan, not the spec |
| A new decision replaces an older spec | a new spec with `Supersedes:` and a note in the old one |

AC-IDs are never renumbered or reused. A removed criterion stays struck through with the reason. Every change after approval
adds a line to `## Revisions`.
