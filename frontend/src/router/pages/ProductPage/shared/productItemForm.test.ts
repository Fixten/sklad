import { expect, test } from "vitest";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { Unit } from "@/features/units";

import {
  createProductItemFormSchema,
  emptyProductItemFormValues,
  supplyAllocation,
  templateToFormValues,
  type ProductItemFormValues,
} from "./productItemForm";

const units: Record<number, Unit> = { 100: "meters", 101: "pieces" };

function parse(overrides: Partial<ProductItemFormValues> = {}) {
  const schema = createProductItemFormSchema((id) => units[id]);
  return schema.safeParse({
    ...emptyProductItemFormValues,
    templateId: "10",
    actualProductionWorkHours: "2",
    materials: [
      { materialVariantId: "100", actualQuantity: "1.5", supplyIds: [] },
    ],
    ...overrides,
  });
}

const messagesAt = (
  result: ReturnType<typeof parse>,
  path: (string | number)[],
) => {
  if (result.success) return [];
  return result.error.issues
    .filter((issue) => issue.path.join(".") === path.join("."))
    .map((issue) => issue.message);
};

const template: ProductTemplateModel = {
  id: 10,
  name: "Табурет",
  expected_production_work_hours: 2.5,
  materials: [{ material_variant_id: 100, quantity: 1.25 }],
  created_at: "2026-01-01T00:00:00.000Z",
};

test("template defaults copy material rows and expected hours", () => {
  expect(templateToFormValues(template)).toEqual({
    templateId: "10",
    actualProductionWorkHours: "2.5",
    materials: [
      { materialVariantId: "100", actualQuantity: "1.25", supplyIds: [] },
    ],
  });
});

test("template without expected hours leaves hours empty", () => {
  expect(
    templateToFormValues({ ...template, expected_production_work_hours: null })
      .actualProductionWorkHours,
  ).toBe("");
});

test("requires a template with material rows", () => {
  const result = parse({ templateId: "", materials: [] });

  expect(messagesAt(result, ["templateId"])).toEqual(["Выберите шаблон"]);
  expect(messagesAt(result, ["materials"])).toEqual(["Выберите шаблон"]);
});

test("accepts hours with a comma and three decimals", () => {
  const result = parse({ actualProductionWorkHours: "2,125" });

  expect(result.success && result.data.actualProductionWorkHours).toBe(2.125);
});

test("rejects negative hours", () => {
  expect(
    messagesAt(parse({ actualProductionWorkHours: "-1" }), [
      "actualProductionWorkHours",
    ]),
  ).toEqual(["Укажите часы производства"]);
});

test("rejects hours with four decimals", () => {
  expect(
    messagesAt(parse({ actualProductionWorkHours: "1.2345" }), [
      "actualProductionWorkHours",
    ]),
  ).toEqual(["Не больше трёх знаков после запятой"]);
});

test("rejects negative additional cost", () => {
  expect(
    messagesAt(parse({ additionalCost: "-1" }), ["additionalCost"]),
  ).toEqual(["Укажите дополнительные расходы"]);
});

test("limits batch count to 1 through 100", () => {
  expect(messagesAt(parse({ batch: true, count: "101" }), ["count"])).toEqual([
    "Укажите количество от 1 до 100",
  ]);
});

test("allows zero material quantity", () => {
  const result = parse({
    materials: [
      { materialVariantId: "101", actualQuantity: "0", supplyIds: [] },
    ],
  });

  expect(result.success && result.data.materials[0]?.actualQuantity).toBe(0);
});

test("requires whole pieces", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          { materialVariantId: "101", actualQuantity: "1.5", supplyIds: [] },
        ],
      }),
      ["materials", 0, "actualQuantity"],
    ),
  ).toEqual(["Количество в штуках должно быть целым"]);
});

test("rejects meters with four decimals", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          { materialVariantId: "100", actualQuantity: "1.2345", supplyIds: [] },
        ],
      }),
      ["materials", 0, "actualQuantity"],
    ),
  ).toEqual(["Не больше трёх знаков после запятой"]);
});

test("trims optional text in the validated draft", () => {
  const result = parse({ notes: "  заметка  ", modifications: "   " });

  expect(result.success && result.data).toMatchObject({
    notes: "заметка",
    modifications: undefined,
  });
});

test("allocation shares one supply pool across rows", () => {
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
