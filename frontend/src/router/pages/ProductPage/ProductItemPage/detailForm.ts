import type { ProductItemDetailModel } from "@/features/ProductItem/ProductItem.model";
import type { ProductItemFormValues } from "@/router/pages/ProductPage/CreateProductPage/productItemForm";

export function detailToFormValues(
  item: ProductItemDetailModel,
): ProductItemFormValues {
  const mode = item.is_recorded_existing ? "record-existing" : "produce";

  return {
    mode,
    batch: false,
    templateId: String(item.product_template_id),
    count: "1",
    actualProductionWorkHours: String(item.actual_production_work_hours),
    additionalCost: String(item.additional_cost),
    notes: item.notes ?? "",
    modifications: item.modifications ?? "",
    materials: item.materials.map((row) => ({
      materialVariantId: String(row.material_variant_id),
      actualQuantity: String(row.actual_quantity),
      supplyIds:
        mode === "produce"
          ? row.consumptions.map((consumption) => String(consumption.supply_id))
          : [],
    })),
  };
}
