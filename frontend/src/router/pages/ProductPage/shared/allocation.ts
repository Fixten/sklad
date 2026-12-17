import type { SupplyModel } from "@/features/Supply/Supply.model";

export interface SupplyAllocationRow {
  needed: number;
  covered: number;
  shortfall: number;
  takes: ReadonlyMap<number, number>;
}

export interface AllocationInputRow {
  quantity: number;
  supplyIds: number[];
}

export function supplyAllocation(
  rows: AllocationInputRow[],
  remainingById: ReadonlyMap<number, number>,
  count: number,
): SupplyAllocationRow[] {
  const remaining = new Map(remainingById);

  return rows.map((row) => {
    const needed = row.quantity * count;
    let leftToCover = needed;
    const takes = new Map<number, number>();

    for (const supplyId of row.supplyIds) {
      if (leftToCover <= 0) break;
      const available = remaining.get(supplyId) ?? 0;
      const amount = Math.min(available, leftToCover);
      if (amount <= 0) continue;
      takes.set(supplyId, amount);
      remaining.set(supplyId, available - amount);
      leftToCover -= amount;
    }

    return {
      needed,
      covered: needed - leftToCover,
      shortfall: leftToCover,
      takes,
    };
  });
}

export function allocationForRows(
  rows: AllocationInputRow[],
  supplies: SupplyModel[],
  count: number,
): SupplyAllocationRow[] {
  return supplyAllocation(
    rows,
    new Map(supplies.map((supply) => [supply.id, supply.remaining_quantity])),
    count,
  );
}
