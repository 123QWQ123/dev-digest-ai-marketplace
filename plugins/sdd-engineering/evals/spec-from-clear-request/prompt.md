---
plugins: ["../..", "../../../engineering-paved-path", "../../../research-tools", "../../../architecture-review"]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent]
tags: [smoke]
---

Use the spec-creator agent to write the spec for this feature, then give me its message.

Add `filterByStatus(orders, status)` to the orders module. It returns the orders with that status in their original order. An unknown status must throw a RangeError that names the status, because today typing errors are silently hidden. Other teams will rely on this contract for a long time and two agents will work on it. Sorting, paging and any user interface are out of scope.
