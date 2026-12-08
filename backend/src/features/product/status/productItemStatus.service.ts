import { transaction } from "@/db/transaction.js";
import { createSingleton } from "@/utils/createSingleton.js";

import RepairDetailsService from "../repairDetails/repairDetails.service.js";
import ReservedDetailsService from "../reservedDetails/reservedDetails.service.js";
import SoldDetailsService from "../soldDetails/soldDetails.service.js";

import { ProductItemStatusRepository } from "./productItemStatus.repository.js";

import type { ProductItemStatusSchema } from "./productItemStatus.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export default class ProductItemStatusService {
  static getSingleton = createSingleton(
    () =>
      new ProductItemStatusService(
        ProductItemStatusRepository.getSingleton(),
        SoldDetailsService.getSingleton(),
        RepairDetailsService.getSingleton(),
        ReservedDetailsService.getSingleton(),
      ),
  );

  constructor(
    private repository: ProductItemStatusRepository,
    private soldDetails: SoldDetailsService = SoldDetailsService.getSingleton(),
    private repairDetails: RepairDetailsService = RepairDetailsService.getSingleton(),
    private reservedDetails: ReservedDetailsService = ReservedDetailsService.getSingleton(),
    private runTransaction: typeof transaction = transaction,
  ) {}

  createInitial(
    productItemId: number,
    tx?: TransactionClient,
  ): ProductItemStatusSchema {
    return this.repository.createInitial(productItemId, tx);
  }

  getOpen(
    productItemId: number,
    tx?: TransactionClient,
  ): ProductItemStatusSchema | undefined {
    return this.repository.getOpen(productItemId, tx);
  }

  deleteForItem(productItemId: number, tx?: TransactionClient): boolean {
    if (tx) return this.deleteWithTx(productItemId, tx);
    return this.runTransaction((client) =>
      this.deleteWithTx(productItemId, client),
    );
  }

  private deleteWithTx(productItemId: number, tx: TransactionClient): boolean {
    const historyIds = this.repository.getIdsForItem(productItemId, tx);
    this.soldDetails.deleteForHistoryIds(historyIds, tx);
    this.repairDetails.deleteForHistoryIds(historyIds, tx);
    this.reservedDetails.deleteForHistoryIds(historyIds, tx);
    return this.repository.deleteForItem(productItemId, tx);
  }
}
