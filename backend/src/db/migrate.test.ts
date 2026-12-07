import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

import Sqlite from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import { ErrorMessages } from "@/constants/Errors.js";

import {
  applyMigrations,
  backupDatabase,
  getBackupsPath,
  hasPendingMigrations,
} from "./migrate.js";
import { getPreviousSeedSql } from "./migrationSeeds.js";
import schemas from "./schema/index.js";

const MIGRATIONS_TABLE = "__drizzle_migrations";

function createMigrationsTable(db: Sqlite.Database) {
  db.prepare(
    `CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at numeric
    )`,
  ).run();
}

function insertMigration(
  db: Sqlite.Database,
  createdAt: number,
  hash = "hash",
) {
  db.prepare(
    `INSERT INTO ${MIGRATIONS_TABLE} (hash, created_at) VALUES (?, ?)`,
  ).run(hash, createdAt);
}

const migrationsFolder = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);
const seededTables = [
  "material_types",
  "materials",
  "material_variants",
  "suppliers",
  "supplies",
  "product_templates",
  "product_items",
  "template_materials",
  "material_usages",
  "supply_consumptions",
  "settings",
] as const;

interface MigrationJournal {
  entries: { tag: string }[];
  [key: string]: unknown;
}

function readJournal(folder: string): MigrationJournal {
  return JSON.parse(
    readFileSync(join(folder, "meta/_journal.json"), "utf8"),
  ) as MigrationJournal;
}

function createMigrationsFolderBeforeLast(): string {
  const dir = mkdtempSync(join(tmpdir(), "migrate-validation-"));
  mkdirSync(join(dir, "meta"));

  const journal = readJournal(migrationsFolder);
  const entries = journal.entries.slice(0, -1);

  writeFileSync(
    join(dir, "meta/_journal.json"),
    JSON.stringify({ ...journal, entries }),
  );

  for (const entry of entries) {
    copyFileSync(
      join(migrationsFolder, `${entry.tag}.sql`),
      join(dir, `${entry.tag}.sql`),
    );
  }

  return dir;
}

function rowCounts(db: Sqlite.Database) {
  return Object.fromEntries(
    seededTables.map((table) => [
      table,
      (
        db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as {
          count: number;
        }
      ).count,
    ]),
  );
}

interface ForeignKey {
  child: string;
  from: string;
}

function foreignKeys(db: Sqlite.Database): ForeignKey[] {
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != ?",
    )
    .all(MIGRATIONS_TABLE) as { name: string }[];

  return tables.flatMap(({ name }) =>
    (db.pragma(`foreign_key_list(${name})`) as { from: string }[])
      .filter((key) => key.from)
      .map((key) => ({ child: name, from: key.from })),
  );
}

