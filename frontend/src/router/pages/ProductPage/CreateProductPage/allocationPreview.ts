import type { SupplyModel } from "@/features/Supply/Supply.model";
import { parseAmount } from "@/lib/amount";

import {
  supplyAllocation,
  type ProductItemFormValues,
  type SupplyAllocationRow,
} from "./productItemForm";

export function allocationForRows(
  rows: ProductItemFormValues["materials"],
  supplies: SupplyModel[],
  count: number,
): SupplyAllocationRow[] {
  return supplyAllocation(
    rows.map((row) => ({
      quantity: parseAmount(row.actualQuantity) ?? 0,
      supplyIds: row.supplyIds.map(Number),
    })),
    new Map(supplies.map((supply) => [supply.id, supply.remaining_quantity])),
    count,
  );
}
