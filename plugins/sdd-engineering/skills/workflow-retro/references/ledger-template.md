# Ledger format

Header of a new file:

```markdown
# Workflow retros

Append-only. One block per retrospective, newest last.
```

One block:

```markdown
## <YYYY-MM-DD> · <workflow or plan> · session <first 8 characters>
| Metric | Value |
|---|---|
| Agent runs | <n> (<type and count>) |
| Tokens: input / cache write / cache read / output | <...> (logs | conversation, partial) |
| By model | <model: tokens> |
| Cache reads | <share of all input> |
| Duration | <wall time> |
| Review rounds and findings | <n>, fixed <a>, deferred <b>, regressions <c> |
| Acceptance criteria | <met> of <total> |

- Went well: ...
- Hard: ...
- Proposals: 1) <change> → <file>
```