describe("migrate utilities", () => {
  const originalBackups = process.env.BACKUPS;
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "migrate-test-"));
  });

  afterEach(() => {
    if (originalBackups === undefined) delete process.env.BACKUPS;
    else process.env.BACKUPS = originalBackups;

    rmSync(tempDir, { recursive: true, force: true });
  });

  describe("getBackupsPath", () => {
    it("throws when BACKUPS is not set", () => {
      delete process.env.BACKUPS;
      expect(() => getBackupsPath()).toThrow(
        ErrorMessages.NO_BACKUPS_PATH_IN_ENV,
      );
    });

    it("returns BACKUPS verbatim when set", () => {
      const path = "/prod/backups";
      process.env.BACKUPS = path;
      expect(getBackupsPath()).toBe(path);
    });
  });

  describe("hasPendingMigrations", () => {
    it("returns true for a fresh database with no migrations table", () => {
      const db = new Sqlite(":memory:");
      expect(hasPendingMigrations(db)).toBe(true);
      db.close();
    });

    it("returns true when migrations table exists but is empty", () => {
      const db = new Sqlite(":memory:");
      createMigrationsTable(db);
      expect(hasPendingMigrations(db)).toBe(true);
      db.close();
    });

    it("returns true when last applied migration is older than journal migrations", () => {
      const db = new Sqlite(":memory:");
      createMigrationsTable(db);
      insertMigration(db, 0);
      expect(hasPendingMigrations(db)).toBe(true);
      db.close();
    });

    it("returns false when last applied migration is newer than all journal migrations", () => {
      const db = new Sqlite(":memory:");
      createMigrationsTable(db);
      insertMigration(db, Number.MAX_SAFE_INTEGER);
      expect(hasPendingMigrations(db)).toBe(false);
      db.close();
    });
  });

  describe("backupDatabase", () => {
    it("creates backups directory and writes a timestamped backup file", async () => {
      const db = new Sqlite(":memory:");
      db.prepare("CREATE TABLE t (id INTEGER PRIMARY KEY)").run();
      db.prepare("INSERT INTO t (id) VALUES (1)").run();

      const backupsDir = join(tempDir, "backups");
      const file = await backupDatabase(db, backupsDir, 5);

      expect(file).toContain(backupsDir);
      expect(file).toMatch(/db-.*\.sql$/);

      const backupDb = new Sqlite(file, { readonly: true });
      const row = backupDb
        .prepare(
          "SELECT count(*) as c FROM sqlite_master WHERE type = 'table' AND name = 't'",
        )
        .get() as { c: number };
      expect(row.c).toBe(1);
      const data = backupDb.prepare("SELECT id FROM t").get() as { id: number };
      expect(data.id).toBe(1);
      backupDb.close();
      db.close();
    });

    it("prunes backups keeping only the newest N", async () => {
      const db = new Sqlite(":memory:");
      const backupsDir = join(tempDir, "backups");

      await backupDatabase(db, backupsDir, 3);
      await new Promise((resolve) => setTimeout(resolve, 5));
      await backupDatabase(db, backupsDir, 3);
      await new Promise((resolve) => setTimeout(resolve, 5));
      await backupDatabase(db, backupsDir, 3);
      await new Promise((resolve) => setTimeout(resolve, 5));
      await backupDatabase(db, backupsDir, 3);

      const files = (
        await import("node:fs/promises").then((m) => m.readdir(backupsDir))
      )
        .filter((f) => f.endsWith(".sql"))
        .sort();
      expect(files.length).toBe(3);
      const all = (
        await import("node:fs/promises").then((m) => m.readdir(backupsDir))
      ).sort();
      const newest = all.filter((f) => f.endsWith(".sql")).reverse()[0]!;
      expect(files.includes(newest)).toBe(true);
      db.close();
    });

    it("does not prune non-backup files in the backups directory", async () => {
      const db = new Sqlite(":memory:");
      const backupsDir = join(tempDir, "backups");
      await import("node:fs/promises").then((m) =>
        m.mkdir(backupsDir, { recursive: true }),
      );
      await import("node:fs/promises").then((m) =>
        m.writeFile(join(backupsDir, "notes.txt"), "keep"),
      );
      await import("node:fs/promises").then((m) =>
        m.writeFile(join(backupsDir, "db-old.sql-wal"), "wal"),
      );

      await backupDatabase(db, backupsDir, 1);

      const files = await import("node:fs/promises").then((m) =>
        m.readdir(backupsDir),
      );
      expect(files).toContain("notes.txt");
      expect(files).toContain("db-old.sql-wal");
      expect(files.filter((f) => f.endsWith(".sql")).length).toBe(1);
      db.close();
    });

    it("copies photo files into a backup paired with the database copy", async () => {
      const db = new Sqlite(":memory:");
      const backupsDir = join(tempDir, "backups");
      const photosDir = join(tempDir, "photos");
      mkdirSync(photosDir, { recursive: true });
      writeFileSync(join(photosDir, "photo.png"), "image");

      const file = await backupDatabase(db, backupsDir, 5, photosDir);
      const stamp = basename(file, ".sql").replace(/^db-/u, "");
      const photoBackup = join(backupsDir, `photos-${stamp}`);

      expect(readdirSync(photoBackup)).toEqual(["photo.png"]);
      db.close();
    });

    it("prunes photo backups with the same retention as database backups", async () => {
      const db = new Sqlite(":memory:");
      const backupsDir = join(tempDir, "backups");
      const photosDir = join(tempDir, "photos");
      mkdirSync(photosDir, { recursive: true });

      for (let i = 0; i < 4; i += 1) {
        await backupDatabase(db, backupsDir, 2, photosDir);
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      const names = readdirSync(backupsDir);
      expect(names.filter((name) => name.endsWith(".sql"))).toHaveLength(2);
      const photoDirs = names
        .filter((name) => name.startsWith("photos-"))
        .sort();
      expect(photoDirs).toHaveLength(2);
      expect(readdirSync(join(backupsDir, photoDirs[1]!))).toEqual([]);
      db.close();
    });

    it("does not prune unrelated directories from the backups directory", async () => {
      const db = new Sqlite(":memory:");
      const backupsDir = join(tempDir, "backups");
      const photosDir = join(tempDir, "photos");
      mkdirSync(join(backupsDir, "notes"), { recursive: true });
      writeFileSync(join(backupsDir, "notes", "keep.txt"), "keep");

      await backupDatabase(db, backupsDir, 1, photosDir);

      expect(readdirSync(join(backupsDir, "notes"))).toEqual(["keep.txt"]);
      db.close();
    });
  });
});

describe("generated migrations", () => {
  it("applies the newest migration to a database with existing rows", () => {
    const dir = createMigrationsFolderBeforeLast();
    const db = new Sqlite(":memory:");

    try {
      const orm = drizzle(db, { schema: schemas });
      migrate(orm, { migrationsFolder: dir });
      db.exec(getPreviousSeedSql());

      const before = rowCounts(db);
      for (const table of seededTables) {
        expect(before[table]).toBeGreaterThan(0);
      }

      for (const key of foreignKeys(db)) {
        const { count } = db
          .prepare(
            `SELECT COUNT(*) AS count FROM \`${key.child}\` WHERE \`${key.from}\` IS NOT NULL`,
          )
          .get() as { count: number };
        expect(count).toBeGreaterThan(0);
      }

      expect(() => {
        applyMigrations(orm);
      }).not.toThrow();

      expect(rowCounts(db)).toEqual(before);
      expect(db.pragma("foreign_key_check")).toEqual([]);
      expect(db.pragma("foreign_keys", { simple: true })).toBe(1);
    } finally {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
