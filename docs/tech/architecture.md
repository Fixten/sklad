# Sklad — Technical Architecture

## 1. Purpose

This document defines the high-level technical architecture of Sklad and provides the foundation for detailed technical planning of individual application modules.

It defines:

- system components and their responsibilities
- application and module boundaries
- communication between frontend and backend
- high-level domain/data concepts
- persistence approach
- configuration and deployment
- data integrity and backup strategy
- architectural principles and decisions

Detailed database schemas, API endpoints, UI implementation, and individual module designs are defined separately.

---

## 2. System Overview

Sklad is a single-business web application designed to run on a private home server within a local network.

The system consists of:

- React frontend SPA
- Node.js backend REST API
- SQLite database
- Photo file storage on a persistent Docker volume

Production runs using Docker Compose, with frontend and backend running in separate containers.

```text
                    Local Network
                         │
                         ▼
              ┌─────────────────────┐
              │     Web Browser     │
              │ React + Vite + TS   │
              └──────────┬──────────┘
                         │ HTTP
                         ▼
              ┌─────────────────────┐
              │     Backend API     │
              │ Node.js             │
              │ Express + TS        │
              └──────────┬──────────┘
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
  ┌─────────────────────┐ ┌─────────────────────┐
  │       SQLite        │ │   Photo storage     │
  │       Drizzle       │ │ Docker volume       │
  └─────────────────────┘ └─────────────────────┘
```

The system is intentionally simple and does not currently require:

- authentication
- user accounts
- roles/permissions
- public internet access
- distributed services
- external application integrations

The architecture should nevertheless avoid decisions that would make these capabilities unnecessarily difficult to introduce later.

---

## 3. Technology Stack

| Area                  | Technology     |
| --------------------- | -------------- |
| Language              | TypeScript     |
| Runtime               | Node.js        |
| Package management    | pnpm           |
| Repository            | pnpm monorepo  |
| Backend               | Express        |
| Backend API           | REST           |
| Frontend              | React          |
| Frontend build        | Vite           |
| Frontend UI           | shadcn/ui      |
| Database              | SQLite         |
| Database access       | Drizzle        |
| Production            | Docker         |
| Service orchestration | Docker Compose |

Environment variables are sufficient for application and infrastructure configuration at the current stage.

Feature flags are the only other configuration source, and they cover feature enablement only — see §16.1.

No dedicated configuration service or configuration management system is required.

---

## 4. Repository Architecture

The project is maintained as a pnpm monorepo containing separate frontend and backend applications.

Conceptually:

```text
Monorepo
│
├── Backend
│   └── feature-based application
│
└── Frontend
    └── feature-based application
```

Both applications use a feature-based organization.

The exact directory structure is an implementation detail and is intentionally not specified by this architecture document.

The architecture should allow additional shared packages to be introduced when a concrete need appears.

One planned shared concern is **API contracts shared between frontend and backend**.

Shared contracts should describe communication between applications rather than expose backend implementation models directly.

---

## 5. Backend Architecture

The backend is a modular Express application.

Backend features are organized by business capability.

The existing module pattern is:

```text
Feature
├── schema
├── repository
├── service
└── router
```

This pattern should remain the default architecture.

A business feature is the public seam: one router for the HTTP boundary and one service for other features, both named after the feature. A feature may own several tables — a table is not a feature. Sub-features may have internal services, but they are injected into the main feature service; other features import only the main service, and no external orchestrator service is introduced.

### Feature internal structure

A feature has two external seams: one router for HTTP and one service for other features. Every table is owned by exactly one feature or direct sub-feature; sub-features are not nested. The owner provides the table's repository and service. A router exists only when that owner has an HTTP surface; most sub-features have none.

The flow is one-directional:

- a repository is used only by its own service and writes only its own tables;
- a service is used by its own router (if any) and by the parent feature service; services may call other services — features or sibling sub-features — but never another owner's repository;
- a sub-feature router is composed into the parent router and imports its own service directly, never the parent service;
- the parent service exposes sub-feature services to other features, which import only the parent service;
- a child never imports its parent.

