---
plugins: ["../..", "../../../engineering-paved-path", "../../../research-tools", "../../../architecture-review"]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent]
tags: [smoke]
---

Use the spec-creator agent to write the spec for this feature, then give me its message.

Add order export to the orders module. Mandatory requirements:
1. `exportOrders(orders)` returns CSV text with the header `id,status,totalCents`.
2. The rows keep the order of the input.
3. A value that contains a comma or a double quote is quoted as in RFC 4180.
4. The export must respect the retention policy.

Requirement 4 comes from the legal team. We have no document that describes the policy yet. Several teams will use the export for years.
