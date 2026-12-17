import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
} from "@/features/ProductItem/ProductItem.model";

import type { UnitDraft } from "../shared/unitFormSchema";

function sharedFields(productId: number, draft: UnitDraft) {
  return {
    product_template_id: productId,
    actual_production_work_hours: draft.actualProductionWorkHours,
    additional_cost: draft.additionalCost,
    ...(draft.notes ? { notes: draft.notes } : {}),
    ...(draft.modifications ? { modifications: draft.modifications } : {}),
  };
}

export function toProduceDto(
  productId: number,
  draft: UnitDraft,
): CreateProductItemBatchDto {
  return {
    ...sharedFields(productId, draft),
    count: draft.count,
    materials: draft.materials.map((row) => ({
      material_variant_id: row.materialVariantId,
      actual_quantity: row.actualQuantity,
      supply_ids: row.supplyIds,
    })),
  };
}

export function toExistingDto(
  productId: number,
  draft: UnitDraft,
): CreateProductItemDto {
  return {
    ...sharedFields(productId, draft),
    mode: "record-existing",
    materials: draft.materials.map((row) => ({
      material_variant_id: row.materialVariantId,
      actual_quantity: row.actualQuantity,
    })),
  };
}
