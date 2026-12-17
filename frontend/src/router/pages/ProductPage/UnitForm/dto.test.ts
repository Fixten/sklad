import { expect, test } from "vitest";

import type { UnitDraft } from "../shared/unitFormSchema";

import { toExistingDto, toProduceDto } from "./dto";

const draft: UnitDraft = {
  mode: "produce",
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
  expect(toProduceDto(10, draft)).toEqual({
    product_template_id: 10,
    count: 1,
    actual_production_work_hours: 2.5,
    additional_cost: 100,
    notes: "Заметка",
    modifications: "Изменения",
    materials: [
      { material_variant_id: 100, actual_quantity: 2, supply_ids: [201, 200] },
    ],
  });
});

test("existing DTO omits supply ids", () => {
  expect(toExistingDto(10, { ...draft, mode: "record-existing" })).toEqual({
    product_template_id: 10,
    mode: "record-existing",
    actual_production_work_hours: 2.5,
    additional_cost: 100,
    notes: "Заметка",
    modifications: "Изменения",
    materials: [{ material_variant_id: 100, actual_quantity: 2 }],
  });
});

test("produce DTO carries the requested quantity", () => {
  expect(toProduceDto(10, { ...draft, count: 3 })).toMatchObject({
    count: 3,
    materials: [{ supply_ids: [201, 200] }],
  });
});

test("produce DTO keeps a zero-quantity row", () => {
  const dto = toProduceDto(10, {
    ...draft,
    materials: [{ materialVariantId: 101, actualQuantity: 0, supplyIds: [] }],
  });

  expect(dto.materials).toEqual([
    { material_variant_id: 101, actual_quantity: 0, supply_ids: [] },
  ]);
});

test("empty optional text is absent from the DTO", () => {
  const dto = toProduceDto(10, {
    ...draft,
    notes: undefined,
    modifications: undefined,
  });

  expect(dto).not.toHaveProperty("notes");
  expect(dto).not.toHaveProperty("modifications");
});
