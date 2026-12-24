# Spec review checklist

Answer every line yes or no, with the place.

## A. Gate before planning

1. Every criterion describes one checkable thing.
2. Its condition and reaction are exact.
3. No criterion contradicts another one, a non-goal, an approved spec or a verified fact.
4. Criteria describe behaviour, not implementation.
5. At least one non-goal is stated.
6. No `[NEEDS CLARIFICATION]` is left (needed for `approved`).

## B. Completeness

7. All six categories were walked: data and loading, display and sorting, interactions, state and persistence, feedback, edge
   cases.
8. Every asynchronous action has an in-progress and a failure criterion.
9. Every list has empty, many with a limit, and an order.
10. Every model call has a budget and a failure criterion ([llm-feature.md](llm-feature.md)).
11. Every source of untrusted text is listed.
12. Every criterion has a verification method.

13. Every mandatory requirement of the request, the designs and the answers has a row in `## Requirement coverage`, and every row
    names at least one criterion (needed for `approved`).

## C. Traceability

14. AC-IDs are unique and were not renumbered.
15. `Supersedes:` is filled in when an older decision changes.
16. Every verified fact has evidence that was seen, not remembered.
