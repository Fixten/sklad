import Sqlite from "better-sqlite3";

import DbSingleton, { type DbClient } from "@/db/index.js";
import { applyMigrations } from "@/db/migrate.js";
import { seed } from "@/db/seed.js";

function seedDev(): void {
  const db = DbSingleton.init();
  const client = (db as DbClient & { $client: Sqlite.Database }).$client;

  try {
    applyMigrations(db);

    const { count } = client
      .prepare("SELECT COUNT(*) AS count FROM material_variants")
      .get() as { count: number };

    if (count > 0) {
      throw new Error(
        "Development database already has data; refusing to seed",
      );
    }

    seed(client);
  } finally {
    DbSingleton.close();
  }
}

seedDev();
