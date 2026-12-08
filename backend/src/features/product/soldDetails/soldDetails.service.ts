import { createSingleton } from "@/utils/createSingleton.js";

import { SoldDetailsRepository } from "./soldDetails.repository.js";

import type { TransactionClient } from "@/db/transaction.js";

export default class SoldDetailsService {
  static getSingleton = createSingleton(
    () => new SoldDetailsService(SoldDetailsRepository.getSingleton()),
  );

  constructor(private repository: SoldDetailsRepository) {}

  deleteForHistoryIds(historyIds: number[], tx?: TransactionClient): boolean {
    return this.repository.deleteForHistoryIds(historyIds, tx);
  }
}
