import { z } from "zod";

import { MATERIAL_UNITS } from "@/features/materialVariant/utils/quantity.js";
import { dateZ } from "@/openapi/common.zod.js";

const decimalZ = z.union([z.number(), z.string()]);
const optionalTextZ = z.string().nullish();

export const productItemStatusZ = z.enum([
  "In stock",
  "Sold",
  "Repair",
  "Reserved",
]);

export const produceMaterialZ = z
  .object({
    material_variant_id: z.int(),
    actual_quantity: decimalZ,
    supply_ids: z.array(z.int()),
  })
  .strict();

export const recordMaterialZ = z
  .object({
    material_variant_id: z.int(),
    actual_quantity: decimalZ,
  })
  .strict();

const sharedCreateZ = z.object({
  product_template_id: z.int(),
  actual_production_work_hours: decimalZ,
  additional_cost: decimalZ,
  notes: optionalTextZ,
  modifications: optionalTextZ,
});

export const produceItemCreateZ = sharedCreateZ
  .extend({
    mode: z.literal("produce"),
    materials: z.array(produceMaterialZ),
  })
  .strict();

export const recordExistingItemCreateZ = sharedCreateZ
  .extend({
    mode: z.literal("record-existing"),
    materials: z.array(recordMaterialZ),
  })
  .strict();

export const productItemCreateZ = z.discriminatedUnion("mode", [
  produceItemCreateZ,
  recordExistingItemCreateZ,
]);

export const productItemBatchCreateZ = z
  .object({
    product_template_id: z.int(),
    count: z.int().min(1).max(100),
    materials: z.array(produceMaterialZ),
    actual_production_work_hours: decimalZ,
    additional_cost: decimalZ,
    notes: optionalTextZ,
    modifications: optionalTextZ,
  })
  .strict();

export const productItemPatchZ = z
  .object({
    materials: z.array(z.union([produceMaterialZ, recordMaterialZ])).optional(),
    actual_production_work_hours: decimalZ.optional(),
    additional_cost: decimalZ.optional(),
    notes: optionalTextZ,
    modifications: optionalTextZ,
  })
  .strict();

export const productItemListQueryZ = z.object({}).strict();

export const productItemCostZ = z
  .object({
    material_cost: z.number(),
    labor_cost: z.number(),
    additional_cost: z.number(),
    total_cost: z.number(),
  })
  .strict();

export const productItemConsumptionZ = z
  .object({
    id: z.int(),
    supply_id: z.int(),
    consumed_quantity: z.number(),
  })
  .strict();

export const productItemMaterialZ = z
  .object({
    id: z.int(),
    material_variant_id: z.int(),
    unit: z.enum(MATERIAL_UNITS),
    actual_quantity: z.number(),
    consumptions: z.array(productItemConsumptionZ),
  })
  .strict();

export const productItemRowZ = z
  .object({
    id: z.int(),
    product_template_id: z.int(),
    is_recorded_existing: z.boolean(),
    status: productItemStatusZ,
    notes: optionalTextZ,
    modifications: optionalTextZ,
    actual_production_work_hours: z.number(),
    additional_cost: z.number(),
    created_at: dateZ,
    updated_at: dateZ.nullish(),
    cost: productItemCostZ.nullable(),
    materials: z.array(productItemMaterialZ),
  })
  .strict();

export const productItemDetailZ = productItemRowZ;

export const productItemRowListZ = z.array(productItemRowZ);

export type ProductItemStatus = z.infer<typeof productItemStatusZ>;
export type ProduceMaterial = z.infer<typeof produceMaterialZ>;
export type RecordMaterial = z.infer<typeof recordMaterialZ>;
export type ProduceItemCreate = z.infer<typeof produceItemCreateZ>;
export type RecordExistingItemCreate = z.infer<
  typeof recordExistingItemCreateZ
>;
export type ProductItemCreate = z.infer<typeof productItemCreateZ>;
export type ProductItemBatchCreate = z.infer<typeof productItemBatchCreateZ>;
export type ProductItemPatch = z.infer<typeof productItemPatchZ>;
export type ProductItemRow = z.infer<typeof productItemRowZ>;
export type ProductItemDetail = z.infer<typeof productItemDetailZ>;
