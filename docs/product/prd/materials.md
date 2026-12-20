# Manage Materials

Materials are organized into the following hierarchy:

**Material Type → Material → Material Variant → Supply**

A Material Variant represents one specific version of a Material. A Supply represents a purchased quantity of a Material Variant.

Stock is represented by Supplies; Material Types, Materials, and Material Variants do not have independent stock quantities.

## Material Types

The user can create, view, edit, and delete Material Types when permitted by existing data relationships.

## Materials

A Material belongs to a Material Type.

A Material has a name and description.

The user can create, view, edit, and delete Materials when permitted by existing data relationships.

## Material Variants

A Material Variant belongs to a Material and distinguishes a specific version of that Material, such as a color.

A Material Variant may have a photo. The photo is optional. The user can add, view, replace, and remove the photo when creating or editing a Material Variant. The photo can be provided as a file or from a link to an image.

The user can create, view, edit, and delete Material Variants when permitted by existing data relationships.

When the user views a Material Variant, the Supplies recorded for that Variant are shown with their supplied and remaining quantities, unit purchase cost, supplier, description, link, and recording date. Hidden Supplies are not shown. The user can open a shown Supply to view or edit it, and can open the full Supplies view limited to that Variant.

## Supplies

A Supply represents a specific purchase of a Material Variant.

A Supply contains:

- Description.
- Unit.
- Quantity.
- Purchase price.
- Material Variant.
- Supplier.
- Supply URL, when applicable.

Supplier is a separate managed entity. The supplier information associated with a Supply is not required to be a separate customer or accounting record.

Supported units are:

- Pieces.
- Meters.
- Square meters.

A Material Variant uses one unit consistently. Unit conversion is not required.

The unit is selected when a Supply is created. The application calculates the unit purchase cost from the purchase price and quantity.

The user may enter the purchase price either as the total for the whole quantity or as the price for one unit (one piece, meter, or square meter). When the price per unit is entered, the application calculates the total purchase price from it and the quantity, using the resulting quantity for square-meter supplies. The price per unit is an input aid only: the Supply records the total purchase price, and the unit purchase cost remains calculated from that total and the quantity. This choice is available when creating a Supply and when editing one.

The user can create, view, edit, correct, and delete Supplies, including Supplies that have already been consumed by Units.

Correcting or deleting a Supply does not change the historical quantity consumed by Units. Units that used a deleted Supply remain unaffected.

## Square meter quantities

For a Material Variant whose unit is square meters, the user can describe a quantity with two dimensions: length and width in meters. The application calculates the quantity in square meters from these dimensions and uses that result wherever a quantity for the variant is entered — when recording or correcting a Supply and when setting a Product's required quantity.

The dimensions are an input aid only. The application does not keep them; only the resulting square-meter quantity is recorded.

The calculated quantity is rounded to three decimal places and follows the same quantity rules as any other square-meter quantity: it must be positive and cannot have more than three decimal places.

When the user edits a value that already has a saved square-meter quantity, that saved quantity is shown alongside empty dimension fields. The saved quantity is not editable directly. If the user leaves the dimensions empty, the saved quantity stays unchanged; entering both dimensions replaces it. A partially filled pair does not replace the saved quantity.

## Stock

Available stock for a Material Variant is the sum of the remaining quantities of its Supplies.

The user must not edit Material stock directly. Stock changes through new, edited, or corrected Supply quantities and through material consumption during Unit production.
