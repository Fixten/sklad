import { expect, test } from "vitest";

import { createTemplateFormSchema, templateFormDefaults } from "./schema";

const schema = createTemplateFormSchema(() => "square_meters");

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
