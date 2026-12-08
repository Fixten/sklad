import { eq } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import Repository from "@/db/repository.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { materialVariantSchema } from "../../materialVariant/materialVariant.schema.js";
import { materialUsageSchema } from "../materialUsages/materialUsage.schema.js";

import { productItemSchema } from "./productItem.schema.js";

import type {
  ProductItemModel,
  ProductItemSchema,
} from "./productItem.schema.js";
import type { MaterialUnit } from "../../materialVariant/utils/quantity.js";
import type { TransactionClient } from "@/db/transaction.js";

export interface StoredMaterialUnit {
  material_variant_id: number;
  unit: MaterialUnit;
}

export class ProductItemRepository {
  static getSingleton = createSingleton(() => new ProductItemRepository());

  private schema = productItemSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private repo(tx?: TransactionClient) {
    return new Repository(this.schema, this.db, tx);
  }

  getById(id: number, tx?: TransactionClient): ProductItemSchema {
    return this.repo(tx).getById(id);
  }

  getMaterialUnits(id: number, tx?: TransactionClient): StoredMaterialUnit[] {
    return (tx ?? this.db.client)
      .select({
        material_variant_id: materialUsageSchema.material_variant_id,
        unit: materialVariantSchema.unit,
      })
      .from(materialUsageSchema)
      .innerJoin(
        materialVariantSchema,
        eq(materialUsageSchema.material_variant_id, materialVariantSchema.id),
      )
      .where(eq(materialUsageSchema.product_item_id, id))
      .all();
  }

  getAll(tx?: TransactionClient): ProductItemSchema[] {
    return this.repo(tx).getAll();
  }

  addNew(value: ProductItemModel, tx?: TransactionClient): ProductItemSchema {
    return this.repo(tx).addNew(value);
  }

  updateById(
    id: number,
    value: Partial<ProductItemModel>,
    tx?: TransactionClient,
  ): ProductItemSchema {
    return this.repo(tx).updateById(id, value);
  }

  deleteById(id: number, tx?: TransactionClient): boolean {
    return this.repo(tx).deleteById(id);
  }
}
