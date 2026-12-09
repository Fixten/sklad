# Supply Management

## Purpose

The user reviews recorded material purchases, checks what remains available, and fixes or removes supplies that were recorded incorrectly.

## User flow

1. From the Materials page, the user opens "Поставки" in the command palette to see all supplies. A Material Variant page also shows that Variant's active Supplies as cards and links to their full list.
2. The supplies page shows each recorded supply as a detailed card. When opened for a variant, it shows only that variant's supplies and its remaining stock.
3. The user finds a supply by searching its description, supplier, or Material Variant, Material, and Type names. When viewing one variant, the user can return to all supplies.
4. The user opens a supply's page to view or edit it. The user can also delete a supply or restore it if hidden.
5. To record another purchase, the user starts "Добавить поставку". When viewing one variant, that variant is already selected in the creation flow.

## Behavior

### List

- A supply card shows the Material Variant and its Material and Type, supplied quantity, remaining quantity, unit, unit purchase cost, supplier name, description, link, and recording date. Selecting the card opens its page.
- Quantity and remaining quantity are shown in the Material Variant's unit.
- A Variant page lists that Variant's active Supplies with the same card details; hidden Supplies are not shown there, and selecting a card opens the Supply's page. Delete and restore stay on the Supplies page and the Supply's page.
- A variant with no supplies has zero stock.
- Searching only filters existing supplies; it does not create anything.
- When no supplies match, the page shows an empty result rather than creating a supply.
- The list is not a table; cards are the unit of display and interaction.

### Supply page and editing

- A supply page shows its full details and its Material Variant, Material, and Type as context.
- Editing happens on the supply's page, not in the list. Saving keeps the user on the page.
- The user can change quantity (through dimensions for square-meter variants), purchase price, supplier, description, link, and Material Variant. The price can be entered as a total or as the price for one unit of the Material Variant; the application always saves the resulting total.
- Quantity must be greater than zero. Pieces are whole numbers; meters and square meters allow up to three decimal places.
- When the supply's variant uses square meters, the saved quantity is shown read-only as the current value beside two empty dimension fields, «Длина» and «Ширина», in meters.
- Filling both dimensions shows the resulting m² quantity as read-only context, rounded to three decimal places, and replaces the saved quantity on save. Leaving both empty keeps the saved quantity unchanged, so other details can be corrected on their own. Each dimension must be positive with up to three decimal places; filling only one blocks the save.
- Dimensions are input context only and are never stored on the supply.
- The total purchase price is for the supplied quantity. It may be zero but not negative, and the same applies to the price per unit. The unit purchase cost is calculated from the total price and quantity.
- The supply page offers the same two price modes as creation: the total for the supplied quantity (the default) and the price for one unit of the Material Variant — one piece, meter, or square meter.
- In total mode, the total is editable and the derived price per unit is shown as read-only context.
- Switching to per-unit mode prefills the input with the supply's current total divided by its quantity; the resulting total stays visible as read-only context, rounded down to kopecks. The per-unit input is required in that mode; an empty value prevents saving. Editing the per-unit value updates the displayed total; changing the quantity or dimensions keeps the per-unit value and recalculates the total.
- Switching back to total mode makes the total editable again with the current recalculated value and restores the read-only price-per-unit line. No entered value is cleared.
- The price per unit is an input aid only and is not saved on the Supply; only the total purchase price is stored.
- The unit comes from the selected Material Variant and cannot be edited on the supply.
- Quantity cannot be reduced below the amount already consumed. An invalid correction explains the problem on the page and is not saved.
- Changing the Material Variant keeps the user on the supply's page and clearly states that it was moved to the new variant. On the next reload of the supplies, it appears only in the new variant's supplies.

### Creating

- "Добавить поставку" opens the existing supply creation flow.
- When started from a single variant's supplies, that variant is preselected and can be changed in the creation flow.

### Deleting

- A delete action is available on the supply card in the list and on the supply's page.
- The user confirms before the deletion happens.
- The confirmation explains that a referenced entity will be hidden, not deleted.
- After confirming, the user sees a single “Удалено” message.
- Referenced supplies become hidden and can be restored from the list or page.
- Deleting a supply does not change historical material consumption.

### Hidden supplies

- A "показать скрытые" toggle reveals hidden supply cards, marked as hidden.
- Hidden supplies cannot be edited; their pages offer restore only.
- Restoring makes a supply active again and returns its remaining quantity to stock.
- If restoring fails, the user sees an error message and the supply stays hidden.

## Important cases

- The user needs the purchase history of one variant: its Variant page shows the active Supplies directly, and the supplies link opens the full view with search and hidden Supplies.
- The user needs a purchase but does not remember its variant: they search all supplies.
- A quantity or price was recorded incorrectly: the user corrects it on the supply's page.
- A square-meter quantity needs correcting: the user enters two dimensions and sees the calculated value before saving; the dimensions are not kept, and leaving them empty keeps the saved quantity.
- A supply was recorded against the wrong variant: the user changes its variant and sees where it was moved.
- The user wants to correct a price but thinks in per-unit prices: they switch modes, adjust the prefilled per-unit value, check the resulting total, and save; the page stays open.
- The quantity is corrected in per-unit mode: the per-unit value stays and the total updates before saving.
- A correction would invalidate recorded consumption: it is rejected with an explanation.
- A supply is no longer needed and unreferenced: it is deleted permanently after confirmation.
- A referenced supply is deleted: it is hidden and can be restored later.
- A variant has no supplies: its supplies view and the Variant page's Supplies section are empty and offer to create the first supply.

## Out of scope

- The detailed supply creation flow (covered by supply creation).
- Managing the material catalog.
- Managing suppliers themselves (covered by supplier management).
- Viewing consumption or usage history.
- Editing stock directly; stock changes only through supplies and consumption.
- Changing how prices are shown on the supplies list or supply cards; only the editing form changes.
