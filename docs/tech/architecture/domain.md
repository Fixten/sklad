# Domain and Data Model

## Domain/Data Model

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

## Inventory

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

## Material Consumption

Material consumption is a transactional operation between Product Items and Supplies.

Creating or modifying consumption must update the relevant Supply quantities and consumption records atomically.

The user controls which Supplies are selected and their order. The application determines the quantity consumed from each selected Supply.

When consumption changes:

- canceled consumption returns quantity to the corresponding Supply
- increased consumption consumes additional quantity
- insufficient total stock causes the operation to fail
- all affected changes occur within one database transaction; for a cross-feature operation the business-owning feature service opens the transaction boundary and composes other feature services, while each repository writes only its own tables (see [Data Integrity](data-integrity.md) and [Architectural Guidelines](principles.md#architectural-guidelines))

This operation is shared by both initial Product Item creation and later Product Item editing.

---

## Product Item State and History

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

## Cost Calculation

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
