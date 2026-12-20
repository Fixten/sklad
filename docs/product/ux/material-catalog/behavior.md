# Material Catalog Management

## Purpose

The user maintains the material catalog — Material Types, Materials, and Material Variants — and starts supplies from a Variant. The catalog is organized around Materials: a Variant is reached through its Material. A Variant can carry a photo to make it recognizable in the catalog. Catalog entities are created here, not during supply creation.

## User flow

1. The Materials page is the catalog. Its main list is Materials.
2. The level switcher also offers Variants and Types.
3. The user finds the Material with the search box, which matches Material, Type, and Variant names.
4. The user opens the Material's page. It lists the Material's Variants with their photos, stock and last supply date.
5. The user finds the needed Variant and chooses "Добавить поставку"; supply creation opens with that Variant filled.
6. When creating or editing a Variant, the user can add, replace, or remove its photo. The photo can be provided as a file or from a link to an image.
7. The user can add, edit, delete, and restore entities from the list and their pages.
8. The user returns to the list when done.

## Behavior

### List

- A card opens its page when selected.
- The Materials list is the default.
- The page heading reflects the selected level: Все материалы, Все варианты, Все типы. The level switcher labels stay Материалы, Варианты, Типы.
- A Material card shows the name, description, its Type, and its Variants: how many and their names.
- A Type card shows the name, description, and its Materials: how many and their names.
- A Variant card shows the name, its Material and Type, its available stock with unit, and the date of its last supply.
- A Variant card also shows the Variant's photo when it has one. This applies both in the Variants list and in a Material's Variants list.
- A Variant without a photo shows no image area; the rest of the card stays as it is.
- A Variant with no supplies shows zero stock and no last supply date.
- When a card has many children, it summarizes them rather than listing every name.
- Child information shows active children only.
- The search box filters the cards of the current level by the card's own name, its parents' names, and its children's names. Children that a card only summarizes still match. It does not create anything.
- The list is not a table; cards are the unit of display and interaction.

### Card pages

- A page shows the entity's name and description, its parent as context, and its children.
- A page heading identifies the entity kind: `Тип {name}`, `Материал {name}`, `Вариант {name}`; a supply page uses `Поставка {variant name}` or `Поставка` when variant context is unavailable.
- A Material page lists its Variants and is where the user finds a Variant to supply.
- A Variant card offers "Добавить поставку", which starts supply creation with the Variant filled. It is available both in the Variants list and on the Material page.
- A Variant page shows its active Supplies as cards, each with the supplied and remaining quantities, unit purchase cost, supplier, description, link, and recording date. Hidden Supplies are not shown; selecting a card opens the Supply's page.
- A Variant page also links to its detailed supplies, shows its current photo when one exists, and offers "Добавить поставку". When the supply feature is disabled, the cards, the link, and "Добавить поставку" are all absent.
- A Material page shows its Type; a Variant page shows its Material and Type.

### Creating

- Each list level offers an add action for that level: "Добавить материал" on Materials, "Добавить вариант" on Variants, "Добавить тип" on Types.
- Creating from a list asks for the parent as well: a Material needs a Type; a Variant needs a Material and a unit. A Type needs only its own fields.
- Creating from a parent's page prefills the parent: "Добавить материал" on a Type page, "Добавить вариант" on a Material page.
- A Type needs a name; a Material needs a name; a Variant needs a name and a unit. Description is optional for Types and Materials.
- A Variant's photo is optional and can be provided while creating it, either as a file or from a link to an image.
- Saving creates the Variant and applies the selected photo. If the Variant is saved but the photo cannot be applied, the Variant remains saved; the user stays on its page, sees the problem, and can retry there without re-entering the other values.
- A photo of an unsupported type or larger than the allowed size is not applied and is reported on the page. The same rules apply to a linked image; a link that cannot be downloaded or does not point to a supported image is reported the same way.
- A Material needs an existing Type; when there is none, the user adds a Type first.
- Creating an entity opens its page.

### Editing

