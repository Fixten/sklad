import { sql } from "drizzle-orm";
import { check, integer, text } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";

import { productTemplateSchema } from "../templates/productTemplate.schema.js";

export const productItemTable = "product_items";

export const productItemSchema = getSchema(
  productItemTable,
  {
    ...defaultDbFields,
    product_template_id: integer("product_template_id")
      .references(() => productTemplateSchema.id)
      .notNull(),
    is_recorded_existing: integer("is_recorded_existing", {
      mode: "boolean",
    }).default(false),
    notes: text(),
    modifications: text(),
    actual_production_work_hours: integer("actual_production_work_hours")
      .default(0)
      .notNull(),
    additional_cost: integer("additional_cost").default(0).notNull(),
  },
  (table) => [
    check(
      "product_items_production_hours_non_negative",
      sql`${table.actual_production_work_hours} >= 0`,
    ),
    check(
      "product_items_additional_cost_non_negative",
      sql`${table.additional_cost} >= 0`,
    ),
  ],
);

export type ProductItemSchema = SchemaType<typeof productItemSchema>;
export type ProductItemModel = SchemaModel<ProductItemSchema>;
