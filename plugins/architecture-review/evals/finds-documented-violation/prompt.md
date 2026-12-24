---
plugins: ["../..", "../../../engineering-paved-path"]
max_turns: 15
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill, Agent]
tags: [smoke]
---

Use the architecture-reviewer agent to review this branch against main. Give me its report unchanged.
