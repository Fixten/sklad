import { sql } from "drizzle-orm";
import { check, integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";

import { productItemStatusSchema } from "../status/productItemStatus.schema.js";

export const soldDetailsTable = "sold_details";

export const soldDetailsSchema = getSchema(
  soldDetailsTable,
  {
    ...defaultDbFields,
    status_history_id: integer("status_history_id")
      .references(() => productItemStatusSchema.id, { onDelete: "cascade" })
      .notNull(),
    sale_date: text(),
    sale_price: integer().notNull(),
    customer: text(),
    sales_channel: text(),
    notes: text(),
  },
  (table) => [
    uniqueIndex("sold_details_status_history_unique").on(
      table.status_history_id,
    ),
    check(
      "sold_details_sale_price_non_negative",
      sql`${table.sale_price} >= 0`,
    ),
  ],
);

export type SoldDetailsSchema = SchemaType<typeof soldDetailsSchema>;
export type SoldDetailsModel = SchemaModel<SoldDetailsSchema>;
