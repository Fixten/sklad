import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
} from "@/features/ProductItem/ProductItem.model";

import type { ProductItemDraft } from "../shared/productItemForm";

function sharedFields(draft: ProductItemDraft) {
  return {
    product_template_id: draft.templateId,
    actual_production_work_hours: draft.actualProductionWorkHours,
    additional_cost: draft.additionalCost,
    ...(draft.notes ? { notes: draft.notes } : {}),
    ...(draft.modifications ? { modifications: draft.modifications } : {}),
  };
}

function produceMaterials(draft: ProductItemDraft) {
  return draft.materials.map((row) => ({
    material_variant_id: row.materialVariantId,
    actual_quantity: row.actualQuantity,
    supply_ids: row.supplyIds,
  }));
}

export function toCreateDto(draft: ProductItemDraft): CreateProductItemDto {
  if (draft.mode === "record-existing") {
    return {
      ...sharedFields(draft),
      mode: "record-existing",
      materials: draft.materials.map((row) => ({
        material_variant_id: row.materialVariantId,
        actual_quantity: row.actualQuantity,
      })),
    };
  }

  return {
    ...sharedFields(draft),
    mode: "produce",
    materials: produceMaterials(draft),
  };
}

export function toBatchDto(draft: ProductItemDraft): CreateProductItemBatchDto {
  return {
    ...sharedFields(draft),
    count: draft.count,
    materials: produceMaterials(draft),
  };
}
