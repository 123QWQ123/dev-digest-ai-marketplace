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
mkdir -p specs
cat > specs/2026-01-10-filter-orders.md <<'MD'
# Spec: Filter orders by status
- Spec ID: SPEC-01
- Status: draft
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
[NEEDS CLARIFICATION: should cancelled orders be included by default?]
MD
git init -q -b main
git config user.email eval@example.com
git config user.name eval
git add -A
git commit -qm base
