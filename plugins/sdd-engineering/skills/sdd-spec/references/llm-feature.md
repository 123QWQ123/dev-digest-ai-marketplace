# Features that call a model

Deterministic facts first, then as few model calls as possible. The prompt text and the model id belong to the plan.

| Point | What the spec states |
|---|---|
| Facts or model | which inputs code computes, and what only the model adds |
| Number of calls | the exact count per trigger |
| Budget | the input limit in tokens and what is dropped first above it |
| Output | the fields the user sees, validated against a schema |
| Invalid output | what happens when validation still fails after retries |
| Provider failure | timeout, 4xx, 5xx, missing key: what the user sees, whether the facts are still shown |
| Grounding | every path, id or number from the model must exist in the inputs |
| Missing input | an honest partial result with a visible marker |
| Reuse | which key makes a result reusable and what invalidates it |
| Untrusted text | passed as delimited data that cannot change the instructions |
| Cost | whether tokens and cost are recorded and shown |

No criterion says that the model "understands" or "decides": describe the observable output. Every new model call has a
budget criterion and a failure criterion. The deterministic part has its own criteria, so it can be tested without a model.
