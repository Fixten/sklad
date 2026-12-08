import { createSingleton } from "@/utils/createSingleton.js";

import { MaterialUsageRepository } from "./materialUsage.repository.js";

import type { MaterialUsageInput } from "./materialUsage.repository.js";
import type { MaterialUsageSchema } from "./materialUsage.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export default class MaterialUsageService {
  static getSingleton = createSingleton(
    () => new MaterialUsageService(MaterialUsageRepository.getSingleton()),
  );

  constructor(private repository: MaterialUsageRepository) {}

  getForItem(
    productItemId: number,
    tx?: TransactionClient,
  ): MaterialUsageSchema[] {
    return this.repository.getForItem(productItemId, tx);
  }

  addMany(
    productItemId: number,
    materials: MaterialUsageInput[],
    tx?: TransactionClient,
  ): MaterialUsageSchema[] {
    return this.repository.addMany(productItemId, materials, tx);
  }

  deleteForItem(productItemId: number, tx?: TransactionClient): boolean {
    return this.repository.deleteForItem(productItemId, tx);
  }
}
