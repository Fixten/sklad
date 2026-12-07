import DbSingleton from "@/db/index.js";
import { applyMigrations } from "@/db/migrate.js";

function migrateDev(): void {
  applyMigrations(DbSingleton.init());
}

migrateDev();
