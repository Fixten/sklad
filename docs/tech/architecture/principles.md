# Architectural Principles and Decisions

## Extensibility Principles

The system should remain intentionally small while allowing incremental extension.

### Feature-based organization

Features should own their application behavior instead of creating large global layers.

### Explicit module boundaries

Modules communicate through services/contracts rather than reaching into each other's persistence implementation.

### Database as source of truth

Derived information should generally be calculated from normalized persisted data rather than duplicated unnecessarily.

### Business logic in backend

Business rules must not depend on frontend behavior.

### Transactions for business operations

Multi-record changes should be atomic.

- **A service decides; a repository executes SQL.** Services contain business decisions and orchestration, not SQL or table writes.
- **Single-feature operation:** the owning repository opens the transaction and performs the complete operation in one method.
- **Cross-feature operation:** the business-owning feature service opens the transaction boundary through a shared db transaction runner, then calls the other features' services. Each repository writes only its own tables and accepts the transaction context when participating.
- **A transaction body must be `sync`.**

### Writes that span file and database

File writes and row updates cannot share one transaction. Order them so the database never points at a missing file: write the new file, update the row, then remove the previous file. An interrupted operation may leave an unreferenced file; that is preferable to a broken reference.

### Avoid premature abstraction

Shared infrastructure, generic frameworks, event buses, repositories, and other abstractions should only be introduced when a concrete requirement justifies them.

### Extension without premature complexity

Future capabilities such as authentication, additional users, reporting, or integrations should be possible without making them part of the current architecture.

---

## Architectural Decisions

| Decision               | Choice                                                                                                                                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture           | Modular monolithic web application                                                                                                                                                                                                                                     |
| Repository             | pnpm monorepo                                                                                                                                                                                                                                                          |
| Language               | TypeScript                                                                                                                                                                                                                                                             |
| Backend                | Node.js + Express                                                                                                                                                                                                                                                      |
| Frontend               | React + Vite                                                                                                                                                                                                                                                           |
| API                    | REST                                                                                                                                                                                                                                                                   |
| Database               | SQLite                                                                                                                                                                                                                                                                 |
| Database access        | Drizzle                                                                                                                                                                                                                                                                |
| Backend organization   | Feature-based                                                                                                                                                                                                                                                          |
| Backend module pattern | Schema / Repository / Service / Router                                                                                                                                                                                                                                 |
| Frontend organization  | Feature-based                                                                                                                                                                                                                                                          |
| UI                     | shadcn/ui                                                                                                                                                                                                                                                              |
| Deployment             | Docker Compose                                                                                                                                                                                                                                                         |
| Runtime environment    | Private LAN / home server                                                                                                                                                                                                                                              |
| Authentication         | Not currently required                                                                                                                                                                                                                                                 |
| Configuration          | Environment variables + feature flags                                                                                                                                                                                                                                  |
| Timezone               | User-local presentation of technical timestamps                                                                                                                                                                                                                        |
| Currency               | RUB                                                                                                                                                                                                                                                                    |
| Monetary storage       | Integer kopecks                                                                                                                                                                                                                                                        |
| Material stock         | Derived from Supplies                                                                                                                                                                                                                                                  |
| Material Variant stock | Derived on read from active Supplies                                                                                                                                                                                                                                   |
| Photo storage          | Files on a dedicated Docker volume; the DB stores only the reference                                                                                                                                                                                                   |
| Photo API              | Raw binary sub-resource endpoints under the Material Variant router                                                                                                                                                                                                    |
| Photo feature flag     | No separate flag; gated with `materialVariant`                                                                                                                                                                                                                         |
| Product stock          | Derived from Product Items                                                                                                                                                                                                                                             |
| Deletion policy        | Default hard delete; soft delete only when entity has historical references (e.g. Supplies)                                                                                                                                                                            |
| Table ownership        | Every table written only by its owning feature's repository ([Backend Architecture](backend.md))                                                                                                                                                                       |
| Transactions           | Single-feature: repository-owned. Cross-feature: service opens tx boundary, repos write own tables with tx context ([Data Integrity](data-integrity.md), [Extensibility Principles](#extensibility-principles), [Architectural Guidelines](#architectural-guidelines)) |
| Service dependencies   | One direction only: `materialType → material → materialVariant → supply` ([Backend Architecture](backend.md))                                                                                                                                                          |
| Material consumption   | Explicit historical records                                                                                                                                                                                                                                            |
| Status history         | Explicit historical records                                                                                                                                                                                                                                            |
| API contracts          | Shared package planned                                                                                                                                                                                                                                                 |

---

## Architectural Guidelines

### Historical records

If a relationship represents something that happened, and later changes to the referenced entity must not erase that fact, represent the relationship as its own persisted record.

This applies clearly to material consumption and status history and should be considered for other historical relationships discovered during detailed design.

### Cross-entity business operations

Operations involving multiple entities should be decided by a service and committed atomically in a single database transaction where consistency requires it.

- **Single-feature operation:** the service calls one owning repository method that opens the transaction and owns the whole unit of work.
- **Cross-feature operation:** the business-owning feature service opens the transaction boundary, makes the business decision, and composes other feature services inside its own method; there is no separate orchestrator service. Participating repositories receive the transaction context and write only their own tables. The service does not execute SQL and does not interleave non-atomic writes outside the transaction.

The architecture should remain pragmatic: the existing feature-based `schema / repository / service / router` pattern is preferred over introducing a more elaborate domain architecture without a concrete need.
