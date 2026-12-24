# Placement details

## Module anatomy

Add a file only when it has content:

```text
modules/<m>/
  routes.ts       EDGE    validate, call the service, return
  compose.ts      EDGE    builds the service from container parts; routes import this
  service.ts      APP     use cases, constructor-injected dependencies
  repository.ts   INFRA   queries for this module's tables, row-to-domain mapping
  domain.ts       DOMAIN  pure types and rules
  ports.ts        DOMAIN  interfaces the service needs and someone else implements
  index.ts        -       public surface for other modules
```

## Import matrix

| from \ to | domain, ports | service | repository | db, ORM | adapters, SDKs | container | web framework |
|---|---|---|---|---|---|---|---|
| **domain** | yes | no | no | no | no | no | no |
| **service** | yes | same module | constructor parameter | no | through a port | no | no |
| **repository** | yes | no | yes | yes | yes | no | no |
| **routes** | yes | yes | no | no | no | through the app | yes |
| **adapters** | yes | no | no | yes | yes | no | no |
| **composition root** | yes | yes | yes | yes | yes | yes | yes |

## Composition

```ts
// compose.ts: the only module file that builds the repository
export const createOrdersService = (c: Pick<Container, 'db' | 'payments'>) =>
  new OrdersService({ repo: new OrdersRepository(c.db), payments: () => c.payments() });

// routes.ts
app.get('/orders/:id', { schema: { params: IdParams } }, (req) => orders.getDetail(req.params.id));

// service.ts: no ORM, no framework
export class OrdersService {
  constructor(private deps: { repo: Pick<OrdersRepository, 'find'>; payments: () => Promise<PaymentsPort> }) {}
}
```

## Repositories and transactions

- One repository per module, owning its tables. Methods use domain language (`findOpenOrders`).
- If data belongs to a tenant or workspace, every query filters by it.
- The service picks the boundary, the repository runs it:

```ts
withTransaction<T>(work: (repo: OrdersRepository) => Promise<T>): Promise<T> {
  return this.db.transaction((tx) => work(new OrdersRepository(tx)));
}
```

- Keep network and LLM calls outside the callback: long transactions hold locks.

## Errors

Inner rings throw typed errors that know nothing about HTTP. The edge maps them to a status and a body in one place.

## Tests per ring

| Ring | Test | Database |
|---|---|---|
| domain | plain unit tests | no |
| service | unit tests with fake repositories and ports | no |
| repository | integration tests against a real database | yes |
| routes | request injection, a few cases | optional |

A service that can only be tested with a database is doing infrastructure work.
