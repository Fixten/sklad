import { expect, test } from "vitest";

import type { SupplyAllocationRow } from "../shared/allocation";

import { estimateUnitCost } from "./estimate";

const allocation: SupplyAllocationRow[] = [
  {
    needed: 4,
    covered: 4,
    shortfall: 0,
    takes: new Map([
      [1, 3],
      [2, 1],
    ]),
  },
];
const unitCostById = new Map([
  [1, 100],
  [2, 50],
]);

test("sums materials, labor and additional cost", () => {
  const cost = estimateUnitCost(allocation, unitCostById, "2.5", "10", 150000);

  expect(cost).toEqual(3 * 100 + 1 * 50 + 2.5 * 1500 + 10);
});

test("has no estimate without an allocation or a labor rate", () => {
  expect(
    estimateUnitCost(undefined, unitCostById, "2.5", "10", 150000),
  ).toBeUndefined();
  expect(
    estimateUnitCost(allocation, unitCostById, "2.5", "10", undefined),
  ).toBeUndefined();
});
