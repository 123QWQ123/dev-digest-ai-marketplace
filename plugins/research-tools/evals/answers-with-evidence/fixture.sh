#!/usr/bin/env bash
set -euo pipefail
mkdir -p src
printf 'export const RETRY_LIMIT = 4;\n' > src/config.js
cat > src/http.js <<'JS'
import { RETRY_LIMIT } from './config.js';

export async function get(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url);
    if (res.ok || attempt >= RETRY_LIMIT) return res;
  }
}
JS
