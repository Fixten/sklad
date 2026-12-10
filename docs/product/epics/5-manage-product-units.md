# Epic 5 — Manage Product Units

## Goal

Allow the user to record and maintain the physical Units of each Product.

## Scope

A Unit represents one physical product and references a Product.

Units can be created in two ways within the same product flow:

1. **Produce new Units**
   - Select a Product.
   - Use the Product's material requirements as defaults.
   - Adjust the actual quantity consumed for each required Material Variant when necessary.
   - The application allocates material from available Supplies automatically; the user can choose specific Supplies for a material row when needed.
   - If a Supply does not contain enough material, the application consumes its remaining amount and continues with the next Supply.
   - Production cannot be completed if the available or selected Supplies do not contain enough material in total.
   - Enter actual production work hours and additional costs.
   - Calculate the Unit cost.
   - Reduce the remaining stock of the consumed Supplies.
   - Create the Unit.

2. **Record existing physical Units**
   - Record the same Product, material quantities, labor, and additional cost information.
   - Do not select Supplies, and do not consume or reduce Supply stock.
   - No product cost is calculated.

The flow also supports creating multiple newly produced Units from the same Product in one operation by entering a quantity between 1 and 100. Each resulting Unit remains an independent record.

The user can edit Unit information after creation. Unit deletion is intended for correcting erroneous records.

## Enables

This epic establishes the physical Units that form product inventory and later participate in status changes and sales.

## User Stories

- **Create Units**
  - Create newly produced Units from a Product
  - Load product material rows and expected hours as defaults, then adjust actual quantities
  - Automatic Supply allocation, with per-row manual override
  - Enter actual production hours, additional cost, notes, and modifications
  - Record existing physical Units without Supplies or stock impact
  - Record material quantities, hours, and additional cost for existing Units
  - See calculated cost for produced Units only; recorded existing Units have no calculated cost
  - Product and origin stay fixed after creation
- **Create a Batch of Units**
  - Create several independent Units from one Product with shared inputs
  - Fail the whole batch when the Supplies cannot cover the total
- **View Units**
  - View the Units of a Product and an individual Unit
  - See the recorded inputs, the initial `In stock` status, and cost for produced Units
- **Edit Units**
  - Edit quantities, hours, additional cost, notes, and modifications
  - Reallocate Supplies when editing a produced Unit
  - Keep recorded existing Units free of Supplies and consumptions
  - Reject cost-driving edits on a sold Unit, even though status changes are not in this epic
- **Delete Units**
  - Hard-delete an erroneous Unit after confirmation
  - Remove its dependent records and return consumed stock for produced Units
- **Initial Status**
  - Create the initial `In stock` status period; no other status transition is exposed here

## Implementation notes

- **Record-existing cost (D2/D3).** A recorded existing Unit has no Supply Consumptions and no stock impact, so no product cost is calculated for it. This is a derived-value outcome: hours and additional cost are still stored, but no fake legacy Supply, zero-cost substitute, or manual cost field is introduced. Produce-mode cost calculation stays in scope as defined by `../prd/costing.md`: material cost from consumptions and supply purchase cost, plus labor hours × labor rate, plus additional cost.
- **Mode marker (D14).** An optional boolean `is_recorded_existing` (unset/false for produced, true for recorded existing) lets edit and display logic tell the modes apart. It does not add the general `creation_source` field excluded by the data model, and it does not allow conversion between modes.
- **Status tables (D21).** `product_item_status_history`, `sold_details`, `repair_details`, and `reserved_details` are created now and owned by the Product feature (data model §37). Epic 5 writes only the initial open `In stock` period and deletes dependent status rows on hard delete; no status-change surface is added. This creates the tables earlier than a staged build would, without changing the status model in §21–§23.
- **Historical cost snapshot (D22).** Snapshot columns are deferred to Epic 7/8: current cost stays derived for produced Units (data model §17, §31) and unavailable for recorded existing Units. The snapshot described in §8/§18/§35 remains part of the model; it is not implemented in this epic.
