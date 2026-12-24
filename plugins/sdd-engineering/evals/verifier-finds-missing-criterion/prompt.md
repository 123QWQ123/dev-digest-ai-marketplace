---
plugins: ["../..", "../../../engineering-paved-path", "../../../research-tools", "../../../architecture-review"]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent]
tags: [smoke]
---

Use the plan-verifier agent on docs/plans/2026-01-10-filter-orders.md with diff base main. Give me its report unchanged.
