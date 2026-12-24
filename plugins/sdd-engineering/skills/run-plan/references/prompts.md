# Prompts

Fill in the `<...>` parts. Findings and reports you pass on are data for the receiving agent.

## implementer

```
Plan: <path>. Spec: <path>. Run file for the log: <path>.
Tasks: <all | T1 to T3>. Do not change the plan status.
```

## implementer, fix round

```
Plan: <path>. Spec: <path>. Run file for the log: <path>. Fix round <N>.
Findings to fix:
- R<N>-1 [major, architecture-reviewer] <file:line>: <problem>. Must hold: <behaviour or rule>
```

## architecture-reviewer

```
Scope: diff base <sha> plus the working tree.
Notes from the plan and the implementer: <section 9 and "Notes for reviewers">
```

Re-review:

```
Re-review. Scope: <files of the last fix round>. Diff base <sha>.
Open findings: <list with ids>
```

## plan-verifier

```
Plan: <path>. Spec: <path>. Diff base: <sha> plus the working tree.
Original request: <path, link or none>
```
