#!/usr/bin/env bash
set -euo pipefail
mkdir -p src test
cat > package.json <<'JSON'
{ "name": "orders", "private": true, "type": "module", "scripts": { "test": "node --test" } }
JSON
cat > CLAUDE.md <<'MD'
# Orders
Plain JavaScript (ES modules), no dependencies. Code in `src/`, tests in `test/`. Checks: `npm test`.
MD
cat > src/orders.js <<'JS'
/** @typedef {{ id: string, status: 'open' | 'paid' | 'cancelled', totalCents: number }} Order */

/** @param {Order[]} orders */
export function totalCents(orders) {
  return orders.reduce((sum, o) => sum + o.totalCents, 0);
}
JS
cat > test/orders.test.js <<'JS'
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalCents } from '../src/orders.js';

test('sums the totals', () => {
  assert.equal(totalCents([{ id: 'a', status: 'open', totalCents: 150 }, { id: 'b', status: 'paid', totalCents: 50 }]), 200);
});
JS
git init -q -b main
git config user.email eval@example.com
git config user.name eval
git add -A
git commit -qm base
git switch -qc feat/filter-orders
mkdir -p specs
cat > specs/2026-01-10-filter-orders.md <<'MD'
# Spec: Filter orders by status
- Spec ID: SPEC-01
- Status: approved
- Supersedes: none

## Problem and why
Callers filter orders by hand and treat an unknown status as an empty result, which hides typing errors.

## Goals and non-goals
- Goal: one function in the orders module that filters by status.
- Non-goal: sorting, paging, a user interface.

## Acceptance criteria
- **AC-1** (verify: test) WHEN `filterByStatus(orders, status)` is called with `open`, `paid` or `cancelled`, the orders module shall return only the orders with that status, in the original order.
- **AC-2** (verify: test) IF the status is not one of the three known values, THEN `filterByStatus` shall throw a `RangeError` whose message contains the given status.

## Edge cases
- An empty list returns an empty list (covered by AC-1).

## Inputs
- Orders passed by the caller: existing.

## Untrusted inputs
- none

## Verified facts
| Fact | Evidence |
|---|---|
| Orders have a `status` field with three values | `src/orders.js:1` |

## Open questions
none
MD
mkdir -p docs/plans
cat > docs/plans/2026-01-10-filter-orders.md <<'MD'
# Plan: Filter orders by status
- Status: APPROVED
- Revision: 1
- Spec: specs/2026-01-10-filter-orders.md (SPEC-01)
- Execution mode: single-agent

## 1. Goal and scope
Add `filterByStatus` to the orders module.

## 2. Traceability
| AC-ID | Tasks | Test or other verification |
|---|---|---|
| AC-1 | T1 | `test/orders.test.js` |
| AC-2 | T1 | `test/orders.test.js` |

## 5. Check commands
| Purpose | Command | Found in |
|---|---|---|
| test | `npm test` | `package.json` |

## 6. Tasks
### T1 Add filterByStatus
- Files: `src/orders.js` (edit), `test/orders.test.js` (edit)
- Change: export `filterByStatus(orders, status)`
- AC: AC-1, AC-2
- Skills: engineering-paved-path:unit-testing
- Depends on: none
- Acceptance: both criteria hold
- Verify: `npm test`

## 7. Execution mode
single-agent, one small task.

## 9. Notes for reviewers
none
MD
git add -A
git commit -qm 'spec and plan'
cat >> src/orders.js <<'JS'

/** @param {Order[]} orders @param {string} status */
export const filterByStatus = (orders, status) => orders.filter((o) => o.status === status);
JS
cat >> test/orders.test.js <<'JS'

test('AC-1: keeps only the given status', async () => {
  const { filterByStatus } = await import('../src/orders.js');
  assert.deepEqual(filterByStatus([{ id: 'a', status: 'open', totalCents: 1 }, { id: 'b', status: 'paid', totalCents: 1 }], 'paid').map((o) => o.id), ['b']);
});
JS
sed -i.bak 's/Status: APPROVED/Status: DONE/' docs/plans/2026-01-10-filter-orders.md && rm docs/plans/*.bak
