import type { SupplyModel } from "@/features/Supply/Supply.model";
import { formatUnitCost } from "@/features/Supply/supplyFormRules";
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

export function priceLabel(supply: SupplyModel) {
  return formatUnitCost(supply.unit_purchase_cost, supply.unit);
}
