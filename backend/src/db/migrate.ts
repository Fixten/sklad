import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import Sqlite from "better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";

import { ErrorMessages } from "@/constants/Errors.js";
import { DbClient } from "@/db/index.js";

const migrationsFolder = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);

const MIGRATIONS_TABLE = "__drizzle_migrations";

const BACKUP_PATTERN = /^db-.*\.sql$/u;
const PHOTO_BACKUP_PATTERN = /^photos-.*$/u;

export function applyMigrations(db: DbClient): boolean {
  const client = (db as DbClient & { $client: Sqlite.Database }).$client;
  const pending = hasPendingMigrations(client);
  const enforced = client.pragma("foreign_keys", { simple: true }) === 1;

  client.pragma("foreign_keys = OFF");
  try {
    migrate(db, { migrationsFolder });

    const violations = client.pragma("foreign_key_check") as unknown[];
    if (violations.length > 0) {
      throw new Error(
        `Migrations left ${String(violations.length)} foreign key violation(s)`,
      );
    }
  } finally {
    client.pragma(`foreign_keys = ${enforced ? "ON" : "OFF"}`);
  }

  return pending;
}

/**
 * Mirrors the rule drizzle itself applies: a migration is pending when its
 * `folderMillis` is newer than the newest row in the migrations table.
 */
export function hasPendingMigrations(db: Sqlite.Database): boolean {
  const files = readMigrationFiles({ migrationsFolder });
  if (files.length === 0) return false;

  const table = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(MIGRATIONS_TABLE);
  if (!table) return true;

  const applied = db
    .prepare(`SELECT MAX(created_at) AS last FROM ${MIGRATIONS_TABLE}`)
    .get() as { last: number | null } | undefined;
  const lastApplied = applied?.last ?? null;

  return (
    lastApplied === null ||
    files.some((file) => file.folderMillis > lastApplied)
  );
}

function backupStamp(now: Date): string {
  return now.toISOString().replace(/[:.]/gu, "-");
}

function backupName(stamp: string): string {
  return `db-${stamp}.sql`;
}

function photoBackupName(stamp: string): string {
  return `photos-${stamp}`;
}

export function getBackupsPath(): string {
  const { BACKUPS } = process.env;
  if (!BACKUPS) throw new Error(ErrorMessages.NO_BACKUPS_PATH_IN_ENV);
  return BACKUPS;
}

async function pruneBackups(dir: string, keep: number): Promise<void> {
  const names = (await readdir(dir))
    .filter((name) => BACKUP_PATTERN.test(name))
    .sort()
    .reverse();

  await Promise.all(names.slice(keep).map((name) => rm(join(dir, name))));
}

async function prunePhotoBackups(dir: string, keep: number): Promise<void> {
  const names = (await readdir(dir, { withFileTypes: true }))
    .filter(
      (entry) => entry.isDirectory() && PHOTO_BACKUP_PATTERN.test(entry.name),
    )
    .map((entry) => entry.name)
    .sort()
    .reverse();

  await Promise.all(
    names
      .slice(keep)
      .map((name) => rm(join(dir, name), { recursive: true, force: true })),
  );
}

export async function backupDatabase(
  db: Sqlite.Database,
  dir: string,
  keep = 5,
  photosDir?: string,
): Promise<string> {
  await mkdir(dir, { recursive: true });
  const stamp = backupStamp(new Date());
  const file = join(dir, backupName(stamp));

  await db.backup(file);
  if (photosDir) {
    await mkdir(photosDir, { recursive: true });
    await cp(photosDir, join(dir, photoBackupName(stamp)), {
      recursive: true,
      force: true,
    });
  }
  await pruneBackups(dir, keep);
  await prunePhotoBackups(dir, keep);

  return file;
}
