# Sklad — Technical Architecture Index

Technical architecture for Sklad, split by concern. This doc is binding technical requirements and
constraints. Start with `overview.md`, then use the tables below to find the file for your task.

## Files

| File                | Was chapter | Covers                                                                               |
| ------------------- | ----------- | ------------------------------------------------------------------------------------ |
| `overview.md`       | 1–3         | Purpose, system overview, technology stack                                           |
| `backend.md`        | 4–6         | Monorepo, modular Express application, feature boundaries, service dependencies      |
| `domain.md`         | 7–11        | Domain/data model, inventory, material consumption, status history, cost calculation |
| `data-integrity.md` | 12–13       | Transactions and deletion policy                                                     |
| `api.md`            | 14          | REST API organization, binary photo resources, business operations                   |
| `frontend.md`       | 15          | React SPA feature organization and validation responsibility                         |
| `configuration.md`  | 16, 16.1    | Environment variables, feature flags                                                 |
| `deployment.md`     | 17–18       | Docker Compose deployment, database and photo backups                                |
| `principles.md`     | 19–21       | Extensibility principles, architectural decisions, architectural guidelines          |

## Concepts

| Concept                                                          | File                |
| ---------------------------------------------------------------- | ------------------- |
| System components, local network deployment scope                | `overview.md`       |
| Technology stack                                                 | `overview.md`       |
| Monorepo and shared packages                                     | `backend.md`        |
| Feature structure: schema / repository / service / router        | `backend.md`        |
| Table ownership, service dependency direction                    | `backend.md`        |
| Photo file ownership                                             | `backend.md`        |
| Backend modules by business capability                           | `backend.md`        |
| Material and product domains                                     | `domain.md`         |
| Derived material and product inventory                           | `domain.md`         |
| Material consumption, status history, cost calculation           | `domain.md`         |
| Transactions, single- vs cross-feature operations                | `data-integrity.md` |
| Hard delete vs soft delete                                       | `data-integrity.md` |
| REST API, binary photo endpoints, shared API contracts           | `api.md`            |
| Frontend feature organization, client-side validation            | `frontend.md`       |
| Environment variables, feature flags, OpenAPI gating             | `configuration.md`  |
| Docker Compose, database and photo backups                       | `deployment.md`     |
| Extensibility principles, architectural decisions and guidelines | `principles.md`     |
