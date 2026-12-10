# Manage Products

Products are organized in two levels:

- **Product** — the catalog definition of a product the business makes.
- **Unit** — one physical product belonging to a Product.

A Product does not itself represent physical inventory; its Units do. A Product's available stock is the number of its Units with the **In stock** status.

## Products

A Product defines how a product is made.

A Product contains:

- Name.
- Description.
- Production instructions.
- Drawing description.
- Required Material Variants and default quantities.
- Expected production work hours.
- Development work hours.

Each required Material Variant occurs once in a Product and references a specific variant. Different variants of an otherwise similar product can be represented by separate Products.

Development work hours are tracked separately and are not included in Unit cost.

The user can create, view, edit, duplicate, and delete Products. A Product can exist with no Units. Deleting a Product that has Units archives it instead, and an archived Product can be restored.

Changes to a Product affect future Units only. Existing Units are not changed by later Product edits.

## Units

A Unit represents one physical product and references a Product.

A Unit contains:

- Product reference.
- Creation date.
- Origin: newly produced or recorded as already existing.
- Notes.
- Modifications.
- Actual material quantities consumed.
- The Supplies consumed, when produced.
- Actual production work hours.
- Additional costs.
- Status.
- Sale information, when applicable.

The user can create, view, edit, and change the status of Units. Deletion is intended only for correcting erroneous records.

The origin is fixed at creation and cannot be changed.

## Creating Units

A Unit can be created as either a newly produced physical product or an existing physical product that was created before it was recorded in Sklad.

For a newly produced Unit:

1. The user selects a Product.
2. The Product's required Material Variants and default quantities are loaded.
3. The user can adjust the actual quantity consumed for each required Material Variant.
4. The application proposes the Supplies to consume. The user can review and change the proposed Supplies and their order.
5. The user enters actual production work hours and additional costs.
6. The application consumes the required quantities from Supplies and calculates the Unit cost.
7. The Unit is created and the remaining quantities of the consumed Supplies are reduced.

The user chooses which Supplies are used but does not manually allocate quantities to individual Supplies. Every material row with a positive quantity has a concrete Supply selection when the Unit is created, and the Supplies actually consumed are recorded on the Unit so the material batch stays traceable. If the Supplies do not contain enough material in total, the Unit cannot be created.

For an existing physical Unit, the user records the same Product, material quantities, labor, and additional cost information. Supplies are not selected or consumed, and no product cost is calculated.

The user can edit Unit information after creation, including its material consumption and other cost inputs.

## Batch Production

The user can create multiple newly produced Units from the same Product in one operation by entering a quantity between 1 and 100. Supplies are selected for the whole batch. Each resulting Unit is an independent record and can be edited individually afterward.
