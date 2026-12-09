import { inArray } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import Repository from "@/db/repository.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { supplyConsumptionSchema } from "./supplyConsumption.schema.js";

import type { SupplyConsumptionSchema } from "./supplyConsumption.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export interface ConsumptionInput {
  material_usage_id: number;
  supply_id: number;
  consumed_quantity: number;
}

export class SupplyConsumptionRepository {
  static getSingleton = createSingleton(
    () => new SupplyConsumptionRepository(),
  );

  private schema = supplyConsumptionSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private repo(tx?: TransactionClient) {
    return new Repository(this.schema, this.db, tx);
  }

  getForUsages(
    usageIds: number[],
    tx?: TransactionClient,
  ): SupplyConsumptionSchema[] {
    if (usageIds.length === 0) return [];
    return this.repo(tx).getByValue(
      inArray(this.schema.material_usage_id, usageIds),
    );
  }

  addMany(
    consumptions: ConsumptionInput[],
    tx?: TransactionClient,
  ): SupplyConsumptionSchema[] {
    if (consumptions.length === 0) return [];
    return (tx ?? this.db.client)
      .insert(this.schema)
      .values(consumptions)
      .returning()
      .all();
  }

  deleteForUsages(usageIds: number[], tx?: TransactionClient): boolean {
    if (usageIds.length === 0) return true;
    if (this.getForUsages(usageIds, tx).length === 0) return true;
    return this.repo(tx).deleteByValue(
      inArray(this.schema.material_usage_id, usageIds),
    );
  }
}
