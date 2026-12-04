# Supply Creation

## Purpose

The user records purchases of one or more Material Variants in one go so that their quantities become available stock for production.

## User flow

1. The user starts "Добавить поставку" from one of:
   - the Materials page command palette — the form opens with one blank row;
   - a Material Variant card's supply action — the first row is filled from that Variant, and the user can add more rows;
   - a Supplier card's supply action — the shared supplier is filled from that Supplier, and the form opens with one blank row.
2. The supply form opens.
3. The user fills the shared purchase details:
   - Supplier (optional).
   - Description (optional).
4. For each row, the user sets the purchase details:
   - The user selects the Material Variant being purchased. They can search across the whole catalog, or choose the Type, Material, and Variant fields in order.
   - Once the Variant is selected, the row shows its photo.
   - Only existing catalog entries can be chosen. The form does not create any.
   - The user enters the quantity and the total purchase price for that quantity. For a square-meter variant, the user enters two dimensions — «Длина» and «Ширина» — in meters instead; the application shows the resulting quantity in m².
   - Optionally, the user adds a link.
5. The user adds or removes rows as needed. At least one row must remain.
6. The user saves the supply batch.
7. A confirmation appears, the form closes, the user returns to the Materials page, and each selected Material Variant's stock increases by the quantity entered for it.

## Behavior

- The form creates multiple independent Supplies in one action. Each row becomes a separate Supply record.
- Supplier and description are shared across the batch. The same supplier and description are applied to every Supply created by the save.
- Material Variant, quantity, total purchase price, and link are set per row.
- The Material Variant is required for each row.
- Type, Material, Variant, and Supplier are chosen from existing records only. The form never creates catalog entities or suppliers.
- Hidden Types and Materials are offered and marked «(скрыт)». Hidden Variants are not offered.
- The overall search finds existing Variants and fills the Type, Material, and Variant fields for that row. It cannot create anything.
- Prefilled values can still be changed before saving.
- The unit is shown from the selected Material Variant. The user does not choose a unit.
- The selected Variant's photo is shown in its row as a recognition aid; it is read-only here and cannot be added, replaced, or removed from the supply form.
- The photo follows the row's current Variant: it changes when the Variant changes, and no image area appears when the row has no Variant or the Variant has no photo.
- Variant choices are presented by name; photos are not shown in search results or in the Type, Material, and Variant selection fields.
- Restoring a draft shows the photos of the Variants in the restored rows.
- Quantity must be greater than zero. Pieces are whole numbers; meters and square meters allow up to three decimal places.
- For a square-meter variant, the quantity field is replaced by two dimension fields, «Длина» and «Ширина», in meters. The unit shown with the result stays m².
- Each dimension must be positive with up to three decimal places. When both are filled, the application shows the resulting m² quantity as read-only context, rounded to three decimal places; that is the quantity used for the row.
- If only one dimension is filled, saving is blocked and the error points at the missing dimension.
- Dimensions are input context only: saving keeps the resulting quantity, not the dimensions. The in-progress draft keeps dimension entries like other fields.
- Purchase price is the total for the entered quantity in that row. It may be zero but not negative. The unit purchase cost is calculated from quantity and price, using the resulting quantity for square-meter rows.
- Supplier, description, and link are optional.
- The same Material Variant may appear in more than one row.
- Saving with missing or invalid values shows the problem on the affected row(s) and does not create any Supplies.
- While the user works, the entered batch is auto-saved as a draft.
- If the user tries to leave with unsaved data, the form offers three choices: save the draft and leave, leave and reset the form, or stay.
- A draft from a previous visit can be restored manually from the form header action. The restore action appears only for a previous-session draft (not for a draft saved by the current editing session).
- Restore is manual. It restores only into an empty form; if the form is already prefilled or has user edits, the draft is not overwritten and the user is told to open an empty supply form to restore it.
- After a successful save or an explicit reset, the draft is cleared.
- After a successful save, all rows are created, the form closes, and the user is on the Materials page.

## Important cases

- The exact Material Variant is known and exists: the user starts from its card, fills that row's purchase details, adds more rows if needed, and saves.
- Two Variants have similar names: the photo shown in the row helps the user confirm the right one before saving.
- The selected Variant has no photo: no image area appears in the row and the rest of the row is unchanged.
- The user changes or clears the Variant in a row: the photo follows the new choice or disappears.
- The user bought several different Variants in one package: they add a row for each item, fill each row's Variant, quantity, price, and optional link, and save once.
- A Variant exists but the user is not sure which one: the user starts from the command palette, searches in the relevant row, and selects the correct Variant.
- A Variant does not exist: the user leaves to create it in the material catalog, saves the draft (or keeps it) when leaving, then returns to restore or continue the preserved batch. The supply form does not offer to create the Variant.
- The needed Variant exists under a hidden Material or Type: the hidden parent is offered and marked «(скрыт)», so the Variant stays reachable.
- The Material or Type does not exist: the user creates it in the catalog, then its Variant, then returns to the preserved batch or starts a new supply.
- The supplier does not exist: the user creates it in supplier management and returns to the preserved batch, or saves the batch without a supplier. The supply form does not offer to create one.
- The search finds nothing: the form shows no options; the user tries another search or leaves. It does not suggest creating anything.
- A row's variant uses square meters: the user fills the two dimensions, checks the calculated quantity, and saves; the stored quantity is the calculated value, while the dimensions are not kept.
- Only one dimension is filled in a square-meter row: saving is blocked, the row stays as entered, and the missing dimension is pointed out.
- One or more rows are invalid: the user sees the problems on the affected rows, fixes them, and saves again. No Supplies are created until all rows are valid.
- The user closes the form with unsaved rows: the form offers to save the draft and leave, leave and reset the form, or stay.
- A draft exists from a previous visit: the user can restore it into an empty supply form. If the form already has prefill or edits, the user must open an empty form to restore.
- Optional fields are left empty: the Supplies are still created.

## Out of scope

- Viewing, editing, correcting, or deleting Supplies after creation.
- Grouping created Supplies into a package entity; each saved row becomes an independent Supply.
- Managing the material catalog (Types, Materials, Variants), including creating them.
- Managing suppliers, including creating them.
- Stock levels and their correction.
- Adding, replacing, or removing a Variant photo; that is covered by material catalog management.
- Photos in Variant choice lists.
