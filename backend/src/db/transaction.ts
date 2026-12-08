import singleton from "./index.js";

import type { Db } from "./index.js";

export type TransactionClient = Db<Record<string, unknown>>["client"];

export function transaction<T>(
  operation: (tx: TransactionClient) => T,
  client: TransactionClient = singleton.client,
): T {
  return client.transaction(operation, { behavior: "immediate" });
}
