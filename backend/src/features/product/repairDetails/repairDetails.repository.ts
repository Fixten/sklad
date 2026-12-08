import { inArray } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { repairDetailsSchema } from "./repairDetails.schema.js";

import type { TransactionClient } from "@/db/transaction.js";

export class RepairDetailsRepository {
  static getSingleton = createSingleton(() => new RepairDetailsRepository());

  private schema = repairDetailsSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  deleteForHistoryIds(historyIds: number[], tx?: TransactionClient): boolean {
    if (historyIds.length === 0) return true;
    return (
      (tx ?? this.db.client)
        .delete(this.schema)
        .where(inArray(this.schema.status_history_id, historyIds))
        .run().changes >= 0
    );
  }
}
