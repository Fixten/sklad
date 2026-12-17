import { expect, test } from "vitest";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";

import { productToUnitFormValues } from "./defaults";

const product: ProductTemplateModel = {
  id: 10,
  name: "Табурет",
  expected_production_work_hours: 2.5,
  materials: [
    { material_variant_id: 100, quantity: 2 },
    { material_variant_id: 101, quantity: 4 },
  ],
  created_at: "2026-01-01T00:00:00.000Z",
};

const supply = (
  overrides: Partial<SupplyModel> & { id: number },
): SupplyModel => ({
  material_variant_id: 100,
  unit: "meters",
  quantity: 5,
  remaining_quantity: 5,
  purchase_price: 100,
  unit_purchase_cost: 100,
  created_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

test("copies the product recipe, expected hours and defaults", () => {
  expect(productToUnitFormValues(product, [])).toEqual({
    mode: "produce",
    count: "1",
    actualProductionWorkHours: "2.5",
    additionalCost: "0",
    notes: "",
    modifications: "",
    materials: [
      {
        materialVariantId: "100",
        actualQuantity: "2",
        length: "",
        width: "",
        supplyIds: [],
      },
      {
        materialVariantId: "101",
        actualQuantity: "4",
        length: "",
        width: "",
        supplyIds: [],
      },
    ],
  });
});

test("proposes the FIFO supply order per material row", () => {
  const values = productToUnitFormValues(product, [
    supply({ id: 201, created_at: "2026-02-01T00:00:00.000Z" }),
    supply({ id: 200, created_at: "2026-01-01T00:00:00.000Z" }),
    supply({ id: 202, material_variant_id: 101, unit: "pieces" }),
  ]);

  expect(values.materials[0]?.supplyIds).toEqual(["200", "201"]);
  expect(values.materials[1]?.supplyIds).toEqual(["202"]);
});

test("leaves the hours empty when the product has none", () => {
  expect(
    productToUnitFormValues(
      { ...product, expected_production_work_hours: null },
      [],
    ).actualProductionWorkHours,
  ).toBe("");
});