For Product, `productRouter` composes `templateRouter` and `itemRouter`, each calling its own service. `ProductService` exposes all Product sub-feature services to other features; services may call sibling services directly.

### Router

Responsible for the HTTP/API boundary:

- routes
- HTTP request handling
- request/response mapping
- API-level validation
- HTTP error handling

Routers should remain thin and delegate business operations to services.

### Service

Responsible for application and business operations.

Examples:

- create Supply
- update Supply
- produce Product Item
- consume material
- change Product Item status
- record a sale
- calculate Product Item cost

Services coordinate their own feature's repositories and compose other feature services when an operation spans features; a service never imports another feature's repository. The business-owning feature service opens the transaction for a cross-feature operation and composes the other feature services inside its own method.

### Cross-feature service dependencies

A service needing another feature's data or operations depends on that feature's **service**, never on its repository or on a direct query of its table. A repository does reach across tables, but only for the projection its own feature's write needs (Supply reading `material_variants.unit` to scale a quantity), never to answer "does anything reference this row?" — that is a business decision and belongs to the feature being referenced.

Cross-feature service imports run in one direction only:

```text
materialType → material → materialVariant → supply
supplier                                ↗
```

Each arrow is importer → imported, and each edge is a parent asking about its children — the opposite direction to the foreign key that points back at the parent:

| Edge                           | Foreign key answered            |
| ------------------------------ | ------------------------------- |
| `materialType` → `material`    | `materials.material_type_id`    |
| `material` → `materialVariant` | `material_variants.material_id` |
| `materialVariant` → `supply`   | `supplies.material_variant_id`  |
| `supplier` → `supply`          | `supplies.supplier_id`          |

The reverse edge is the one that would close a cycle, so it is forbidden: `supply` never imports a service from a feature that already imports it. Supply Consumption belongs to Supply, so it does not add a separate feature edge. This is a convention, not a tooling rule — nothing in the linter rejects the reverse edge.

The Product feature composes Material Variant, Supply, Settings, and its own internal Template, Item, and Status services in the same direction; those other features never import Product.

### Repository

Responsible for persistence operations.

Repositories encapsulate database access through Drizzle and should prevent database queries from spreading throughout services and routers.

Every table has exactly one owning feature, and only that feature's repository writes it. Other features read it through the owner's service (the chain above) or through a projection method on their own repository (see `docs/tech/data modeling.md` §37).

### File storage

Photo files follow the same ownership rule as tables: the Material Variant feature owns them. Filesystem access stays inside that feature rather than becoming a shared layer. The service decides whether a photo operation is allowed, and the feature's own file writer performs it; other features see only the reference exposed by the Material Variant service.

### Schema

Responsible for data validation and/or API input/output schemas as defined by the existing implementation conventions.

The exact responsibility of `schema` should be kept consistent across modules.

### Error handling

The service layer reports a rejected operation by raising a specific error drawn from a shared error list, instead of relying on the default response for its status. The API returns that error's message with the status the error is mapped to, so the caller can tell the reason apart without inspecting generic conflict responses.

A failure that does not come from the shared error list keeps the generic message for its status. This covers raw database errors such as a uniqueness constraint violation: the API answers with a generic conflict and does not expose the underlying database message.

---

## 6. Backend Module Boundaries

The main backend modules should follow business capabilities rather than attempting to mirror every business entity with an independent technical subsystem.

A high-level structure is:

```text
Materials
├── Material Types
├── Materials
├── Material Variants
└── Supplies

Products
├── Product Templates
├── Product Items
├── Production
├── Material Consumption
├── Product Status
└── Sales

Settings
└── Labor Cost
```

These are logical module boundaries, not necessarily one-to-one mappings to database tables.

For example:

