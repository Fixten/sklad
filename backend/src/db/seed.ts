import Sqlite from "better-sqlite3";

import { getLatestSeedSql } from "./migrationSeeds.js";

export function seed(db: Sqlite.Database): void {
  const existing = db
    .prepare("SELECT id FROM material_variants WHERE id = 1")
    .get();

  if (existing) return;

  db.transaction(() => {
    db.exec(getLatestSeedSql());
  })();
}
