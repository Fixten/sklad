import { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";

import {
  materialSchema,
  materialTable,
} from "@/features/material/material.schema.js";
import {
  materialTypeSchema,
  materialTypeTable,
} from "@/features/materialType/materialType.schema.js";
import {
  materialVariantSchema,
  materialVariantTable,
} from "@/features/materialVariant/materialVariant.schema.js";
import {
  productItemSchema,
  productItemTable,
} from "@/features/product/items/productItem.schema.js";
import {
  materialUsageSchema,
  materialUsageTable,
} from "@/features/product/materialUsages/materialUsage.schema.js";
import {
  repairDetailsSchema,
  repairDetailsTable,
} from "@/features/product/repairDetails/repairDetails.schema.js";
import {
  reservedDetailsSchema,
  reservedDetailsTable,
} from "@/features/product/reservedDetails/reservedDetails.schema.js";
import {
  soldDetailsSchema,
  soldDetailsTable,
} from "@/features/product/soldDetails/soldDetails.schema.js";
import {
  productItemStatusSchema,
  productItemStatusTable,
} from "@/features/product/status/productItemStatus.schema.js";
import {
  templateMaterialSchema,
  templateMaterialTable,
} from "@/features/product/templateMaterials/templateMaterial.schema.js";
import {
  productTemplateSchema,
  productTemplateTable,
} from "@/features/product/templates/productTemplate.schema.js";
import {
  settingsSchema,
  settingsTable,
} from "@/features/settings/settings.schema.js";
import {
  supplierSchema,
  supplierTable,
} from "@/features/supplier/supplier.schema.js";
import {
  supplyConsumptionSchema,
  supplyConsumptionTable,
} from "@/features/supply/consumption/supplyConsumption.schema.js";
import { supplySchema, supplyTable } from "@/features/supply/supply.schema.js";

export {
  materialSchema,
  materialTypeSchema,
  materialUsageSchema,
  materialVariantSchema,
  productItemSchema,
  productItemStatusSchema,
  productTemplateSchema,
  repairDetailsSchema,
  reservedDetailsSchema,
  settingsSchema,
  soldDetailsSchema,
  supplierSchema,
  supplyConsumptionSchema,
  supplySchema,
  templateMaterialSchema,
};
const schemas = {
  [materialTable]: materialSchema,
  [materialTypeTable]: materialTypeSchema,
  [materialVariantTable]: materialVariantSchema,
  [supplierTable]: supplierSchema,
  [supplyTable]: supplySchema,
  [settingsTable]: settingsSchema,
  [productTemplateTable]: productTemplateSchema,
  [templateMaterialTable]: templateMaterialSchema,
  [productItemTable]: productItemSchema,
  [productItemStatusTable]: productItemStatusSchema,
  [soldDetailsTable]: soldDetailsSchema,
  [repairDetailsTable]: repairDetailsSchema,
  [reservedDetailsTable]: reservedDetailsSchema,
  [materialUsageTable]: materialUsageSchema,
  [supplyConsumptionTable]: supplyConsumptionSchema,
};

export default schemas;

export interface BaseSchema extends SQLiteTable {
  id: SQLiteColumn;
  updated_at: SQLiteColumn;
  created_at: SQLiteColumn;
  deleted_at: SQLiteColumn;
}
