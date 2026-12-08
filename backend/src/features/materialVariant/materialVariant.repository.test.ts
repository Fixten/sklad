import { getTestDbWithMigrations } from "@/db/dbTestHelpers.js";

import { materialSchema } from "../material/material.schema.js";
import { materialTypeSchema } from "../materialType/materialType.schema.js";
import { productItemSchema } from "../product/items/productItem.schema.js";
import { materialUsageSchema } from "../product/materialUsages/materialUsage.schema.js";
import { templateMaterialSchema } from "../product/templateMaterials/templateMaterial.schema.js";
import { productTemplateSchema } from "../product/templates/productTemplate.schema.js";

import { MaterialVariantRepository } from "./materialVariant.repository.js";
import { materialVariantSchema } from "./materialVariant.schema.js";

import type { TestDbWithMigrations } from "@/db/dbTestHelpers.js";

describe("MaterialVariantRepository", () => {
  let db: TestDbWithMigrations;
  let repository: MaterialVariantRepository;
  let variantId: number;
  let otherVariantId: number;
  let templateSeq = 0;

  beforeEach(() => {
    db = getTestDbWithMigrations();
    repository = new MaterialVariantRepository(db);
    templateSeq = 0;

    const [materialType] = db.client
      .insert(materialTypeSchema)
      .values({ name: "Wood" })
      .returning()
      .all();
    const [material] = db.client
      .insert(materialSchema)
      .values({ name: "Birch", material_type_id: materialType!.id })
      .returning()
      .all();
    const [variant] = db.client
      .insert(materialVariantSchema)
      .values({ name: "2 m", material_id: material!.id, unit: "meters" })
      .returning()
      .all();
    const [other] = db.client
      .insert(materialVariantSchema)
      .values({ name: "3 m", material_id: material!.id, unit: "meters" })
      .returning()
      .all();
    variantId = variant!.id;
    otherVariantId = other!.id;
  });

  afterEach(() => {
    db.close();
  });

  function addUsage(forVariantId: number) {
    templateSeq += 1;
    const [template] = db.client
      .insert(productTemplateSchema)
      .values({ name: `Shelf ${String(templateSeq)}` })
      .returning()
      .all();
    const [item] = db.client
      .insert(productItemSchema)
      .values({ product_template_id: template!.id })
      .returning()
      .all();
    db.client
      .insert(materialUsageSchema)
      .values({
        product_item_id: item!.id,
        material_variant_id: forVariantId,
        actual_quantity: 1,
      })
      .returning()
      .all();
  }

  function addTemplateReference(forVariantId: number) {
    templateSeq += 1;
    const [template] = db.client
      .insert(productTemplateSchema)
      .values({ name: `Template ${String(templateSeq)}` })
      .returning()
      .all();
    db.client
      .insert(templateMaterialSchema)
      .values({
        product_template_id: template!.id,
        material_variant_id: forVariantId,
        default_quantity: 1000,
      })
      .run();
  }

  test("hasTemplateReferences is false without template materials", () => {
    expect(repository.hasTemplateReferences(variantId)).toBe(false);
  });

  test("hasTemplateReferences detects a default without counting historical usage", () => {
    addTemplateReference(variantId);

    expect(repository.hasTemplateReferences(variantId)).toBe(true);
    expect(repository.hasTemplateReferences(otherVariantId)).toBe(false);
    expect(repository.hasUsage(variantId)).toBe(false);
  });

  test("returns false when the variant has no usages", () => {
    expect(repository.hasUsage(variantId)).toBe(false);
  });

  test("returns true with one usage and stays true with several", () => {
    addUsage(variantId);
    expect(repository.hasUsage(variantId)).toBe(true);
    addUsage(variantId);
    expect(repository.hasUsage(variantId)).toBe(true);
  });

  test("does not count usages of another variant", () => {
    addUsage(otherVariantId);
    expect(repository.hasUsage(variantId)).toBe(false);
    expect(repository.hasUsage(otherVariantId)).toBe(true);
  });

  test("updatePhoto persists and clears the reference pair", () => {
    repository.updatePhoto(variantId, {
      photo_file: "a.jpg",
      photo_content_type: "image/jpeg",
    });
    expect(repository.getById(variantId)).toMatchObject({
      photo_file: "a.jpg",
      photo_content_type: "image/jpeg",
    });

    repository.updatePhoto(variantId, {
      photo_file: null,
      photo_content_type: null,
    });
    expect(repository.getById(variantId)).toMatchObject({
      photo_file: null,
      photo_content_type: null,
    });
  });

  test("database rejects a half-set photo pair", () => {
    const materialId = repository.getById(variantId).material_id;
    expect(() =>
      db.client
        .insert(materialVariantSchema)
        .values({
          name: "half",
          unit: "pieces",
          material_id: materialId,
          photo_file: "a.jpg",
        })
        .run(),
    ).toThrow(/CHECK constraint failed/u);
  });
});
