import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const drizzleDir = resolve(import.meta.dirname, "../../drizzle");
const seedsDir = join(drizzleDir, "seeds");
const journalPath = join(drizzleDir, "meta/_journal.json");

interface MigrationJournal {
  entries: { tag: string }[];
}

function readJournal(): MigrationJournal {
  return JSON.parse(readFileSync(journalPath, "utf8")) as MigrationJournal;
}

function seedFrom(startIndex: number): string {
  const entries = readJournal().entries;

  for (let index = startIndex; index >= 0; index -= 1) {
    const entry = entries[index];
    if (!entry) continue;

    const file = join(seedsDir, `${entry.tag}.sql`);
    if (existsSync(file)) return readFileSync(file, "utf8");
  }

  throw new Error("No migration seed found");
}

export function getLatestSeedSql(): string {
  return seedFrom(readJournal().entries.length - 1);
}

export function getPreviousSeedSql(): string {
  return seedFrom(readJournal().entries.length - 2);
}
