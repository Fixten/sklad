# Deployment and Data Safety

## Deployment

Production runs on a home server within the local network.

Docker Compose coordinates the application services:

```text
Docker Compose
│
├── Frontend container
│
└── Backend container
       │
       ├── SQLite database
       └── Photo storage volume
```

The application is not intended to be publicly accessible.

Authentication is therefore outside the current implementation scope.

The architecture should nevertheless keep the API/application boundary clean enough that authentication can be added later without redesigning the domain modules.

---

## Database and Data Safety

SQLite is the persistent application database and is stored on the host/server rather than committed to source control.

The database file is excluded from Git.

Because the application contains operational and historical business data, database protection is considered an infrastructure requirement.

The deployment should provide:

- regular automated database backups
- backups stored separately from the active database
- retention of multiple backup versions
- a documented restore procedure
- protection against accidental deletion/corruption of the active database

SQLite backups should be performed using a mechanism appropriate for SQLite's transactional behavior rather than simply copying the database file while it may be actively written.

Photo files live outside SQLite, so a database backup alone does not preserve them. The deployment backup must include the photo volume in the same backup set, and the restore procedure must restore both. Photos are business data, not a regenerable cache.

The backup strategy should be designed so that application development, migrations, or accidental data corruption do not result in irreversible loss of business data.

A backup is only considered useful if the restore process is known to work, so restoration should be tested periodically.
