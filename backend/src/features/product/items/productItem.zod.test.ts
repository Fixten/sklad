import {
  productItemBatchCreateZ,
  productItemCreateZ,
  productItemPatchZ,
} from "./productItem.zod.js";

const baseCreate = {
  product_template_id: 1,
  actual_production_work_hours: "1.5",
  additional_cost: "10.50",
  materials: [{ material_variant_id: 1, actual_quantity: 2, supply_ids: [1] }],
};

describe("product item zod contracts", () => {
  test("create accepts both modes with their own material rows", () => {
    expect(
      productItemCreateZ.parse({ ...baseCreate, mode: "produce" }),
    ).toMatchObject({ mode: "produce" });
    expect(
      productItemCreateZ.parse({
        product_template_id: 1,
        actual_production_work_hours: 1.5,
        additional_cost: 0,
        mode: "record-existing",
        materials: [{ material_variant_id: 2, actual_quantity: "1.250" }],
      }),
    ).toMatchObject({ mode: "record-existing" });
  });

  test("create rejects unknown fields and record rows with supply ids", () => {
    expect(
      productItemCreateZ.safeParse({
        ...baseCreate,
        mode: "produce",
        extra: true,
      }).success,
    ).toBe(false);
    expect(
      productItemCreateZ.safeParse({
        product_template_id: 1,
        actual_production_work_hours: 1,
        additional_cost: 0,
        mode: "record-existing",
        materials: [
          { material_variant_id: 1, actual_quantity: 1, supply_ids: [1] },
        ],
      }).success,
    ).toBe(false);
  });

  test("patch keeps mode and template request-only and stays strict", () => {
    expect(productItemPatchZ.safeParse({ mode: "produce" }).success).toBe(
      false,
    );
    expect(
      productItemPatchZ.safeParse({ product_template_id: 1 }).success,
    ).toBe(false);
    expect(productItemPatchZ.safeParse({ extra: true }).success).toBe(false);
    expect(
      productItemPatchZ.safeParse({ actual_production_work_hours: "2" })
        .success,
    ).toBe(true);
  });

  test("batch count is bounded from 1 to 100", () => {
    const batch = (count: number) => ({
      product_template_id: 1,
      count,
      materials: baseCreate.materials,
      actual_production_work_hours: 1,
      additional_cost: 0,
    });
    expect(productItemBatchCreateZ.safeParse(batch(0)).success).toBe(false);
    expect(productItemBatchCreateZ.safeParse(batch(101)).success).toBe(false);
    expect(productItemBatchCreateZ.safeParse(batch(1)).success).toBe(true);
    expect(productItemBatchCreateZ.safeParse(batch(100)).success).toBe(true);
  });
});
