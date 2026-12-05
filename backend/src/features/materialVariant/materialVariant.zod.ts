import { z } from "zod";

import { MATERIAL_UNITS } from "@/features/materialVariant/utils/quantity.js";
import { dateZ, listQueryZ } from "@/openapi/common.zod.js";

export const PHOTO_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export const photoPresenceZ = z
  .object({
    has_photo: z.boolean(),
  })
  .strict();

export const materialVariantRowZ = z
  .object({
    id: z.int(),
    name: z.string(),
    unit: z.enum(MATERIAL_UNITS),
    material_id: z.int(),
    created_at: dateZ,
    updated_at: dateZ.nullish(),
    deleted_at: dateZ.nullish(),
    has_photo: z.boolean(),
  })
  .strict();

export const materialVariantDetailZ = materialVariantRowZ.extend({
  unit_locked: z.boolean(),
});

export const materialVariantCreateZ = z
  .object({
    name: z.string().trim().min(1),
    unit: z.enum(MATERIAL_UNITS),
    material_id: z.int(),
  })
  .strict();

export const materialVariantPatchZ = materialVariantCreateZ.partial();

export const materialVariantListQueryZ = listQueryZ;

export const materialVariantRowListZ = z.array(materialVariantRowZ);

export type MaterialVariantRow = z.infer<typeof materialVariantRowZ>;
export type MaterialVariantDetail = z.infer<typeof materialVariantDetailZ>;
export type MaterialVariantCreate = z.infer<typeof materialVariantCreateZ>;
export type MaterialVariantPatch = z.infer<typeof materialVariantPatchZ>;
