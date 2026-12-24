# Enforcement

If the project already has a layer check, use it and its rule names. Do not add a tool unless the task asks for it.

## Starter config for dependency-cruiser

Adapt the paths to the project before use.

```js
const INFRA = '^src/(db|adapters)/|^src/(app|server|container)\\.ts$|^src/modules/[^/]+/repository(\\.ts$|/)';
module.exports = {
  forbidden: [
    { name: 'onion-orm-only-in-infra', severity: 'error',
      from: { path: '^src/', pathNot: INFRA }, to: { path: 'node_modules/drizzle-orm/|^src/db/' } },
    { name: 'onion-routes-only-call-services', severity: 'error',
      from: { path: '^src/modules/[^/]+/routes\\.ts$' },
      to: { path: '^src/modules/[^/]+/repository(\\.ts$|/)|^src/(db|adapters)/' } },
    { name: 'onion-domain-is-pure', severity: 'error',
      from: { path: '^src/modules/[^/]+/(domain|ports)(\\.ts$|/)' },
      to: { path: 'node_modules/(fastify|drizzle-orm)/|^src/(db|adapters)/|^(node:)?(fs|child_process|net|https?)$' } },
    { name: 'onion-adapters-not-to-modules', severity: 'error',
      from: { path: '^src/adapters/' },
      to: { path: '^src/modules/', pathNot: '^src/modules/[^/]+/(ports|types|domain)(\\.ts$|/)' } },
    { name: 'onion-no-cross-module-internals', severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/[^/]+/', pathNot: '^src/modules/$1/|^src/modules/[^/]+/(index|types|ports)\\.ts$' } },
    { name: 'no-circular', severity: 'error',
      from: {}, to: { circular: true, viaOnly: { dependencyTypesNot: ['type-only'] } } },
  ],
  options: { doNotFollow: { path: 'node_modules' }, tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.json' } },
};
```

## Baseline

`--ignore-known` lets a project adopt the rules with existing violations recorded in a file. The file only shrinks:
fix a violation, then regenerate it. A diff that adds entries is a review finding.

## What the tool cannot see

- `container.db.select()` in a route: property access, not an import.
- A service that takes the whole container.
- Row types returned over HTTP.
- Business decisions inside repositories or routes.
- Pure files whose names the rules do not match.