- Editing happens on the card's page, not in the list.
- Editing a Type changes: name and description.
- Editing a Material changes: name, description, and the Type it belongs to.
- Editing a Variant changes: name, unit, the Material it belongs to, and optionally its photo.
- The current photo can be replaced, by a file or a link, or removed. The change takes effect when the user saves; leaving the page without saving keeps the existing photo.
- A photo that cannot be applied is reported on the page; the Variant keeps its existing photo.
- After removal the Variant has no photo, and its cards show no image area.
- A Variant's unit is read-only once the variant has supplies or production usage; the page indicates that the unit cannot change.
- Saving with missing or invalid values shows the problem on the page and does not save. Saving keeps the user on the page.

### Deleting

- A delete action is available on the card in the list and on the card's page.
- The user confirms before the deletion happens.
- The confirmation explains that a referenced entity will be hidden, not deleted.
- After confirming, the user sees a single “Удалено” message and returns to the catalog.
- Referenced entities become hidden and can be restored from the list or page.

### Hidden entities

- Hidden entities are marked «Скрыто» wherever they appear.
- A "показать скрытые" toggle reveals hidden cards in the list.
- A hidden card offers restore in the list; its page offers rename and restore. A hidden Variant's page also allows adding, replacing, and removing its photo. A hidden card cannot be given new children.
- Restoring makes it a normal entity again.
- Restoring never fails on a name: a hidden entity's name stays reserved, so no active entity can hold it.
- A hidden parent does not prevent a child from being visible, and restoring a child does not restore its parent; each entity is restored separately.
- A hidden parent is still shown by name as context on its child's page. Hidden children are not included in a card's child information.

## Important cases

- The user needs a supply: find the Material, open it, find the Variant, and choose "Добавить поставку".
- The user knows the Variant name but not the Material: searching the Materials list by the Variant name finds the Material.
- The user adds a Material without leaving the list: the add action asks for the Type.
- The catalog has no Type yet: the user adds a Type first, then a Material.
- The catalog is empty: the Materials list shows an empty state; the user adds a Type, then a Material.
- The user needs a supply and the catalog is incomplete: add a Type, add its Material, open it, add a Variant, then "Добавить поставку".
- An entity is in the wrong place: the user reassigns it from its page — a Variant to another Material, a Material to another Type — without deleting anything.
- The entity is no longer needed and unreferenced: the user deletes it from the list or its page, after confirming.
- The entity is referenced by supplies, production, or products: deletion hides it; restore brings it back.
- Creating an entity whose name is held by a hidden entity is rejected with a message that points at the hidden entity; the user restores it (via the hidden toggle) or renames it and creates the new entity.
- A variant has historical usage: its unit is locked; changing it requires creating a different variant.
- A Variant has no supplies: its card shows zero stock and no last supply date; "Добавить поставку" is the way to add one.
- A Variant has no active Supplies: its page shows an empty Supplies section, and "Добавить поставку" starts the first one. If all its Supplies are hidden, the section stays empty; those Supplies remain reachable from the Supplies page.
- Two Variants are hard to tell apart by name: their photos on the Variant cards help the user recognize the right one in the Variants list and on a Material's page.
- A Variant has no photo: its cards show no image area, and the user can add a photo while editing it.
- The user provides a photo while creating a Variant: it is applied on save. If it cannot be applied, the Variant still exists and the user retries from its page.
- The user has the image as a link, not a file: they paste the link; the application downloads the image and applies it as the photo under the same type and size rules as a file.
- A link cannot be downloaded or does not point to a supported image: the photo is not applied and the problem is reported on the page; the user can retry with another link or save the image and provide it as a file.
- The user changes or removes a photo but leaves without saving: the original photo stays.
- A Variant is hidden: its page still allows photo changes along with rename and restore.
- A card has many children: it shows a summary rather than every name.
- Optional fields are left empty: Type and Material descriptions may stay empty.

## Out of scope

- Creating, editing, correcting, or deleting Supplies; stock correction. Starting supply creation is covered by supply creation.
- Supplier management.
- Products.
- Viewing material consumption or usage history.
- Stock display beyond a Variant's total and last supply date.
- Photos on Material Types or Materials.
- Displaying a Variant photo during supply creation; that is covered by the supply creation flow.
- Photo preview before saving.
