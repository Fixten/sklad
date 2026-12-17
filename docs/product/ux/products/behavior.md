# Products and Units

## Purpose

The user maintains the product catalog and records the physical products the business makes or already owns. A **Product** is the reusable definition of a product («Полка сосновая»); a **Unit** is one physical product of that Product («экземпляр»). The user thinks and works in Products: stock, recipe, and production all live on the Product. A one-off piece is simply a Product with one Unit.

## User flow

1. The user opens «Изделия». The list shows Products with their stock.
2. The user opens a Product, or creates one with «Добавить изделие».
3. On the Product page the user sees the recipe, instructions, and Units, and can choose «Сделать».
4. «Сделать» asks for the quantity, material rows, Supplies when the user overrides them, hours, additional cost, and notes. Saving creates Units and reduces material stock.
5. The Unit form also offers recording an already existing Unit: switching from «Произвести» to «Записать существующее» asks for the same material rows, hours, additional cost, notes, and modifications. Saving records the Unit without consuming stock and without a calculated cost.
6. A new Product is created from the list with «Добавить изделие»; the Unit form requires an existing Product.
7. The user edits the Product's recipe (which affects future Units only), duplicates it, or deletes/archives it.

## Behavior

### Products list

- The list shows Products as cards. A card opens its Product page.
- A card shows the name, the description, a summary of the required Material Variants, the expected production hours, and the stock: «В наличии: N».
- The material summary lists the first three Material Variant names, followed by «и ещё N» when there are more. A Product with no Material Variants shows no summary.
- Expected production hours show «не указано» when absent.
- The search box filters cards by the Product's name and description, and by the names of its Material Variants, their Materials, and their Types. It does not create anything.
- While loading, the list shows a loading state.
- If the list fails to load, it shows «Не удалось загрузить данные».
- The list offers «Добавить изделие». When no Products exist, it shows «Изделий пока нет» with the same action.
- When search or filters leave no matches, it shows «Ничего не найдено».
- «Показать архивные» adds archived Products to the list; it does not hide active ones. Archived Products are marked «Архив».

### Product page

- The page is the home of one Product: it shows the name, stock («В наличии: N»), description, production instructions, drawing description, expected production hours, development hours, Material Variants, and Units.
- Each Material Variant row shows its name, with its Material as context, and its quantity with the Material Variant's unit.
- Development hours are shown with a note that they are informational and are not included in Unit cost.
- Absent expected production or development hours show «не указано».
- A Product with no Material Variants shows that none have been added and offers «Добавить материал» in the editor.
- A visible Product offers «Сделать», «Редактировать», «Дублировать», and «Удалить».
- The Units section lists the Product's Units, newest first, each with its date, origin, status, and cost when calculated. A Unit opens its own view.
- An archived Product offers only «Переименовать» and «Восстановить»; its Units stay visible and readable but no new Units can be created.
- If a Product URL is unknown or the Product has been permanently deleted, the page shows «Запись не найдена».

### Product fields

- «Название» is required and must be unique among all Products, including archived ones.
- «Описание», «Инструкция», and «Рисунок» are optional text.
- «Ожидаемые часы производства» and «Часы разработки» are optional. When filled, they accept up to three decimal places and cannot be negative. Zero is allowed. Clearing a field makes the hours absent.
- «Материалы» is optional. A Product may be saved with no Material Variants.

### Material Variants in a Product

- The «Материалы» section contains rows labeled «Вариант» and «Количество». «Добавить материал» adds a row; each row can be removed.
- The user chooses from active Material Variants. Hidden Material Variants are not offered for new rows.
- A Material Variant appears at most once in a Product; one already used in another row is not offered again.
- An active Material Variant remains selectable when its Material or Type is hidden. Restoring that variant does not restore its hidden parents.
- The unit is never entered. Once a Material Variant is chosen, the quantity shows that Material Variant's unit: «шт», «м», or «м²».
- Pieces take whole numbers. Meters and square meters take up to three decimal places.
- The quantity must be greater than zero.
- For a square-meter variant, the quantity field is replaced by two dimension fields, «Длина» and «Ширина», in meters. Each must be positive with up to three decimal places.
- When both dimensions are filled, the application shows the resulting quantity in m² as read-only context, rounded to three decimal places; that is the row's quantity. Filling only one dimension blocks saving and points at the missing one.
- On an existing row, the saved quantity is shown read-only beside empty dimension fields. Empty dimensions keep it unchanged; filling both replaces it. Dimensions are input context only and are not stored.
- A half-filled row blocks saving and is not silently dropped.
- If a Material Variant is hidden after being added, its existing row stays visible by name and is marked «Скрыто».
- Saving the Product is rejected while a hidden Material Variant row remains, even when the user changes only another field. The row must be removed or the Material Variant restored before saving. An archived Product's name-only rename does not send materials and remains allowed.