- Product Inventory can be derived from Product Items.
- Material Inventory can be derived from Supplies.
- Product cost can be calculated from Product Item data, consumption records, and labor settings.
- Sale information can be part of the Product Item domain rather than requiring an independent `Sale` business entity.

The architecture should prefer calculated/projection data where the underlying data already provides the source of truth.

---

## 7. Domain/Data Model

The technical data model should be based on normalized relational data rather than attempting to persist every business concept as an independent entity.

The business model and database model are therefore intentionally not identical.

### Material domain

Conceptually:

```text
Material Type
      │
      ▼
Material
      │
      ▼
Material Variant
      │
      ▼
Supply
```

Material Types, Materials, and Material Variants represent reusable definitions.

A Material Variant may carry a photo as part of that definition. It is not an independent domain entity, not stock, and not a historical record.

Supplies represent actual purchased stock.

### Product domain

```text
Product Template
      │
      ▼
Product Item
      │
      ├── Material Consumption ──► Supply
      │
      ├── Production Work
      │
      ├── Additional Costs
      │
      └── Status / Sale History
```

A Product Template defines a reusable product configuration.

A Product Item represents an individual physical item and therefore owns its actual production information.

---

## 8. Inventory

Inventory is derived rather than maintained as a separate manually editable quantity.

### Material inventory

Available material is derived from remaining quantities of Supplies belonging to a Material Variant.

```text
Supply 1 remaining
Supply 2 remaining
Supply 3 remaining
        │
        ▼
Material Variant stock
```

There is no independent editable stock quantity for a Material Variant.

#### Material Variant stock projection

The single-Variant read operation is:

```text
GET /api/supply/stock/{id}
```

It returns the Material Variant id, its unit, and the sum of the remaining quantities of its active Supplies. The path id is a Material Variant id, not a Supply id; the operation lives under Supply because Supply owns the rows and quantity conversion. The value is derived on read, so the endpoint adds no stored state and no write path.

A soft-deleted Material Variant stays readable through this operation: its Supplies still exist, and the figure is derived on read rather than written, so there is nothing to refuse. Only an unknown variant is rejected, with `404 Item was not found`.

### Product inventory

Available product inventory is derived from Product Items whose current status is `In stock`.

Product inventory can therefore group Product Items by Product Template without maintaining a separate product-stock entity.

---

## 9. Material Consumption

Material consumption is a transactional operation between Product Items and Supplies.

Creating or modifying consumption must update the relevant Supply quantities and consumption records atomically.

The user controls which Supplies are selected and their order. The application determines the quantity consumed from each selected Supply.

When consumption changes:

- canceled consumption returns quantity to the corresponding Supply
- increased consumption consumes additional quantity
- insufficient total stock causes the operation to fail
- all affected changes occur within one database transaction; for a cross-feature operation the business-owning feature service opens the transaction boundary and composes other feature services, while each repository writes only its own tables (§12, §19, §21)

This operation is shared by both initial Product Item creation and later Product Item editing.

---

## 10. Product Item State and History

A Product Item has a current status:

```text
In stock
Sold
Repair
Reserved
```

Status changes are allowed in any direction.

Current status and historical status information are separate concepts.

The system retains a **status history** so that previous states and their associated information are not lost when the Product Item changes state.

For example:

```text
Product Item
│
├── current status
│
└── status history
      ├── In stock
      ├── Reserved
      ├── In stock
      └── Sold
```

This also provides a foundation for future auditing without requiring a separate generic audit system at this stage.

---

## 11. Cost Calculation

Product Item cost is derived from:

```text
Material Cost
     +
Labor Cost
     +
Additional Costs
     =
Product Cost
```

Material cost is derived from Material Consumption records and the applicable Supply purchase cost.

Labor cost is:

```text
Actual Production Hours × Configured Labor Cost
```

Development work is excluded.

### Cost behavior

Cost is dynamic while the Product Item is considered active inventory.

For an `In stock` Product Item, changes to:

- relevant Supply cost
- relevant labor cost

