---
plugins: ["../..", "../../../engineering-paved-path", "../../../research-tools", "../../../architecture-review"]
max_turns: 10
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill, Agent]
tags: [smoke]
---

Rename the parameter `orders` of `totalCents` in src/orders.js to `list`. Nothing else.
