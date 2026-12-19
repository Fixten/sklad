import { parseAmount } from "@/lib/amount";

import type { SupplyAllocationRow } from "../shared/allocation";

export function estimateUnitCost(
  allocation: SupplyAllocationRow[] | undefined,
  unitCostById: ReadonlyMap<number, number>,
  hours: string,
  additionalCost: string,
  workHourCost: number | undefined,
): number | undefined {
  if (!allocation || workHourCost === undefined) return undefined;

  let materials = 0;
  for (const row of allocation) {
    for (const [supplyId, take] of row.takes) {
      materials += take * (unitCostById.get(supplyId) ?? 0);
    }
  }

  const labor = (parseAmount(hours) ?? 0) * (workHourCost / 100);
  const additional = parseAmount(additionalCost) ?? 0;
  return materials + labor + additional;
}