may change the calculated Product Item cost.

Once a Product Item becomes `Sold`, its cost becomes historical and is retained independently of subsequent changes.

If a sold Product Item returns to `In stock`, it becomes subject to normal inventory cost recalculation again.

This behavior should be enforced by the backend/domain layer rather than implemented only in the UI.

---

## 12. Data Integrity

Because inventory and cost are closely related, operations that modify multiple records must use database transactions.

Examples include:

- creating a produced Product Item
- batch production
- editing material consumption
- changing Supply quantities
- deleting/soft-deleting Supplies
- operations that affect historical Product Item cost

A transaction should contain the complete logical operation rather than individual database writes being committed independently.

For a single-feature operation, the owning repository may open the transaction and execute the full operation in one repository method. For a cross-feature operation, the business-owning feature service opens the transaction boundary and composes other feature services. Each participating repository writes only its own tables and accepts the transaction context when provided, so all writes commit atomically in one transaction. Services do not execute SQL.

The database is the source of truth for persisted application state.

---

## 13. Deletion Policy

The system follows a general deletion policy:

- **Default:** Hard delete. Entities with no historical dependencies are permanently removed.
- **Soft delete:** Used only when an entity has historical references (records representing something that happened in the past). Soft-deleted entities are marked with `deleted_at`, excluded from normal active selections, cannot be used for new operations that require active data, but remain available to historical records.

Conceptually:

```text
Supply
├── active
└── deleted
```

Deleted Supplies:

- are excluded from normal active inventory
- cannot be used for new consumption
- remain available to historical records
- retain information needed for historical cost/consumption

The same approach may be considered for other entities if future requirements introduce similar historical dependencies.

---

## 14. API Architecture

The backend exposes a REST API consumed by the frontend application.

The API is organized around application resources and operations rather than directly exposing database tables.

Simple CRUD resources can use conventional REST operations.

### Binary resources

A Material Variant photo is a binary sub-resource, not part of the variant's JSON representation:

```text
PUT    /api/material-variant/photo/{id}
GET    /api/material-variant/photo/{id}
DELETE /api/material-variant/photo/{id}
```

`PUT` takes the image bytes as the raw request body, with the request `Content-Type` naming the image type. `GET` returns those bytes with the same type and answers `404 Item was not found` when there is no photo. JSON responses carry only a presence flag, keeping list and detail responses text-only. No multipart parsing or base64 encoding is introduced.

Upload is a separate step after variant creation: creation stays a plain JSON request, and a skipped or failed upload leaves a valid variant without a photo. Transport constraints are validated at the API boundary (see `docs/tech/data modeling.md` §34). The endpoints live on the Material Variant router, so the existing `materialVariant` feature flag gates them with the rest of the feature.

Business operations that involve multiple entities should be represented as explicit application operations where appropriate.

For example, production is conceptually different from simply inserting a Product Item because it may involve:

- selecting a Product Template
- selecting Supplies
- consuming material
- calculating cost
- creating consumption records
- creating Product Items

The API should therefore model such operations around their business meaning rather than forcing every operation into generic CRUD.

API contracts should eventually be shared between frontend and backend through a dedicated shared package.

---

## 15. Frontend Architecture

The frontend is a React SPA built with Vite and TypeScript.

It uses the same feature-oriented organization as the backend.

Frontend features are responsible for:

- pages and workflows
- feature-specific UI
- forms
- API interaction
- client-side state
- presentation and user feedback

Shared UI primitives are provided by shadcn/ui.

The frontend should not be treated as the source of truth for business rules.

Client-side validation improves usability, but all important business rules must be validated and enforced by the backend.

Form state, client validation, submission, and workflow failure handling have separate owners with one explicit path from field input to submission. Forms are built from reusable controls that also work outside a form, while client-side validation remains a usability layer rather than a business-rule source of truth.

