# Run file and review rounds

## Template

```markdown
# Run: <plan title>
Plan: <path> · Spec: <path>

## Run state
- Base: <sha>
- Commits: per group and fix round | none
- Phase: implement | review | fix | verify | done
- Round: <N> of <max>
- Groups: G1 done · G2 running

## Implementation log

## Review round 1
| ID | Source | Severity | Location | New | Finding | Decision | Status |
|---|---|---|---|---|---|---|---|

## Follow-ups

## Run summary
```

The main session owns every section except the log, which the implementers append to. IDs are `R<round>-<n>` and are never
reused.

## Triage

| Finding | Decision |
|---|---|
| new, critical or major | fix |
| new, minor | ask the user once for all: fix, defer or pick; ask about security-related ones separately |
| pre-existing | defer to follow-ups |
| low confidence or "Unverified" | show the user, fix only after a yes |
| changes what the feature does | stop: update the spec and the plan first, then `--resume` |
| the same problem from two sources | one row with both sources |
| declined by the implementer | show the reason; the user accepts it or insists |

Severity of a correctness bug: it breaks an acceptance criterion, critical; otherwise major or minor by impact.

## Run summary

```markdown
## Run summary
| Item | Value |
|---|---|
| Agent runs | implementer 2, architecture-reviewer 1, plan-verifier 1 |
| Review rounds | 1 of 2 |
| Findings | 3: fixed 2, deferred 1 |
| Acceptance criteria | 6 of 6 met |
| Checks | <command>: pass |
| Commits | <list or none> |
```
