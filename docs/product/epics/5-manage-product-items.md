# Epic 5 — Manage Product Items

## Goal

Allow the user to create and maintain individual physical Product Items.

## Scope

A Product Item represents one physical product and references a Product Template.

Product Items can be created in two ways within the same product flow:

1. **Produce a new Product Item**
   - Select a Product Template.
   - Use the template's material requirements as defaults.
   - Adjust the actual quantity consumed for each required Material Variant when necessary.
   - Select the Supplies from which material should be consumed.
   - The application determines how much to consume from each selected Supply.
   - If a Supply does not contain enough material, the application consumes its remaining amount and continues with the next selected Supply.
   - Production cannot be completed if the selected Supplies do not contain enough material in total.
   - Enter actual production work hours and additional costs.
   - Calculate the Product Item cost.
   - Reduce the remaining stock of the consumed Supplies.
   - Create the Product Item.

2. **Record an existing physical Product Item**
   - Record the same template, material quantities, labor, and additional cost information.
   - Do not select Supplies, and do not consume or reduce Supply stock.

The flow also supports batch creation of multiple newly produced Product Items from the same Product Template. Supplies are selected for the batch, while each resulting Product Item remains an independent record.

The user can edit Product Item information after creation. Product Item deletion is intended for correcting erroneous records.

## Enables

This epic establishes the physical Product Items that form product inventory and later participate in status changes and sales.

## User Stories

- **Create Product Items**
  - Create a newly produced Product Item from a Product Template
  - Load template material rows and expected hours as defaults, then adjust actual quantities
  - Select and order Supplies; the application allocates consumption and reduces stock
  - Enter actual production hours, additional cost, notes, and modifications
  - Record an existing physical Product Item without Supplies or stock impact
  - See calculated cost for produced items only; recorded existing items have no calculated cost
  - Template and creation mode stay fixed after creation
- **Create a Batch of Produced Items**
  - Create several independent items from one template with shared inputs and Supplies
  - Fail the whole batch when the selected Supplies cannot cover the total
- **View Product Items**
  - View the Product Item list and an individual Product Item
  - See the recorded inputs, the initial `In stock` status, and cost for produced items
- **Edit Product Items**
  - Edit quantities, hours, additional cost, notes, and modifications
  - Reallocate Supplies when editing a produced item
  - Keep recorded existing items free of Supplies and consumptions
  - Reject cost-driving edits on a sold item, even though status changes are not in this epic
- **Delete Product Items**
  - Hard-delete an erroneous Product Item after confirmation
  - Remove its dependent records and return consumed stock for produced items
- **Initial Status**
  - Create the initial `In stock` status period; no other status transition is exposed here

## Implementation notes

- **Record-existing cost (D2/D3).** A recorded existing item has no Supply Consumptions and no stock impact, so no product cost is calculated for it. This is a derived-value outcome: hours and additional cost are still stored, but no fake legacy Supply, zero-cost substitute, or manual cost field is introduced. Produce-mode cost calculation stays in scope as defined by `../prd/costing.md`: material cost from consumptions and supply purchase cost, plus labor hours × labor rate, plus additional cost.
- **Mode marker (D14).** An optional boolean `is_recorded_existing` (unset/false for produced, true for recorded existing) lets edit and display logic tell the modes apart. It does not add the general `creation_source` field excluded by the data model, and it does not allow conversion between modes.
- **Status tables (D21).** `product_item_status_history`, `sold_details`, `repair_details`, and `reserved_details` are created now and owned by the Product Item status feature (data model §37). Epic 5 writes only the initial open `In stock` period and deletes dependent status rows on hard delete; no status-change surface is added. This creates the tables earlier than a staged build would, without changing the status model in §21–§23.
- **Historical cost snapshot (D22).** Snapshot columns are deferred to Epic 7/8: current cost stays derived for produced items (data model §17, §31) and unavailable for recorded existing items. The snapshot described in §8/§18/§35 remains part of the model; it is not implemented in this epic.
