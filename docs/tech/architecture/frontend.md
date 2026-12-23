# Frontend Architecture

The frontend is a React SPA built with Vite and TypeScript.

It uses the same feature-oriented organization as the backend.

Frontend features are responsible for:

- pages and workflows
- feature-specific UI
- forms
- API interaction
- client-side state
- presentation and user feedback

Shared UI primitives are provided by shadcn/ui.

The frontend should not be treated as the source of truth for business rules.

Client-side validation improves usability, but all important business rules must be validated and enforced by the backend.

Form state, client validation, submission, and workflow failure handling have separate owners with one explicit path from field input to submission. Forms are built from reusable controls that also work outside a form, while client-side validation remains a usability layer rather than a business-rule source of truth.

A form may offer an alternative input that derives the value submitted in an existing field — for example, a price per unit that derives the total purchase price. That derivation belongs to the form's input layer: it adds no field to the API contract and leaves backend validation, persistence, and cost calculation unchanged.
