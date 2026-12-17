import { expect, test } from "vitest";

import { supplyAllocation } from "./allocation";

test("shares one supply pool across rows", () => {
  const allocation = supplyAllocation(
    [
      { quantity: 3, supplyIds: [1] },
      { quantity: 3, supplyIds: [1] },
    ],
    new Map([[1, 5]]),
    1,
  );

  expect(allocation.map((row) => row.shortfall)).toEqual([0, 1]);
  expect(allocation[1]?.takes).toEqual(new Map([[1, 2]]));
});

test("multiplies the needed quantity by the production count", () => {
  const [row] = supplyAllocation(
    [{ quantity: 2, supplyIds: [1] }],
    new Map([[1, 5]]),
    3,
  );

  expect(row).toMatchObject({ needed: 6, covered: 5, shortfall: 1 });
});
