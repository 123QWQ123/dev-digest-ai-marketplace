# EARS acceptance criteria

| Pattern | Form | Use for |
|---|---|---|
| Ubiquitous | The `<part>` shall `<response>`. | properties that always hold |
| Event-driven | WHEN `<trigger>`, the `<part>` shall `<response>`. | a user action, an API call, a job event |
| State-driven | WHILE `<state>`, the `<part>` shall `<response>`. | loading, running, offline |
| Unwanted behaviour | IF `<condition>`, THEN the `<part>` shall `<response>`. | errors, bad input, limits |
| Optional feature | WHERE `<feature is enabled>`, the `<part>` shall `<response>`. | settings, flags |

`<part>` is something observable: "the orders list", "`GET /orders/:id`", "the export job". Never "the system" when a narrower
part exists.

## Every criterion is

- **atomic:** one checkable thing and one `shall`; two reactions are two criteria;
- **testable:** exact condition and exact reaction (status code, text, field, count, limit with a unit). Not allowed: fast,
  correctly, properly, user-friendly, appropriate, robust, as needed, if possible;
- **consistent** with other criteria, non-goals, approved specs and verified facts;
- **behaviour, not implementation:** no files, functions or libraries unless they are the external contract;
- **traceable:** a stable `AC-n` and a verification method.

## Coverage

- An event usually needs a failure sibling: what if the action fails?
- An asynchronous action needs a criterion for "while in progress".
- A list needs empty, one, many with a limit, and the sort order.

## Bad and good

| Bad | Why | Good |
|---|---|---|
| The list must load fast. | no unit | WHEN the orders page opens, the list shall render within 1 s (p95, 1 000 orders). (verify: analysis) |
| Show the total and allow export. | two reactions | Two criteria: one for the total, one for the export. |
| Handle errors gracefully. | no condition, no reaction | IF `POST /orders` returns 5xx, THEN the form shall keep the entered values and show "Could not save the order" with a Retry button. |
| Use a cache for five minutes. | implementation | WHILE a report for the current month exists, the dashboard shall not start a new calculation. |
| The model shall not invent paths. | not observable | The summary shall drop every path that is not in the list of changed files. |
