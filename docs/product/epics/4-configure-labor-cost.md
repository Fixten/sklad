# Epic 4 — Configure Labor Cost

## Goal

Allow the user to configure the hourly labor cost used for Product Item cost calculations.

## Scope

The application has one configured hourly labor cost.

The user can view and change this value through application settings. In the settings UI, the user enters the hourly labor cost as a whole number of rubles per hour.

The configured value is used together with actual production work hours when calculating Product Item cost.

Changes to the configured labor cost affect future Product Items and Product Items that are still in stock. Sold Product Items are not recalculated from later labor-cost changes.

## Enables

This provides the labor-cost input required when creating and calculating Product Items.

## User Stories

- **View labor cost**
  - View current hourly labor cost in settings
- **Update labor cost**
  - Change hourly labor cost and save it
- **Validation and save feedback**
  - Hourly labor cost is entered as whole rubles per hour
  - Negative, fractional, or missing value shows field error and is not saved
  - Successful save shows confirmation
  - Failed save preserves entered value and shows an error
- **Persisted default and availability**
  - Default hourly labor cost is 0 when not previously configured
  - Saved hourly labor cost remains available in settings after reload
