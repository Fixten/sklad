# Настройки

## Purpose

The user sets the hourly labor cost used to calculate the cost of future Product Items and Product Items that are still in stock. Sold Product Items keep their historical cost.

Labor cost is calculated as actual production work hours multiplied by the configured hourly labor cost.

## User flow

1. The user opens "Настройки" from navigation.
2. The page shows the current hourly labor cost.
3. The user changes the value and saves it.
4. The page confirms the saved value.

## Behavior

### Page

- The page title is "Настройки".
- The page currently contains only the hourly labor cost setting. It is presented simply so more settings sections can be added later.
- While loading the current value, the page shows a loading state until the value is ready.
- The labor cost field is labeled "Стоимость часа работы" and shown with the "руб./час" unit.

### Viewing and editing

- The field shows the current hourly labor cost as a whole number of rubles per hour.
- When no value has been configured before, the field shows `0`.
- The user edits the value and saves it with the "Сохранить" button.
- While saving, the save button shows a pending state and the user cannot start another save.
- After a successful save, the page shows the saved value and a "Сохранено" toast.

### Validation

- The value is required.
- The value must be a whole number of rubles per hour.
- The value must be zero or greater.
- Fractional, negative, and otherwise invalid values are not saved. The field shows an error explaining the problem.

### Save failure

- If saving fails, the entered value stays in the field.
- The page shows an error message.
- The previously saved value remains in effect until a save succeeds.

## Important cases

- The setting has never been changed before: the page shows `0` руб./час.
- The user enters a valid whole number: the value is saved and shown after reload or returning to the page.
- The user leaves the field empty, enters a negative number, or enters a fractional value: the page shows a field error and does not save.
- Saving fails because of a request error: the entered value remains visible, an error is shown, and the user can try again.
- The user opens Settings again later: the last successfully saved value is shown.

## Accessibility

- Keyboard and focus interaction are required for viewing, editing, and saving the setting.
- Screen-reader-specific support is not required.

## Out of scope

- Labor-rate history.
- Product Item cost recalculation UI.
- Displaying Product Item costs.
- Other application settings.
- Authentication and roles.
- Hourly labor cost formats other than whole rubles per hour.