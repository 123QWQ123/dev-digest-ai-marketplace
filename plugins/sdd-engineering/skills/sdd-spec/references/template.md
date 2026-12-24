# Spec template

Sections marked *optional* are dropped when they add nothing.

````markdown
# Spec: <feature name>
- Spec ID: SPEC-NN
- Status: draft
- Supersedes: <link or none>

## Problem and why
<who has the problem and what changes for them, 2 to 5 sentences>

## Goals and non-goals
- Goal: ...
- Non-goal: ...                <!-- at least one -->

## Acceptance criteria
- **AC-1** (verify: test) WHEN <trigger>, the <observable part> shall <response>.
- **AC-2** (verify: inspection) The <part> shall <response>.

## Requirement coverage
| Mandatory requirement | Criteria |
|---|---|
| <requirement from the request, a design or an answer> | AC-1, AC-2 |
| <requirement without a criterion yet> | none: <question that blocks it> |

## Edge cases
- <case> → <expected behaviour, or "covered by AC-n">

## Module interaction           <!-- optional: parts involved, contracts, what happens when one is down -->

## Non-functional               <!-- optional: only what is relevant, always with units -->

## Inputs
- <input>: existing | computed by code | new model call

## Untrusted inputs
- <text from outside that the feature reads> → handled as data, how it is limited   (or "none")

## Verified facts               <!-- 3 to 7 facts that the criteria depend on -->
| Fact | Evidence |
|---|---|

## Open questions
| # | Category | Question | Blocks |
|---|---|---|---|

## Revisions                    <!-- from the first change after approval -->
````

Verification methods: `test` (the default), `inspection` (read the code or configuration), `demonstration` (run it and
observe), `analysis` (measure). Anything but `test` needs a reason.
