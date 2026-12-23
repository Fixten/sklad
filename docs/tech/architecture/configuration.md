# Configuration

Application configuration is provided through environment variables.

Configuration is intentionally kept simple.

Expected configuration includes items such as:

- database location
- photo storage location
- backend port
- frontend/backend runtime configuration

The configured labor cost is **not infrastructure configuration**. It is business data and therefore belongs in the database.

---

## Feature Flags

Feature flags turn application features on or off through configuration, without code changes.

### Purpose

- Disable functionality that is not needed in the current deployment.
- Disable functionality that is not finished yet, without removing or reverting its code.
- Change what the application exposes without a code change and redeploy of the source.

Feature flags are **not** a mechanism for gradual rollout, per-user targeting, or runtime toggling.
Those are not current requirements, and a flag system that does not need them should not model them.

### Configuration file

Flags live in a single committed file at the repository root: `features.config.json`.

```json
{
  "features": {
    "material": true,
    "supplier": false
  }
}
```

The file is separate from environment variables on purpose:

- Environment variables are **infrastructure and runtime** configuration (database path, ports,
  backend URL) and differ per environment, so they live in `.env` and are not committed.
- Feature flags are **application behaviour** configuration. They are part of the source, reviewed
  and versioned with it, so a build is reproducible from the repository alone.

A flag key is the name of the backend feature it controls.

### Default is enabled

**A feature that is not listed in the configuration is enabled.**

This makes the safe state the default one: adding a feature requires no configuration change, and a
missing, empty, or partially filled file cannot accidentally hide functionality.

To disable a feature, set its key to `false`:

```json
{
  "features": {
    "supplier": false
  }
}
```

Only a boolean value is honoured. A key with any other value type is ignored, and the feature is
treated as enabled.

### Scope

Flags are applied on both sides of the application.

- The backend registers a feature's router only when the feature is enabled. A disabled feature has
  no routes, so its endpoints answer `404 Not Found`.
- The frontend hides a disabled feature from navigation (header, Home menu) and does not register
  its route. The feature's pages and modules stay in the code, so enabling it again requires only a
  configuration change.
- A page that needs several features is shown only when all of them are enabled. A page may omit a
  section that shows another feature's data when that feature is disabled. A disabled feature is
  never enabled partially.
- Flags are not applied to database schemas, migrations, or services. A disabled feature's data stays
  in the database and becomes reachable again as soon as the feature is enabled.
- Infrastructure endpoints (health, root, API specification, documentation UI) are not gated.

### The API specification is never gated

The generated OpenAPI document always describes **all** endpoints, including those of disabled
features.

The specification is a contract document, not a description of one deployment. Gating it would make
the contract change depending on a configuration file, and documentation would describe endpoints
that may or may not exist. A reader of the specification sees the complete intended API surface,
whether or not a feature is currently enabled.

### Application of flags

Flags are applied when the application builds its route table at startup on the backend, and when
the frontend is built (the frontend bundles `features.config.json`). They are not re-read per request
or at runtime, so changing a flag requires restarting the backend and rebuilding the frontend image.