A form may offer an alternative input that derives the value submitted in an existing field — for example, a price per unit that derives the total purchase price. That derivation belongs to the form's input layer: it adds no field to the API contract and leaves backend validation, persistence, and cost calculation unchanged.

---

## 16. Configuration

Application configuration is provided through environment variables.

Configuration is intentionally kept simple.

Expected configuration includes items such as:

- database location
- photo storage location
- backend port
- frontend/backend runtime configuration

The configured labor cost is **not infrastructure configuration**. It is business data and therefore belongs in the database.

---

## 16.1. Feature Flags

Feature flags turn application features on or off through configuration, without code changes.

### Purpose

- Disable functionality that is not needed in the current deployment.
- Disable functionality that is not finished yet, without removing or reverting its code.
- Change what the application exposes without a code change and redeploy of the source.

Feature flags are **not** a mechanism for gradual rollout, per-user targeting, or runtime toggling.
Those are not current requirements, and a flag system that does not need them should not model them.

### Configuration file

Flags live in a single committed file at the repository root: `features.config.json`.

```json
{
  "features": {
    "material": true,
    "supplier": false
  }
}
```

The file is separate from environment variables on purpose:

- Environment variables are **infrastructure and runtime** configuration (database path, ports,
  backend URL) and differ per environment, so they live in `.env` and are not committed.
- Feature flags are **application behaviour** configuration. They are part of the source, reviewed
  and versioned with it, so a build is reproducible from the repository alone.

A flag key is the name of the backend feature it controls.

### Default is enabled

**A feature that is not listed in the configuration is enabled.**

This makes the safe state the default one: adding a feature requires no configuration change, and a
missing, empty, or partially filled file cannot accidentally hide functionality.

To disable a feature, set its key to `false`:

```json
{
  "features": {
    "supplier": false
  }
}
```

Only a boolean value is honoured. A key with any other value type is ignored, and the feature is
treated as enabled.

### Scope

Flags are applied on both sides of the application.

- The backend registers a feature's router only when the feature is enabled. A disabled feature has
  no routes, so its endpoints answer `404 Not Found`.
- The frontend hides a disabled feature from navigation (header, Home menu) and does not register
  its route. The feature's pages and modules stay in the code, so enabling it again requires only a
  configuration change.
- A page that depends on several features is shown only when all of them are enabled: the Material
  page is hidden and its route is not registered if `materialType`, `materialVariant`, or `material`
  is disabled.
- A disabled feature is not partial: the whole feature's route is either registered or not. Flags are
  not applied inside a feature, to individual endpoints, or to business logic.
- Flags are not applied to database schemas, migrations, or services. A disabled feature's data stays
  in the database and becomes reachable again as soon as the feature is enabled.
- Infrastructure endpoints (health, root, API specification, documentation UI) are not gated.

### The API specification is never gated

The generated OpenAPI document always describes **all** endpoints, including those of disabled
features.

The specification is a contract document, not a description of one deployment. Gating it would make
the contract change depending on a configuration file, and documentation would describe endpoints
that may or may not exist. A reader of the specification sees the complete intended API surface,
whether or not a feature is currently enabled.

### Application of flags

Flags are applied when the application builds its route table at startup on the backend, and when
the frontend is built (the frontend bundles `features.config.json`). They are not re-read per request
or at runtime, so changing a flag requires restarting the backend and rebuilding the frontend image.

---

## 17. Deployment

Production runs on a home server within the local network.

Docker Compose coordinates the application services:

```text
Docker Compose
│
├── Frontend container
│
└── Backend container
       │
       ├── SQLite database
       └── Photo storage volume
```

The application is not intended to be publicly accessible.

Authentication is therefore outside the current implementation scope.

The architecture should nevertheless keep the API/application boundary clean enough that authentication can be added later without redesigning the domain modules.

---

## 18. Database and Data Safety

SQLite is the persistent application database and is stored on the host/server rather than committed to source control.

The database file is excluded from Git.

Because the application contains operational and historical business data, database protection is considered an infrastructure requirement.

