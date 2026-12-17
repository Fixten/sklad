import type { SupplyModel } from "@/features/Supply/Supply.model";

export function proposeSupplyIds(
  supplies: SupplyModel[],
  materialVariantId: number,
): number[] {
  return supplies
    .filter(
      (supply) =>
        !supply.deleted_at &&
        supply.material_variant_id === materialVariantId &&
        supply.remaining_quantity > 0,
    )
    .sort(
      (left, right) =>
        left.created_at.localeCompare(right.created_at) || left.id - right.id,
    )
    .map((supply) => supply.id);
}
