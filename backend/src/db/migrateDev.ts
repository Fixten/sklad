import DbSingleton from "@/db/index.js";
import { applyMigrations } from "@/db/migrate.js";
import { Logger } from "@/utils/logger.js";

function migrateDev(): void {
  const applied = applyMigrations(DbSingleton.init());

  Logger.log(
    applied
      ? "Migrations applied successfully"
      : "No pending migrations; database is up to date",
  );
}

migrateDev();
