import { createSingleton } from "@/utils/createSingleton.js";

import { RepairDetailsRepository } from "./repairDetails.repository.js";

import type { TransactionClient } from "@/db/transaction.js";

export default class RepairDetailsService {
  static getSingleton = createSingleton(
    () => new RepairDetailsService(RepairDetailsRepository.getSingleton()),
  );

  constructor(private repository: RepairDetailsRepository) {}

  deleteForHistoryIds(historyIds: number[], tx?: TransactionClient): boolean {
    return this.repository.deleteForHistoryIds(historyIds, tx);
  }
}
