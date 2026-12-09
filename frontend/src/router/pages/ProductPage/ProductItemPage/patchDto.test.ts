import { expect, it } from "vitest";

import type { ProductItemDraft } from "@/router/pages/ProductPage/CreateProductPage/productItemForm";

import { toPatchDto } from "./patchDto";

const draft: ProductItemDraft = {
  mode: "produce",
  batch: false,
  templateId: 10,
  count: 1,
  actualProductionWorkHours: 3,
  additionalCost: 100,
  notes: "Заметка",
  modifications: "Замена ножек",
  materials: [
    { materialVariantId: 100, actualQuantity: 3, supplyIds: [200] },
    { materialVariantId: 101, actualQuantity: 1, supplyIds: [202] },
  ],
};

it("sends only the changed scalar field", () => {
  expect(toPatchDto(draft, { actualProductionWorkHours: true }, false)).toEqual(
    { actual_production_work_hours: 3 },
  );
});

it("sends every material row when one quantity changes", () => {
  expect(toPatchDto(draft, { materials: [{}] }, false).materials).toEqual([
    { material_variant_id: 100, actual_quantity: 3, supply_ids: [200] },
    { material_variant_id: 101, actual_quantity: 1, supply_ids: [202] },
  ]);
});

it("omits supply ids for a recorded existing item", () => {
  expect(toPatchDto(draft, { materials: [{}] }, true).materials).toEqual([
    { material_variant_id: 100, actual_quantity: 3 },
    { material_variant_id: 101, actual_quantity: 1 },
  ]);
});

it("clears notes with null when the field is emptied", () => {
  expect(
    toPatchDto({ ...draft, notes: undefined }, { notes: true }, false),
  ).toEqual({ notes: null });
});
