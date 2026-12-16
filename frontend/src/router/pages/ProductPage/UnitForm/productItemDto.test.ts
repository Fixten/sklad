import { expect, test } from "vitest";

import type { ProductItemDraft } from "../shared/productItemForm";

import { toBatchDto, toCreateDto } from "./productItemDto";

const draft: ProductItemDraft = {
  mode: "produce",
  batch: false,
  templateId: 10,
  count: 1,
  actualProductionWorkHours: 2.5,
  additionalCost: 100,
  notes: "Заметка",
  modifications: "Изменения",
  materials: [
    {
      materialVariantId: 100,
      actualQuantity: 2,
      supplyIds: [201, 200],
    },
  ],
};

test("produce DTO keeps the chosen supply order", () => {
  expect(toCreateDto(draft)).toEqual({
    product_template_id: 10,
    mode: "produce",
    actual_production_work_hours: 2.5,
    additional_cost: 100,
    notes: "Заметка",
    modifications: "Изменения",
    materials: [
      { material_variant_id: 100, actual_quantity: 2, supply_ids: [201, 200] },
    ],
  });
});

test("record-existing DTO omits supply ids", () => {
  expect(toCreateDto({ ...draft, mode: "record-existing" })).toEqual({
    product_template_id: 10,
    mode: "record-existing",
    actual_production_work_hours: 2.5,
    additional_cost: 100,
    notes: "Заметка",
    modifications: "Изменения",
    materials: [{ material_variant_id: 100, actual_quantity: 2 }],
  });
});

test("batch DTO carries count and shared supply order", () => {
  expect(toBatchDto({ ...draft, batch: true, count: 3 })).toEqual({
    product_template_id: 10,
    count: 3,
    actual_production_work_hours: 2.5,
    additional_cost: 100,
    notes: "Заметка",
    modifications: "Изменения",
    materials: [
      { material_variant_id: 100, actual_quantity: 2, supply_ids: [201, 200] },
    ],
  });
});

test("empty optional text is absent from the DTO", () => {
  const dto = toCreateDto({
    ...draft,
    notes: undefined,
    modifications: undefined,
  });

  expect(dto).not.toHaveProperty("notes");
  expect(dto).not.toHaveProperty("modifications");
});
