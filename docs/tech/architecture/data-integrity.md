# Data Integrity and Deletion

## Data Integrity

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

## Deletion Policy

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
