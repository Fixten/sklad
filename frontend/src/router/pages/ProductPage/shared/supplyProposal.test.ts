import { expect, test } from "vitest";

import type { SupplyModel } from "@/features/Supply/Supply.model";

import { proposeSupplyIds } from "./supplyProposal";

const supply = (
  overrides: Partial<SupplyModel> & { id: number },
): SupplyModel => ({
  material_variant_id: 100,
  unit: "meters",
  quantity: 10,
  remaining_quantity: 10,
  purchase_price: 100,
  unit_purchase_cost: 100,
  created_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

test("orders the variant's supplies oldest recorded first", () => {
  const supplies = [
    supply({ id: 3, created_at: "2026-03-01T00:00:00.000Z" }),
    supply({ id: 1, created_at: "2026-01-01T00:00:00.000Z" }),
    supply({ id: 2, created_at: "2026-02-01T00:00:00.000Z" }),
  ];

  expect(proposeSupplyIds(supplies, 100)).toEqual([1, 2, 3]);
});

test("breaks equal timestamps by id", () => {
  expect(proposeSupplyIds([supply({ id: 9 }), supply({ id: 4 })], 100)).toEqual(
    [4, 9],
  );
});

test("skips deleted supplies, other variants and empty remainders", () => {
  const supplies = [
    supply({ id: 1 }),
    supply({ id: 2, deleted_at: "2026-01-02T00:00:00.000Z" }),
    supply({ id: 3, material_variant_id: 101 }),
    supply({ id: 4, remaining_quantity: 0 }),
  ];

  expect(proposeSupplyIds(supplies, 100)).toEqual([1]);
});
