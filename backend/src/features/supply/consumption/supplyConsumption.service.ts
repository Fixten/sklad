import { createSingleton } from "@/utils/createSingleton.js";

import { SupplyConsumptionRepository } from "./supplyConsumption.repository.js";

import type { ConsumptionInput } from "./supplyConsumption.repository.js";
import type { SupplyConsumptionSchema } from "./supplyConsumption.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export default class SupplyConsumptionService {
  static getSingleton = createSingleton(
    () =>
      new SupplyConsumptionService(SupplyConsumptionRepository.getSingleton()),
  );

  constructor(private repository: SupplyConsumptionRepository) {}

  getForUsages(
    usageIds: number[],
    tx?: TransactionClient,
  ): SupplyConsumptionSchema[] {
    return this.repository.getForUsages(usageIds, tx);
  }

  addMany(
    inputs: ConsumptionInput[],
    tx?: TransactionClient,
  ): SupplyConsumptionSchema[] {
    return this.repository.addMany(inputs, tx);
  }

  deleteForUsages(usageIds: number[], tx?: TransactionClient): boolean {
    return this.repository.deleteForUsages(usageIds, tx);
  }
}
