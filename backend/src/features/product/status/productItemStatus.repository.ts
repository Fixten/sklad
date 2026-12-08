import { and, eq, isNull } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import Repository from "@/db/repository.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { productItemStatusSchema } from "./productItemStatus.schema.js";

import type { ProductItemStatusSchema } from "./productItemStatus.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export class ProductItemStatusRepository {
  static getSingleton = createSingleton(
    () => new ProductItemStatusRepository(),
  );

  private schema = productItemStatusSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private repo(tx?: TransactionClient) {
    return new Repository(this.schema, this.db, tx);
  }

  createInitial(
    productItemId: number,
    tx?: TransactionClient,
  ): ProductItemStatusSchema {
    return this.repo(tx).addNew({
      product_item_id: productItemId,
      status: "In stock",
    });
  }

  getOpen(
    productItemId: number,
    tx?: TransactionClient,
  ): ProductItemStatusSchema | undefined {
    return (tx ?? this.db.client)
      .select()
      .from(this.schema)
      .where(
        and(
          eq(this.schema.product_item_id, productItemId),
          isNull(this.schema.ended_at),
        ),
      )
      .get();
  }

  getIdsForItem(productItemId: number, tx?: TransactionClient): number[] {
    return (tx ?? this.db.client)
      .select({ id: this.schema.id })
      .from(this.schema)
      .where(eq(this.schema.product_item_id, productItemId))
      .all()
      .map((row) => row.id);
  }

  deleteForItem(productItemId: number, tx?: TransactionClient): boolean {
    return this.repo(tx).deleteByValue(
      eq(this.schema.product_item_id, productItemId),
    );
  }
}
