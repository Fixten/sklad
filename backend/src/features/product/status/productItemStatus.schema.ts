import { sql } from "drizzle-orm";
import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";

import { productItemSchema } from "../items/productItem.schema.js";

export const productItemStatusTable = "product_item_status_history";

export const productItemStatusSchema = getSchema(
  productItemStatusTable,
  {
    ...defaultDbFields,
    product_item_id: integer("product_item_id")
      .references(() => productItemSchema.id, { onDelete: "cascade" })
      .notNull(),
    status: text().notNull(),
    started_at: integer("started_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    ended_at: integer("ended_at", { mode: "timestamp" }),
  },
  (table) => [
    uniqueIndex("product_item_status_history_open_unique")
      .on(table.product_item_id)
      .where(sql`${table.ended_at} is null`),
  ],
);

export type ProductItemStatusSchema = SchemaType<
  typeof productItemStatusSchema
>;
export type ProductItemStatusModel = SchemaModel<ProductItemStatusSchema>;
