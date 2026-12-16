import type { SupplyModel } from "@/features/Supply/Supply.model";
import { UnitShortLabels } from "@/features/units";
import { formatQuantity } from "@/lib/amount";

export function supplyLabel(supply: SupplyModel) {
  const description = supply.description?.trim();
  if (description) return description;
  return `Поставка #${String(supply.id)}`;
}

export function remainingLabel(supply: SupplyModel) {
  return `остаток ${formatQuantity(supply.remaining_quantity)} ${UnitShortLabels[supply.unit]}`;
}