### Creating a Product

- The user adds a Product from the list with «Добавить изделие».
- The form asks for the fields listed above. Only the name is required; the Product can be saved with no Material Variants and no Units.
- Saving shows «Изделие создано» and opens the new Product's page.

### Editing a Product

- Editing happens on the Product's page, not in the list.
- The user can change any field and the Material Variants.
- Changes affect future Units only. Existing Units keep their own values and are not changed by later Product edits.
- Saving with missing or invalid values shows the problem on the form and does not save. The entered values stay.
- Saving shows «Изделие сохранено», and the page shows the saved values.

### Duplicating a Product

- «Дублировать» is available from a visible Product's card and from its page. Archived Products cannot be duplicated.
- It opens the create form prefilled with all of the source Product's values, including its Material Variant rows. A square-meter row carries the source quantity as the current value with empty dimension fields. The name is the source name followed by « (копия)».
- Nothing is created until the user saves.
- Saving creates a new Product with no Units, shows «Изделие создано», and opens its page. The copy and its source are independent afterwards.

### Deleting and archiving a Product

- A delete action is available on the card in the list and on the Product's page.
- The user confirms before deleting. The confirmation explains that a Product with recorded Units will be archived, not deleted. Cancelling leaves the Product unchanged.
- A Product with no Units is permanently deleted.
- A Product with Units is archived: it disappears from the default list and from Product pickers, and is shown again with «Показать архивные», marked «Архив».
- After confirming, the user sees a single «Удалено» message and returns to the list.
- Archived Products can be restored from the list or the Product page.
- If deletion fails, it shows «Не удалось удалить изделие».

### Archived Products

- An archived Product's current name stays reserved. Creating or renaming a Product to that name is rejected with «Имя занято архивным изделием. Восстановите его или выберите другое имя.»
- An archived Product's page offers rename and restore only. It cannot be given new Material Variants, duplicated, or used to create Units.
- Renaming an archived Product frees its old name and shows «Изделие сохранено».
- Restoring makes the Product normal again and shows «Восстановлено». If restoring fails, it shows «Не удалось восстановить изделие».

### Making Units

- «Сделать» starts from a Product, or from the list by picking a Product first. No Product can be created here; when none exists, the form points the user to «Добавить изделие» on the list.
- The user enters a quantity between 1 and 100, default 1.
- The Product's Material Variant rows load as defaults. Each row's actual quantity is editable; zero is allowed; negative values are not. Pieces are whole numbers, meters allow up to three decimal places, and each row keeps the unit of its Material Variant. Square-meter rows accept the length and width input aid.
- The user cannot add, remove, or replace material rows here; they come from the Product.
- Actual production hours default to the Product's expected hours, are editable, cannot be negative, and allow up to three decimal places. Additional cost defaults to zero and cannot be negative. Notes and modifications are optional.
- The production instructions are available inside the form without leaving it.
- For each material row, the form proposes the Supplies to consume, oldest recorded Supply first: it fills from one Supply's remaining quantity, then continues with the next.
- The proposal is shown on the row. The user can change the chosen Supplies and their order before saving. Only active Supplies of that row's Material Variant can be chosen; a Supply cannot be repeated in one row.
- The user chooses which Supplies are used, not how much each gives; allocation quantities are determined by the application.
- There is no unselected state: every row with a positive quantity has a concrete Supply selection, proposed or chosen, and saving always records it.
- If the available or selected Supplies cannot cover a row for the whole quantity, nothing is created. The user sees a clear insufficient-material message and the entered values stay.
- A zero-quantity row consumes nothing but is still recorded on each Unit.
- Saving creates the requested number of independent Units, records the consumption of each Supply, reduces their remaining stock, and gives each Unit the initial `In stock` status and its calculated cost.
- After success, creating one Unit opens its view; creating several returns to the Product page with a confirmation of how many Units were created, and the stock and Units list are updated.

### Adding an existing Unit

- Recording an existing Unit is a secondary mode inside the Unit form opened with «Сделать», selected with the «Записать существующее» switch; it is not a separate action on the Product page. The Product must already exist.
- The user records the same material rows with their actual quantities, actual production hours, additional cost, notes, and modifications as for a produced Unit.
- Each row keeps the Material Variant of its Product row; the user can change only the actual quantity. Pieces are whole numbers, meters allow up to three decimal places, and each row keeps the unit of its Material Variant. Square-meter rows accept the length and width input aid.
- Hours cannot be negative and allow up to three decimal places. Additional cost cannot be negative. Notes and modifications are optional.
- There is no Supply selection, no consumption, and no change to material stock.
- No product cost is calculated or shown for this Unit.
- Saving creates one Unit with the initial `In stock` status and opens its view.

