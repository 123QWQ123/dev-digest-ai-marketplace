---
name: ux-states-a11y
description: "UX states and accessibility checklist: every state a screen, card or control must define (loading, empty, error, partial, stale, in progress, long content, many items), feedback and wording rules, keyboard and focus, screen readers, WCAG 2.2 AA basics. Use when you analyse a design, write or review UI acceptance criteria, review a screen, or the user asks what the UI shows when something fails. Not for code placement (frontend-architecture) or React patterns (react-best-practices)."
---

# UX states and accessibility

A design usually shows the happy path once. Walk each screen, card or control through the tables below. Each row is
covered (by a requirement, a design frame or an existing component), a non-goal, or a question for the user.

Look for the project's design system and message files first and reuse its components and wording. A new visual
pattern is a proposal, not a decision.

## 1. State matrix

| State | Question to answer | Default to propose |
|---|---|---|
| Loading (first) | What is shown before data arrives? | skeleton in the shape of the content |
| Empty | Why is there no data, and what can the user do? | title, one-line reason, one action |
| Error | What failed, can the user retry? | inline message with a retry; loaded data stays visible |
| Partial | Some inputs are missing | show what exists, a visible marker and the reason |
| Stale | Data is older than its source | show the age and a refresh action |
| Action in progress | The user started something slow | disabled control, progress text, no double submit |
| Success | How does the user know it worked? | the result itself; a toast only if nothing visible changes |
| Long content | Very long title, path or body | truncation rule and a way to read the full text |
| Many items | 0, 1, many, over the limit | a limit with "show more" or pages, stated sort order |
| Concurrency | Repeated clicks, two tabs, reload during the action | idempotent action, state recovered after reload |
| Form backed by a query | What if its data has not loaded, or failed to load? | save is disabled until the data has loaded |
| Not found, no permission | Wrong id, removed item | the project's existing not-found pattern |

## 2. Feedback and wording

- Visible text goes through the project's translation files if it has them.
- Error text says what happened and what to do next. No stack traces, no raw provider errors.
- The same action has the same word everywhere. Numbers carry units.

## 3. Keyboard and focus

- Every action works with the keyboard. Esc closes a dialog and returns focus to the control that opened it.
- Focus is always visible and moves only on purpose: into a dialog, to the first error after a failed submit.

## 4. Screen readers

- Status changes use `aria-live="polite"`, errors use `role="alert"`.
- Icon-only buttons have an accessible name, decorative icons are hidden.
- Charts and diagrams have a text alternative. Status is never shown by colour alone.

## 5. WCAG 2.2 AA quick list

Text contrast at least 4.5:1, large text and UI parts 3:1 · targets at least 24×24 px · a label on every input · no
information only on hover · reduced motion respected · one `h1` and a page title · usable at 320 px width.
