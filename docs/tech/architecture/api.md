# API Architecture

The backend exposes a REST API consumed by the frontend application.

The API is organized around application resources and operations rather than directly exposing database tables.

Simple CRUD resources can use conventional REST operations.

## Binary Resources

A Material Variant photo is a binary sub-resource, not part of the variant's JSON representation:

```text
PUT    /api/material-variant/photo/{id}
GET    /api/material-variant/photo/{id}
DELETE /api/material-variant/photo/{id}
```

`PUT` takes the image bytes as the raw request body, with the request `Content-Type` naming the image type. `GET` returns those bytes with the same type and answers `404 Item was not found` when there is no photo. JSON responses carry only a presence flag, keeping list and detail responses text-only. No multipart parsing or base64 encoding is introduced.

Upload is a separate step after variant creation: creation stays a plain JSON request, and a skipped or failed upload leaves a valid variant without a photo. Transport constraints are validated at the API boundary (see `docs/tech/data modeling.md` §34). The endpoints live on the Material Variant router, so the existing `materialVariant` feature flag gates them with the rest of the feature.

## Business Operations and Contracts

Business operations that involve multiple entities should be represented as explicit application operations where appropriate.

For example, production is conceptually different from simply inserting a Product Item because it may involve:

- selecting a Product Template
- selecting Supplies
- consuming material
- calculating cost
- creating consumption records
- creating Product Items

The API should therefore model such operations around their business meaning rather than forcing every operation into generic CRUD.

API contracts should eventually be shared between frontend and backend through a dedicated shared package.
