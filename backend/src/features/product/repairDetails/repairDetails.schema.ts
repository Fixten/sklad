import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";

import { productItemStatusSchema } from "../status/productItemStatus.schema.js";

export const repairDetailsTable = "repair_details";

export const repairDetailsSchema = getSchema(
  repairDetailsTable,
  {
    ...defaultDbFields,
    status_history_id: integer("status_history_id")
      .references(() => productItemStatusSchema.id, { onDelete: "cascade" })
      .notNull(),
    notes: text(),
  },
  (table) => [
    uniqueIndex("repair_details_status_history_unique").on(
      table.status_history_id,
    ),
  ],
);

export type RepairDetailsSchema = SchemaType<typeof repairDetailsSchema>;
export type RepairDetailsModel = SchemaModel<RepairDetailsSchema>;
