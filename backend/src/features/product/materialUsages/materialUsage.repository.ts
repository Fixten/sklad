import { eq } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import Repository from "@/db/repository.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { materialUsageSchema } from "./materialUsage.schema.js";

import type { MaterialUsageSchema } from "./materialUsage.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export interface MaterialUsageInput {
  material_variant_id: number;
  actual_quantity: number;
}

export class MaterialUsageRepository {
  static getSingleton = createSingleton(() => new MaterialUsageRepository());

  private schema = materialUsageSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private repo(tx?: TransactionClient) {
    return new Repository(this.schema, this.db, tx);
  }

  getForItem(
    productItemId: number,
    tx?: TransactionClient,
  ): MaterialUsageSchema[] {
    return this.repo(tx).getByValue(
      eq(this.schema.product_item_id, productItemId),
    );
  }

  addMany(
    productItemId: number,
    materials: MaterialUsageInput[],
    tx?: TransactionClient,
  ): MaterialUsageSchema[] {
    if (materials.length === 0) return [];
    return (tx ?? this.db.client)
      .insert(this.schema)
      .values(
        materials.map((material) => ({
          ...material,
          product_item_id: productItemId,
        })),
      )
      .returning()
      .all();
  }

  deleteForItem(productItemId: number, tx?: TransactionClient): boolean {
    if (this.getForItem(productItemId, tx).length === 0) return true;
    return this.repo(tx).deleteByValue(
      eq(this.schema.product_item_id, productItemId),
    );
  }
}
