# Architecture Overview

## Purpose

This document defines the high-level technical architecture of Sklad and provides the foundation for detailed technical planning of individual application modules.

It defines:

- system components and their responsibilities
- application and module boundaries
- communication between frontend and backend
- high-level domain/data concepts
- persistence approach
- configuration and deployment
- data integrity and backup strategy
- architectural principles and decisions

Detailed database schemas, API endpoints, UI implementation, and individual module designs are defined separately.

---

## System Overview

Sklad is a single-business web application designed to run on a private home server within a local network.

The system consists of:

- React frontend SPA
- Node.js backend REST API
- SQLite database
- Photo file storage on a persistent Docker volume

Production runs using Docker Compose, with frontend and backend running in separate containers.

```text
                    Local Network
                         │
                         ▼
              ┌─────────────────────┐
              │     Web Browser     │
              │ React + Vite + TS   │
              └──────────┬──────────┘
                         │ HTTP
                         ▼
              ┌─────────────────────┐
              │     Backend API     │
              │ Node.js             │
              │ Express + TS        │
              └──────────┬──────────┘
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
  ┌─────────────────────┐ ┌─────────────────────┐
  │       SQLite        │ │   Photo storage     │
  │       Drizzle       │ │ Docker volume       │
  └─────────────────────┘ └─────────────────────┘
```

The system is intentionally simple and does not currently require:

- authentication
- user accounts
- roles/permissions
- public internet access
- distributed services
- external application integrations

The architecture should nevertheless avoid decisions that would make these capabilities unnecessarily difficult to introduce later.

---

## Technology Stack

| Area                  | Technology     |
| --------------------- | -------------- |
| Language              | TypeScript     |
| Runtime               | Node.js        |
| Package management    | pnpm           |
| Repository            | pnpm monorepo  |
| Backend               | Express        |
| Backend API           | REST           |
| Frontend              | React          |
| Frontend build        | Vite           |
| Frontend UI           | shadcn/ui      |
| Database              | SQLite         |
| Database access       | Drizzle        |
| Production            | Docker         |
| Service orchestration | Docker Compose |

Environment variables are sufficient for application and infrastructure configuration at the current stage.

Feature flags are the only other configuration source, and they cover feature enablement only — see [Feature Flags](configuration.md#feature-flags).

No dedicated configuration service or configuration management system is required.
