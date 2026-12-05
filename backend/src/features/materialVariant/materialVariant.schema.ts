import { sql } from "drizzle-orm";
import { check, integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  getSchema,
  SchemaModel,
  SchemaType,
} from "@/db/schema/createSchema.js";
import { defaultDbFields } from "@/db/schema/defaultFields.js";
import { MaterialUnit } from "@/features/materialVariant/utils/quantity.js";

import { materialSchema } from "../material/material.schema.js";

export const materialVariantTable = "material_variants";

export const materialVariantSchema = getSchema(
  materialVariantTable,
  {
    ...defaultDbFields,
    name: text().notNull(),
    unit: text().$type<MaterialUnit>().notNull(),
    material_id: integer("material_id")
      .references(() => materialSchema.id, { onDelete: "restrict" })
      .notNull(),
    photo_file: text("photo_file"),
    photo_content_type: text("photo_content_type"),
  },
  (table) => [
    uniqueIndex("material_variants_material_name_unique").on(
      table.material_id,
      sql`trim(${table.name}) COLLATE NOCASE`,
    ),
    check(
      "material_variants_photo_pair",
      sql`(${table.photo_file} IS NULL AND ${table.photo_content_type} IS NULL) OR (${table.photo_file} IS NOT NULL AND ${table.photo_content_type} IS NOT NULL)`,
    ),
  ],
);

export type MaterialVariantSchema = SchemaType<typeof materialVariantSchema>;
export type MaterialVariantModel = SchemaModel<MaterialVariantSchema>;
