# Epic 3 — Manage Products

## Goal

Allow the user to define and maintain the product catalog: what the business makes, its recipe, and its instructions.

## Scope

A Product is the catalog definition of a product.

A Product contains:

- Name
- Description
- Production instructions
- Required Material Variants and default quantities
- Expected production work hours
- Development work hours
- Drawing description

Each required Material Variant occurs once in a Product.

The Product references an exact Material Variant. If a product needs a different variant, the user can duplicate the Product and change the required variant.

The user can create, view, edit, duplicate, and delete Products. Deleting a Product referenced by Units archives it instead of removing it, and archived Products can be restored.

Changes to a Product affect future Units only. Existing Units are not changed by later Product edits.

A Product can exist with no Units.

## Enables

This epic establishes the product catalog required for creating physical Units.

## User Stories

- **Maintain Products**
  - Create Product
  - View Products (list with search, stock, and archive filter)
  - View Product page with recipe, instructions, and fields
  - Edit Product
  - Duplicate (copy) Product
  - Delete Product (permanent when it has no Units)
  - Archive and restore Product
  - Product contains Material Variants with default quantities (material rows)
  - Each Material Variant occurs once in a Product
  - Material row quantity follows the Material Variant's unit
  - Square-meter material rows accept length and width as an input aid
  - Appropriate relationship/deletion constraints