The deployment should provide:

- regular automated database backups
- backups stored separately from the active database
- retention of multiple backup versions
- a documented restore procedure
- protection against accidental deletion/corruption of the active database

SQLite backups should be performed using a mechanism appropriate for SQLite's transactional behavior rather than simply copying the database file while it may be actively written.

Photo files live outside SQLite, so a database backup alone does not preserve them. The deployment backup must include the photo volume in the same backup set, and the restore procedure must restore both. Photos are business data, not a regenerable cache.

The backup strategy should be designed so that application development, migrations, or accidental data corruption do not result in irreversible loss of business data.

A backup is only considered useful if the restore process is known to work, so restoration should be tested periodically.

---

## 19. Extensibility Principles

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

## 20. Architectural Decisions

| Decision               | Choice                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Architecture           | Modular monolithic web application                                                                                                 |
| Repository             | pnpm monorepo                                                                                                                      |
| Language               | TypeScript                                                                                                                         |
| Backend                | Node.js + Express                                                                                                                  |
| Frontend               | React + Vite                                                                                                                       |
| API                    | REST                                                                                                                               |
| Database               | SQLite                                                                                                                             |
| Database access        | Drizzle                                                                                                                            |
| Backend organization   | Feature-based                                                                                                                      |
| Backend module pattern | Schema / Repository / Service / Router                                                                                             |
| Frontend organization  | Feature-based                                                                                                                      |
| UI                     | shadcn/ui                                                                                                                          |
| Deployment             | Docker Compose                                                                                                                     |
| Runtime environment    | Private LAN / home server                                                                                                          |
| Authentication         | Not currently required                                                                                                             |
| Configuration          | Environment variables + feature flags                                                                                              |
| Timezone               | User-local presentation of technical timestamps                                                                                    |
| Currency               | RUB                                                                                                                                |
| Monetary storage       | Integer kopecks                                                                                                                    |
| Material stock         | Derived from Supplies                                                                                                              |
| Material Variant stock | Derived on read from active Supplies                                                                                               |
| Photo storage          | Files on a dedicated Docker volume; the DB stores only the reference                                                               |
| Photo API              | Raw binary sub-resource endpoints under the Material Variant router                                                                |
| Photo feature flag     | No separate flag; gated with `materialVariant`                                                                                     |
| Product stock          | Derived from Product Items                                                                                                         |
| Deletion policy        | Default hard delete; soft delete only when entity has historical references (e.g. Supplies)                                        |
| Table ownership        | Every table written only by its owning feature's repository (§5)                                                                   |
| Transactions           | Single-feature: repository-owned. Cross-feature: service opens tx boundary, repos write own tables with tx context (§12, §19, §21) |
| Service dependencies   | One direction only: `materialType → material → materialVariant → supply` (§5)                                                      |
| Material consumption   | Explicit historical records                                                                                                        |
| Status history         | Explicit historical records                                                                                                        |
| API contracts          | Shared package planned                                                                                                             |

---

## 21. Architectural Guidelines

### Historical records

If a relationship represents something that happened, and later changes to the referenced entity must not erase that fact, represent the relationship as its own persisted record.

This applies clearly to material consumption and status history and should be considered for other historical relationships discovered during detailed design.

### Cross-entity business operations

Operations involving multiple entities should be decided by a service and committed atomically in a single database transaction where consistency requires it.

- **Single-feature operation:** the service calls one owning repository method that opens the transaction and owns the whole unit of work.
- **Cross-feature operation:** the business-owning feature service opens the transaction boundary, makes the business decision, and composes other feature services inside its own method; there is no separate orchestrator service. Participating repositories receive the transaction context and write only their own tables. The service does not execute SQL and does not interleave non-atomic writes outside the transaction.

The architecture should remain pragmatic: the existing feature-based `schema / repository / service / router` pattern is preferred over introducing a more elaborate domain architecture without a concrete need.
