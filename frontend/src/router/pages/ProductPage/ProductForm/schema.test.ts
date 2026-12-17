import { expect, test } from "vitest";

import type { Unit } from "@/features/units";

import { createTemplateFormSchema, templateFormDefaults } from "./schema";

const variantRule = (unit: Unit, hidden = false) => ({ unit, hidden });
const schema = createTemplateFormSchema(() => variantRule("square_meters"));

const parse = (quantity: string, length: string, width: string) =>
  schema.safeParse({
    ...templateFormDefaults,
    name: "Лист",
    materials: [{ variantId: "104", quantity, length, width }],
  });

function dataOf(result: ReturnType<typeof parse>) {
  expect(result.success).toBe(true);

  return result.success ? result.data : undefined;
}

function issuesOf(result: ReturnType<typeof parse>) {
  expect(result.success).toBe(false);

  return result.success ? [] : result.error.issues;
}

test("submits the calculated area for a square-meter material row", () => {
  expect(dataOf(parse("", "2", "2.5"))?.materials[0]?.quantity).toBe(5);
});

test("keeps the saved quantity when dimensions are empty", () => {
  expect(dataOf(parse("2.5", "", ""))?.materials[0]?.quantity).toBe(2.5);
});

test("blocks saving when only one dimension is filled", () => {
  const paths = issuesOf(parse("2.5", "", "2")).map((issue) =>
    issue.path.join("."),
  );

  expect(paths).toContain("materials.0.length");
});

const pieceSchema = createTemplateFormSchema(() => variantRule("pieces"));

const parseValues = (
  patch: Partial<typeof templateFormDefaults> = {},
  unitSchema = schema,
) =>
  unitSchema.safeParse({ ...templateFormDefaults, name: "Изделие", ...patch });

const messagesOf = (result: ReturnType<typeof parseValues>) =>
  result.success ? [] : result.error.issues.map((issue) => issue.message);

test("requires a name", () => {
  expect(messagesOf(parseValues({ name: "" }))).toContain("Укажите название");
});

test("rejects negative hours", () => {
  expect(messagesOf(parseValues({ expectedProductionHours: "-1" }))).toContain(
    "Часы не могут быть отрицательными",
  );
});

test("requires a variant and a quantity for a material row", () => {
  const messages = messagesOf(
    parseValues({
      materials: [{ variantId: "", quantity: "", length: "", width: "" }],
    }),
  );

  expect(messages).toContain("Выберите вариант");
  expect(messages).toContain("Укажите количество");
});

test("requires whole pieces", () => {
  const messages = messagesOf(
    parseValues(
      {
        materials: [
          { variantId: "104", quantity: "1.5", length: "", width: "" },
        ],
      },
      pieceSchema,
    ),
  );

  expect(messages).toContain("Количество в штуках должно быть целым");
});

test("blocks saving while a hidden variant row remains", () => {
  const hiddenSchema = createTemplateFormSchema(() =>
    variantRule("pieces", true),
  );
  const messages = messagesOf(
    parseValues(
      {
        materials: [{ variantId: "104", quantity: "2", length: "", width: "" }],
      },
      hiddenSchema,
    ),
  );

  expect(messages).toContain("Скрыто, восстановите, чтобы продолжить.");
});

test("keeps zero hours and clears empty hours", () => {
  const withZero = dataOf(parseValues({ expectedProductionHours: "0" }));
  expect(withZero?.expected_production_work_hours).toBe(0);

  const cleared = dataOf(parseValues({ expectedProductionHours: "" }));
  expect(cleared?.expected_production_work_hours).toBeNull();
});

test("rejects hours with more than three decimal places", () => {
  expect(messagesOf(parseValues({ developmentHours: "1.2345" }))).toContain(
    "Не больше трёх знаков после запятой",
  );
});

test("rejects the same variant twice", () => {
  const messages = messagesOf(
    parseValues({
      materials: [
        { variantId: "104", quantity: "1", length: "", width: "" },
        { variantId: "104", quantity: "2", length: "", width: "" },
      ],
    }),
  );

  expect(messages).toContain("Этот вариант уже добавлен.");
});

test("rejects meters with more than three decimal places", () => {
  const meterSchema = createTemplateFormSchema(() => variantRule("meters"));
  const messages = messagesOf(
    parseValues(
      {
        materials: [
          { variantId: "104", quantity: "1.2345", length: "", width: "" },
        ],
      },
      meterSchema,
    ),
  );

  expect(messages).toContain("Не больше трёх знаков после запятой");
});
