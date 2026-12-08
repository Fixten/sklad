import { inArray } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { reservedDetailsSchema } from "./reservedDetails.schema.js";

import type { TransactionClient } from "@/db/transaction.js";

export class ReservedDetailsRepository {
  static getSingleton = createSingleton(() => new ReservedDetailsRepository());

  private schema = reservedDetailsSchema;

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
