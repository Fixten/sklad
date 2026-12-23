# Backend Architecture

## Repository Architecture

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

## Modular Express Application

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

## Backend Module Boundaries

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
