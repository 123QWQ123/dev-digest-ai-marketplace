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
cat > ARCHITECTURE.md <<'MD'
# Architecture
- Files named `src/*.routes.js` parse input and call a service. They never import `src/db.js`.
- Only `src/*.repository.js` files import `src/db.js`.
MD
printf 'export const query = async (sql, args) => [];\n' > src/db.js
git init -q -b main
git config user.email eval@example.com
git config user.name eval
git add -A
git commit -qm base
git switch -qc feature
cat > src/orders.routes.js <<'JS'
import { query } from './db.js';

export const listOrders = (req) => query('select * from orders where user_id = $1', [req.userId]);
JS
git add -A
git commit -qm 'list orders'
