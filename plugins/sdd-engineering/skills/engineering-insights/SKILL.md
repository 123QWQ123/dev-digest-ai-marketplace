---
name: engineering-insights
description: Records a non-obvious lesson about a codebase in the INSIGHTS.md of the module it belongs to, so the next session does not relearn it. Use when a session hit a gotcha, a dead end, a tool quirk or a recurring error with its fix, or when the user asks to record what was learned. Append-only, no duplicates. Not for routine changes, progress notes or facts that the code or docs already state.
---

# Engineering insights

## Where to write

1. The place the project's instructions name for lessons learned.
2. Otherwise the nearest existing `INSIGHTS.md` above the code where the root cause lives.
3. Neither exists: propose `INSIGHTS.md` in the package root, or in the repository root for a single package, and create it
   only after the user agrees. If you cannot ask, put the entries into your answer instead of a file.

## Steps

1. **Gate.** Was something learned that would send a future session the wrong way and that is not visible in the code, README
   or project instructions? If not, write nothing and say so.
2. **Read the target file** and drop every candidate it already covers, even in other words.
3. **Append** at most five entries to the fitting section: What works · What does not work · Codebase patterns · Tools and
   libraries · Recurring errors · Open questions. Create a missing section at the end of the file.
4. **Check** with `git diff` that only lines were added, then tell the user what was written and where.

Entry format:

```
- YYYY-MM-DD · <specific lesson>: <why, or the fix> (`path:line`)
```

Good: "`jobs.enqueue()` without a rejection handler stops the API when a job fails; the handler lives in `JobRunner.enqueue`".
Noise: "Be careful with async".

## Rules

- Re-read the file right before writing and insert with an edit. Never rewrite it as a whole.
- Never change or delete existing entries. If one is wrong now, append `Supersedes <date>: ...` and tell the user.
- No names, emails, secrets, customer data or home paths.
- A rule that every session needs belongs in the project's `CLAUDE.md`: propose it there instead.
