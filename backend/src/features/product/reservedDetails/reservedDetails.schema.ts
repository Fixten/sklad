import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";

import { productItemStatusSchema } from "../status/productItemStatus.schema.js";

export const reservedDetailsTable = "reserved_details";

export const reservedDetailsSchema = getSchema(
  reservedDetailsTable,
  {
    ...defaultDbFields,
    status_history_id: integer("status_history_id")
      .references(() => productItemStatusSchema.id, { onDelete: "cascade" })
      .notNull(),
    notes: text(),
  },
  (table) => [
    uniqueIndex("reserved_details_status_history_unique").on(
      table.status_history_id,
    ),
  ],
);

export type ReservedDetailsSchema = SchemaType<typeof reservedDetailsSchema>;
export type ReservedDetailsModel = SchemaModel<ReservedDetailsSchema>;
