import { SQLiteTable } from "drizzle-orm/sqlite-core";

import { WithDb } from "../WithDb.js";

import type { Db } from "../index.js";
import type { IndexColumn } from "drizzle-orm/sqlite-core";

export default function insertOnConflictDoNothingInDb<
  TSchema extends Record<string, unknown>,
  T extends SQLiteTable,
>(
  dbClient: Db<TSchema>["client"],
  schema: T,
  document: T["$inferInsert"],
  target?: IndexColumn | IndexColumn[],
) {
  const query = dbClient.insert(schema).values(document);
  const result = (target
    ? query.onConflictDoNothing({ target })
    : query.onConflictDoNothing()
  )
    .returning()
    .all() as unknown as WithDb<T["$inferSelect"]>[];
  return result[0] ?? null;
}
