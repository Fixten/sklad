import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";

type OriginUnit = Pick<ProductItemModel, "is_recorded_existing">;

export function unitOriginLabel(unit: OriginUnit): string {
  return unit.is_recorded_existing ? "Существующий" : "Произведён";
}
