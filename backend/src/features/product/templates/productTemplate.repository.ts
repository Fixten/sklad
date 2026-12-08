import { eq } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import Repository from "@/db/repository.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { productItemSchema } from "../items/productItem.schema.js";

import { productTemplateSchema } from "./productTemplate.schema.js";

import type { ProductTemplateModel } from "./productTemplate.schema.js";
import type { TransactionClient } from "@/db/transaction.js";

export class ProductTemplateRepository {
  static getSingleton = createSingleton(() => new ProductTemplateRepository());

  private schema = productTemplateSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private repo(tx?: TransactionClient) {
    return new Repository(this.schema, this.db, tx);
  }

  hasProductItems(templateId: number): boolean {
    return (
      this.db.client
        .select({ id: productItemSchema.id })
        .from(productItemSchema)
        .where(eq(productItemSchema.product_template_id, templateId))
        .get() !== undefined
    );
  }

  getById(id: number) {
    return this.repo().getById(id);
  }

  getAll() {
    return this.repo().getAll();
  }

  getAllActive() {
    return this.repo().getAllActive();
  }

  create(value: ProductTemplateModel, tx?: TransactionClient) {
    return this.repo(tx).addNew(value);
  }

  update(
    id: number,
    value: Partial<ProductTemplateModel>,
    tx?: TransactionClient,
  ) {
    return this.repo(tx).updateById(id, value);
  }

  softDelete(id: number) {
    return this.repo().softDelete(id);
  }

  hardDelete(id: number, tx?: TransactionClient) {
    return this.repo(tx).deleteById(id);
  }

  restore(id: number) {
    return this.repo().restore(id);
  }
}
