import { expect, test } from "vitest";

import { createUnitFormSchema, type VariantRule } from "./unitFormSchema";
import { emptyUnitFormValues, type UnitFormValues } from "./unitFormValues";

const rules: Record<number, VariantRule> = {
  100: { unit: "meters", hidden: false },
  101: { unit: "pieces", hidden: false },
  102: { unit: "square_meters", hidden: false },
  103: { unit: "meters", hidden: true },
};

const schema = createUnitFormSchema((id) => rules[id]);

const base: UnitFormValues = {
  ...emptyUnitFormValues,
  actualProductionWorkHours: "2",
  materials: [
    {
      materialVariantId: "100",
      actualQuantity: "1.5",
      length: "",
      width: "",
      supplyIds: ["200"],
    },
  ],
};

function parse(overrides: Partial<UnitFormValues> = {}) {
  return schema.safeParse({ ...base, ...overrides });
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

const rootMessages = (result: ReturnType<typeof parse>) =>
  result.success
    ? []
    : result.error.issues
        .filter((issue) => issue.path.length === 1 && issue.path[0] === "root")
        .map((issue) => issue.message);

test("accepts a zero material quantity", () => {
  const result = parse({
    materials: [
      {
        materialVariantId: "101",
        actualQuantity: "0",
        length: "",
        width: "",
        supplyIds: [],
      },
    ],
  });

  expect(result.success && result.data.materials[0]?.actualQuantity).toBe(0);
});

test("requires whole pieces", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          {
            materialVariantId: "101",
            actualQuantity: "1.5",
            length: "",
            width: "",
            supplyIds: ["202"],
          },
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
          {
            materialVariantId: "100",
            actualQuantity: "1.2345",
            length: "",
            width: "",
            supplyIds: ["200"],
          },
        ],
      }),
      ["materials", 0, "actualQuantity"],
    ),
  ).toEqual(["Не больше трёх знаков после запятой"]);
});

test("rejects a negative material quantity", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          {
            materialVariantId: "100",
            actualQuantity: "-1",
            length: "",
            width: "",
            supplyIds: ["200"],
          },
        ],
      }),
      ["materials", 0, "actualQuantity"],
    ),
  ).toEqual(["Количество не может быть отрицательным"]);
});

test("requires a supply for every positive produced row", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          {
            materialVariantId: "100",
            actualQuantity: "1",
            length: "",
            width: "",
            supplyIds: [],
          },
        ],
      }),
      ["materials", 0, "supplyIds"],
    ),
  ).toEqual(["Выберите поставку"]);
});

test("does not require supplies when recording an existing unit", () => {
  const result = parse({
    mode: "record-existing",
    materials: [
      {
        materialVariantId: "100",
        actualQuantity: "1",
        length: "",
        width: "",
        supplyIds: [],
      },
    ],
  });

  expect(result.success).toBe(true);
});

test("rejects the same supply twice in one row", () => {
  expect(
    messagesAt(
      parse({
        materials: [
          {
            materialVariantId: "100",
            actualQuantity: "1",
            length: "",
            width: "",
            supplyIds: ["200", "200"],
          },
        ],
      }),
      ["materials", 0, "supplyIds"],
    ),
  ).toEqual(["Поставка выбрана несколько раз в одной строке."]);
});

test("limits the production quantity to 1 through 100", () => {
  expect(messagesAt(parse({ count: "101" }), ["count"])).toEqual([
    "Количество должно быть от 1 до 100",
  ]);
  expect(messagesAt(parse({ count: "0" }), ["count"])).toEqual([
    "Количество должно быть от 1 до 100",
  ]);
  expect(messagesAt(parse({ count: "1.5" }), ["count"])).toEqual([
    "Количество должно быть от 1 до 100",
  ]);
});

test("ignores the production quantity in the existing mode", () => {
  const result = parse({ mode: "record-existing", count: "" });

  expect(result.success).toBe(true);
});

test("rejects negative hours", () => {
  expect(
    messagesAt(parse({ actualProductionWorkHours: "-1" }), [
      "actualProductionWorkHours",
    ]),
  ).toEqual(["Часы не могут быть отрицательными"]);
});

test("allows empty hours when recording an existing unit", () => {
  const result = parse({
    mode: "record-existing",
    actualProductionWorkHours: "",
  });

  expect(result.success && result.data.actualProductionWorkHours).toBe(0);
});

test("requires hours when producing", () => {
  expect(
    messagesAt(parse({ actualProductionWorkHours: "" }), [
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

test("derives a square meter quantity from the dimensions", () => {
  const result = parse({
    materials: [
      {
        materialVariantId: "102",
        actualQuantity: "2",
        length: "1.5",
        width: "2",
        supplyIds: ["204"],
      },
    ],
  });

  expect(result.success && result.data.materials[0]?.actualQuantity).toBe(3);
});

test("points at the missing dimension", () => {
  const result = parse({
    materials: [
      {
        materialVariantId: "102",
        actualQuantity: "2",
        length: "1.5",
        width: "",
        supplyIds: ["204"],
      },
    ],
  });

  expect(messagesAt(result, ["materials", 0, "width"])).toEqual([
    "Укажите длину и ширину до трёх знаков",
  ]);
});

test("blocks a hidden material variant", () => {
  const result = parse({
    materials: [
      {
        materialVariantId: "103",
        actualQuantity: "1",
        length: "",
        width: "",
        supplyIds: ["200"],
      },
    ],
  });

  expect(rootMessages(result)).toEqual([
    "Скрыто, восстановите, чтобы продолжить.",
  ]);
});

test("trims optional text in the validated draft", () => {
  const result = parse({ notes: "  заметка  ", modifications: "   " });

  expect(result.success && result.data).toMatchObject({
    notes: "заметка",
    modifications: undefined,
  });
});
