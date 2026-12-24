---
name: onion-architecture
description: "Onion (clean, hexagonal) architecture for a Node/TypeScript backend: which ring a piece of code belongs to, what it may import, and where routes, services, domain rules, ports, repositories, adapters, transactions and DI wiring go. Use when you add or move backend code, when a layer check such as dependency-cruiser fails, when you review a backend change for structure, or when the user asks where backend code should go. Not for frontend placement (frontend-architecture), Fastify API details (fastify-best-practices), query syntax (drizzle-orm-patterns) or schema design (postgresql-table-design)."
---

# Onion architecture (backend)

Answers two questions: **which ring does this code live in, and what may it depend on?**

**The project comes first.** Before applying the tables below, read the project's own architecture notes
(`CLAUDE.md`, `AGENTS.md`, `docs/`, ADRs, a dependency-cruiser or ESLint boundary config) and look at two
existing modules. File names here (`routes.ts`, `service.ts`, `repository.ts`) are examples: map them to what the
project already uses. A documented project rule wins over this skill. If the project follows another style on
purpose, say so instead of forcing rings onto it.

Load on demand:
- [references/placement.md](references/placement.md): module anatomy, import matrix, cross-module access,
  repositories, transactions, tests per ring.
- [references/enforcement.md](references/enforcement.md): a dependency-cruiser config to start from, the baseline
  workflow, what the tool cannot see.

## 1. The rule: dependencies point inward

| Ring (outer to inner) | Contains | Typical files | May import |
|---|---|---|---|
| **Edge** | HTTP routes, request validation, framework plugins, DI composition, boot | `routes.ts`, `compose.ts`, `app.ts`, `container.ts` | everything inward; routes call services only |
| **Infrastructure** | queries, row mapping, SDK and I/O adapters, job runner | `repository.ts`, `db/**`, `adapters/**` | domain, ports, ORM, SDKs |
| **Application** | orchestration of one user intent, transaction boundary | `service.ts` | domain, ports |
| **Domain** | types, pure rules, invariants, port interfaces | `domain.ts`, `ports.ts` | other domain files, a schema library |

- Inner rings define interfaces, outer rings implement them.
- The database, the web framework, an LLM and the filesystem are all external.
- A service with its domain must be testable with in-memory fakes: no database, no network.
- Wiring happens in one place near the entry point, the composition root.

## 2. Hard rules

1. ORM and schema imports only in repositories, the database folder, adapters and the composition root.
2. Routes parse, validate, call one service method and return. No SQL, no SDK call, no business `if`.
3. Domain files import no framework, ORM, SDK or I/O module.
4. Adapters do not import feature modules. Move the shared type inward.
5. A module uses another module only through its public surface or a dependency handed in by the container.
6. Services receive narrow, explicit dependencies in the constructor, not the whole container.
7. ORM row types do not become an API contract. Map them in the repository or a mapper next to it.
8. The service decides what is atomic; the repository owns the transaction call. No external I/O inside it.
9. Business decisions live in domain functions or services, not in SQL glue or routes.
10. No runtime import cycles.

## 3. Where does X go?

| You are adding | Put it in |
|---|---|
| An HTTP endpoint | the module's routes file: validate, one service call, return |
| A business rule or derivation | a pure domain function with a unit test |
| Orchestration of one user intent | a service method |
| A query | the module's repository, returning mapped types |
| A call to an external API, LLM, git or the filesystem | an adapter behind a port, plus a fake for tests |
| An interface the core needs | the consumer's ports file |
| Wiring of an adapter, repository or service | the composition root |
| Background work | the job runner enqueues, the job body is a service method, rejections are handled |

## 4. Do not over-onion

- The value is the direction of dependencies, not the number of folders or interfaces.
- A repository class passed through the constructor is already a seam. Extract a port when a second
  implementation or an in-memory fake is really needed.
- A small CRUD module may stay routes + service + repository.
- Adopt incrementally: record existing violations once, and let that baseline only shrink.

## 5. Anti-patterns

| Smell | Fix |
|---|---|
| SQL in a route | repository method + service method |
| Service takes the whole container | constructor parameters with narrow types |
| Repository decides business outcomes | return data, decide in the domain or service |
| ORM rows in API responses | map to the contract |
| Adapter imports a feature's constant | move the constant inward or into the adapter |
| An interface for every class | add ports only where a seam is needed |
| Growing the violation baseline to get a green check | fix the new violation |

## Sources

Jeffrey Palermo, [The Onion Architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) ·
Alistair Cockburn, [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) ·
Mark Seemann, [Composition Root](https://blog.ploeh.dk/2011/07/28/CompositionRoot/) ·
[dependency-cruiser rules](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md)
