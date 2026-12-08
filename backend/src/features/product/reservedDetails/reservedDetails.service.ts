import { createSingleton } from "@/utils/createSingleton.js";

import { ReservedDetailsRepository } from "./reservedDetails.repository.js";

import type { TransactionClient } from "@/db/transaction.js";

export default class ReservedDetailsService {
  static getSingleton = createSingleton(
    () => new ReservedDetailsService(ReservedDetailsRepository.getSingleton()),
  );

  constructor(private repository: ReservedDetailsRepository) {}

  deleteForHistoryIds(historyIds: number[], tx?: TransactionClient): boolean {
    return this.repository.deleteForHistoryIds(historyIds, tx);
  }
}
