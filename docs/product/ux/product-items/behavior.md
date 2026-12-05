# Product Items

## Purpose

The user records physical products based on a Product Template and keeps the details of how each one was made. An item can be **newly produced** — material comes from Supplies and its cost is calculated — or **recorded as already existing** — the physical product existed before it was entered in Sklad. Recorded items form product inventory and later take part in status changes and sales.

## User flow

1. The user opens the Product Items list («Изделия»). Each recorded item is identified by its template, creation date, and status.
2. The user starts adding an item from the page's command palette and chooses: produce a new item or record an existing one. This choice cannot be changed afterwards.
3. The user selects a Product Template. Its material rows and expected production hours fill the form as defaults.
4. The user adjusts the actual quantity of each material and enters actual production hours, additional cost, notes, and modifications.
5. When producing, the user selects Supplies in order for each material row. The application works out how much to take from each Supply and reduces remaining stock.
6. The user saves. The item appears in the list with `In stock` status. A produced item shows its calculated cost; a recorded existing item shows no product cost.
7. The user opens an item to view or edit it, or deletes it after confirmation when the record was made by mistake.

## Behavior

### List

- The list shows recorded Product Items. A card opens the item's page.
- A card shows the template, creation date, status, and — for produced items — the calculated cost.
- The command palette offers adding a Product Item and navigating to the template list, including creating a template there.
- With no items recorded, the list shows «Изделий пока нет» together with the add action.

### Item page

- The page shows the template, creation date, status, material rows with their actual quantities and units, actual production hours, additional cost, notes, and modifications.
- The status is `In stock` and is read-only here. Status changes belong to a later flow.
- A produced item shows material cost, labor cost, additional cost, and the total. These are derived from the recorded inputs, not stored as a separate value.
- A recorded existing item shows the same recorded inputs but no calculated product cost: cost is shown as not calculated, never as zero.
- An unknown or deleted item shows «Запись не найдена».

### Creating a produced item

- A Product Template is required. Its material rows are copied as defaults and become the item's own rows, one per Material Variant.
- The actual quantity of each row is editable. Zero is allowed; negative values are not. Pieces are whole numbers, meters allow up to three decimal places, and each row keeps the unit of its Material Variant.
- Actual production hours default to the template's expected hours, are editable, cannot be negative, and allow up to three decimal places. Additional cost defaults to zero and cannot be negative. Notes and modifications are optional.
- The user cannot add, remove, or replace material rows, and cannot change the template in the item.
- For each material row the user selects Supplies and their order. Only active Supplies of that row's Material Variant can be selected; a Supply cannot be repeated in one row.
- The user chooses which Supplies may be used, not how much each gives. The application takes the full remaining quantity from the first Supply, then continues with the next, until the row's actual quantity is covered.
- If the selected Supplies cannot cover a row in total, nothing is created. The user sees a clear insufficient-stock message and the entered values stay.
- A zero-quantity row consumes nothing but is still recorded.
- Saving creates one item with the initial `In stock` status, records the consumption of each Supply, and reduces their remaining stock.

### Recording an existing item

- The user records the same template, material quantities, hours, additional cost, notes, and modifications as for a produced item.
- There is no Supply selection, no consumption, and no change to stock. The entered hours and additional cost are still recorded.
- No product cost is calculated or shown for this item.

### Batch production

- Batch creation is available for newly produced items only.
- The user sets a count and one shared set of inputs: template, actual quantities, production hours, additional cost, notes, modifications, and the selected Supplies in order. The count must be between 1 and 100.
- The operation creates that many independent items. Each has its own material rows, consumptions, cost, and initial `In stock` status; there are no per-item overrides before saving, but each item can be edited afterwards.
- Allocation uses one shared Supply pool for the whole batch: each material needs its actual quantity multiplied by the count. If the selected Supplies cannot cover the whole batch, nothing is created and the user sees the same insufficient-stock failure as for a single item.
- Success shows how many items were created. Failure keeps the entered values.

### Editing

- The template and the produce/record-existing choice are fixed at creation. There is no conversion between modes, and material rows cannot be added, removed, or replaced.
- For both modes the user can change actual quantities, hours, additional cost, notes, and modifications.
- For a produced item the user can also change the selected Supplies and their order. Previously consumed quantities are treated as returned, then allocated again in the new order, so remaining stock is adjusted as part of the same operation. If the new selection is insufficient, the item stays unchanged.
- For a recorded existing item editing never adds Supplies or consumptions and never changes stock.
- Cost-driving edits are rejected for a `Sold` item, even though status changes are not part of this flow.
- A validation or save failure does not change the item and keeps the entered values.

### Deleting

- Delete is available from the list and the item page and asks for confirmation first. The confirmation explains that the record is permanently removed and is meant for items entered by mistake. Cancelling leaves the item unchanged.
- Deleting removes the item's material rows, consumptions, and status history. For a produced item, removing its consumptions returns that material to the remaining stock; a recorded existing item has nothing to return.
- After success the user is back on the list. A failure shows «Не удалось удалить изделие».

### States and messages

- While a list or page loads, a loading state is shown. A failed load shows «Не удалось загрузить данные».
- Missing or invalid values, insufficient stock, and server rejections do not save and keep the entered values.
- A successful single create or save shows a single confirmation and opens the item's page; a successful batch stays on the list and shows how many items were created.

## Important cases

- No template exists yet: the user creates one in the template flow, then returns. The item form does not create templates.
- No active Supply exists for a required Material Variant: a produced item cannot be saved until such a Supply is recorded; recording an existing item remains possible because it needs no Supplies.
- A Supply was hidden or soft-deleted: it is not offered for new production or reallocation. Consumptions already recorded against it stay valid.
- One Supply is shared across several material rows or a whole batch: each allocation counts against the same remaining stock.
- The same Supply is selected twice in one row, or a Supply of a different Material Variant is selected: the item is not saved.
- A zero-quantity row stays recorded with no consumption.
- The template is edited later: the item keeps the values it was created with; later template changes do not alter it.
- The count is below 1 or above 100: the batch is rejected.
- A recorded existing item is edited: hours and cost inputs can change, but cost is still not shown and no Supplies appear.

## Out of scope

- Status changes and sale, repair, or reservation details (Epic 7). Only the initial `In stock` status is created here.
- Product inventory grouped by template (Epic 6).
- Automatic recalculation of cost when Supply costs or the labor rate change later, and the historical cost snapshot for sold items (Epic 7/8).
- Managing templates, Supplies, the material catalog, or the labor cost setting — each is its own flow.
- Fake legacy Supplies or manual cost fields for recorded existing items.
- Drawing files and template versioning.