### Unit view

- The page shows the Product, creation date, origin, status, material rows with their actual quantities and units, actual production hours, additional cost, notes, and modifications.
- Each material row of a produced Unit shows the Supplies it consumed and how much came from each, so the user can see which material batch the Unit was made from. A recorded existing Unit shows no Supplies.
- The status is `In stock` and is read-only here. Status changes belong to a later flow.
- A produced Unit shows material cost, labor cost, additional cost, and the total. These are derived from the recorded inputs, not stored as a separate value.
- A recorded existing Unit shows the same recorded inputs but no calculated product cost: cost is shown as not calculated, never as zero.
- An unknown or deleted Unit shows «Запись не найдена».

### Editing a Unit

- The Product and the produce/record-existing origin are fixed at creation. There is no conversion between modes, and material rows cannot be added, removed, or replaced.
- For both origins the user can change actual quantities, hours, additional cost, notes, and modifications.
- For a produced Unit the user can also change the selected Supplies and their order. Previously consumed quantities are treated as returned, then allocated again in the new order, so remaining stock is adjusted as part of the same operation. If the new selection is insufficient, the Unit stays unchanged.
- For a recorded existing Unit, editing never adds Supplies or consumptions and never changes stock.
- Cost-driving edits are rejected for a `Sold` Unit, even though status changes are not part of this flow.
- A validation or save failure does not change the Unit and keeps the entered values.

### Deleting a Unit

- Delete is available from the Units list and the Unit view and asks for confirmation first. The confirmation explains that the record is permanently removed and is meant for Units entered by mistake. Cancelling leaves the Unit unchanged.
- Deleting removes the Unit's material rows, consumptions, and status history. For a produced Unit, removing its consumptions returns that material to the remaining stock; a recorded existing Unit has nothing to return.
- After success the user is back on the Product page. A failure shows «Не удалось удалить экземпляр».

### Validation and save messages

- Missing or invalid values and server rejections do not save; the entered values stay.
- Missing name: «Укажите название».
- Name held by an active Product: «Такое имя уже занято.»
- Name held by an archived Product: «Имя занято архивным изделием. Восстановите его или выберите другое имя.»
- Hidden Material Variant on save: «Скрыто, восстановите, чтобы продолжить.»; the row remains visible and is marked «Скрыто».
- Duplicate Material Variant rejected by the server: «Этот вариант уже добавлен.»
- Missing or non-positive quantity: «Укажите количество».
- Fractional piece quantity: «Количество в штуках должно быть целым».
- Meter or square-meter quantity, or hours with more than three decimal places: «Не больше трёх знаков после запятой».
- Negative hours: «Часы не могут быть отрицательными».
- Quantity outside 1–100 in production: «Количество должно быть от 1 до 100».
- Other save failure: «Не удалось сохранить».

## Important cases

- A one-off product: the user creates the Product first, then records its only Unit. It behaves like any other Product, with one Unit.
- A similar product: the user duplicates a Product, changes what differs, and saves; the source is unchanged.
- No Product exists yet: the user creates one from the Products list, then returns to record the Unit.
- No active Supply exists for a required Material Variant: a produced Unit cannot be saved until such a Supply is recorded; recording an existing Unit remains possible because it needs no Supplies.
- A Supply was hidden or soft-deleted: it is not offered for new production or reallocation. Consumptions already recorded against it stay valid.
- One Supply is shared across several material rows or a whole quantity: each allocation counts against the same remaining stock.
- The same Supply is selected twice in one row, or a Supply of a different Material Variant is selected: the Unit is not saved.
- A zero-quantity row stays recorded with no consumption.
- The Product is edited later: existing Units keep the values they were created with.
- A Material Variant is later hidden: its recipe row stays visible by name and marked «Скрыто». The Product cannot be saved and Units cannot be made until the row is removed or the Material Variant restored.
- A name is held by an archived Product: the user restores it or renames it to free the old name, then reuses that name.
- A square-meter row has only one dimension filled: saving is blocked and the missing dimension is pointed out.
- The production quantity is below 1 or above 100: it is rejected.

## Out of scope

- Status changes, sale, repair, and reservation details (Epic 7). Only the initial `In stock` status is created here.
- Automatic cost recalculation when Supply costs or the labor rate change later, and the historical cost snapshot for sold Units (Epic 7/8).
- Managing Supplies, the material catalog, or the labor cost setting — each is its own flow.
- Drawing files and images. Only the drawing description is in scope.
- Product and Unit version history.
