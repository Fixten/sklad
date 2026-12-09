import type { FieldNamesMarkedBoolean } from "react-hook-form";

import type { UpdateProductItemDto } from "@/features/ProductItem/ProductItem.model";
import type {
  ProductItemDraft,
  ProductItemFormValues,
} from "@/router/pages/ProductPage/CreateProductPage/productItemForm";

type DirtyFields = Partial<FieldNamesMarkedBoolean<ProductItemFormValues>>;

export function toPatchDto(
  draft: ProductItemDraft,
  dirtyFields: DirtyFields,
  recordedExisting: boolean,
): UpdateProductItemDto {
  const dto: UpdateProductItemDto = {};

  if (dirtyFields.actualProductionWorkHours) {
    dto.actual_production_work_hours = draft.actualProductionWorkHours;
  }
  if (dirtyFields.additionalCost) dto.additional_cost = draft.additionalCost;
  if (dirtyFields.notes) dto.notes = draft.notes ?? null;
  if (dirtyFields.modifications)
    dto.modifications = draft.modifications ?? null;
  if (dirtyFields.materials !== undefined) {
    dto.materials = draft.materials.map((row) => {
      const material = {
        material_variant_id: row.materialVariantId,
        actual_quantity: row.actualQuantity,
      };
      return recordedExisting
        ? material
        : { ...material, supply_ids: row.supplyIds };
    });
  }

  return dto;
}
