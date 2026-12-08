import { eq } from "drizzle-orm";

import { getTestDbWithMigrations } from "@/db/dbTestHelpers.js";
import { transaction } from "@/db/transaction.js";

import { materialSchema } from "../../material/material.schema.js";
import { materialTypeSchema } from "../../materialType/materialType.schema.js";
import { materialVariantSchema } from "../../materialVariant/materialVariant.schema.js";
import { productItemSchema } from "../items/productItem.schema.js";
import { TemplateMaterialRepository } from "../templateMaterials/templateMaterial.repository.js";
import { templateMaterialSchema } from "../templateMaterials/templateMaterial.schema.js";
import TemplateMaterialService from "../templateMaterials/templateMaterial.service.js";

import { ProductTemplateRepository } from "./productTemplate.repository.js";
import { productTemplateSchema } from "./productTemplate.schema.js";
import { ProductTemplateService } from "./productTemplate.service.js";

import type { TemplateMaterialInput } from "../templateMaterials/templateMaterial.service.js";
import type { TestDbWithMigrations } from "@/db/dbTestHelpers.js";

describe("ProductTemplate persistence", () => {
  let db: TestDbWithMigrations;
  let templates: ProductTemplateRepository;
  let materials: TemplateMaterialService;
  let service: ProductTemplateService;
  let piecesVariantId: number;
  let metersVariantId: number;
  let templateSeq = 0;

  beforeEach(() => {
    db = getTestDbWithMigrations();
    templates = new ProductTemplateRepository(db);
    materials = new TemplateMaterialService(new TemplateMaterialRepository(db));
    service = new ProductTemplateService(templates, materials, (operation) =>
      transaction(operation, db.client),
    );
    templateSeq = 0;

    const [materialType] = db.client
      .insert(materialTypeSchema)
      .values({ name: "Wood" })
      .returning()
      .all();
    const [material] = db.client
      .insert(materialSchema)
      .values({ name: "Oak", material_type_id: materialType!.id })
      .returning()
      .all();
    const [pieces] = db.client
      .insert(materialVariantSchema)
      .values({ name: "Board", material_id: material!.id, unit: "pieces" })
      .returning()
      .all();
    const [meters] = db.client
      .insert(materialVariantSchema)
      .values({ name: "Strip", material_id: material!.id, unit: "meters" })
      .returning()
      .all();
    piecesVariantId = pieces!.id;
    metersVariantId = meters!.id;
  });

  afterEach(() => {
    db.close();
  });

  function addTemplate(materialsInput: TemplateMaterialInput[] = []) {
    templateSeq += 1;
    return service.create({
      name: `Shelf ${String(templateSeq)}`,
      materials: materialsInput.map((material) => ({
        material_variant_id: material.material_variant_id,
        quantity:
          material.default_quantity === 1250
            ? "1.250"
            : material.default_quantity,
      })),
    });
  }

  test("creates a template and its materials together", () => {
    const created = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
      { material_variant_id: metersVariantId, default_quantity: 1250 },
    ]);

    expect(templates.getById(created.id).name).toBe("Shelf 1");
    expect(materials.getMaterials(created.id)).toEqual([
      expect.objectContaining({
        product_template_id: created.id,
        material_variant_id: piecesVariantId,
        default_quantity: 4,
        unit: "pieces",
      }),
      expect.objectContaining({
        material_variant_id: metersVariantId,
        default_quantity: 1250,
        unit: "meters",
      }),
    ]);
  });

  test("rolls back template creation when a material insert fails", () => {
    expect(() => {
      transaction(() => {
        const created = templates.create({
          name: "Shelf",
          description: null,
          production_instructions: null,
          drawing_description: null,
          expected_production_work_hours: null,
          development_work_hours: null,
        });
        materials.replaceForTemplate(created.id, [
          { material_variant_id: 999999, default_quantity: 1 },
        ]);
      }, db.client);
    }).toThrow();

    expect(templates.getAll()).toEqual([]);
  });

  test("replaces materials by adding, changing and removing rows", () => {
    const created = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
    ]);

    service.update(created.id, {
      materials: [{ material_variant_id: metersVariantId, quantity: "0.750" }],
    });

    expect(materials.getMaterials(created.id)).toEqual([
      expect.objectContaining({
        material_variant_id: metersVariantId,
        default_quantity: 750,
        unit: "meters",
      }),
    ]);

    service.update(created.id, { materials: [] });

    expect(materials.getMaterials(created.id)).toEqual([]);
  });

  test("rejects a duplicate variant without writing", () => {
    const created = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
    ]);

    expect(() =>
      service.update(created.id, {
        materials: [
          { material_variant_id: metersVariantId, quantity: 1 },
          { material_variant_id: metersVariantId, quantity: 1 },
        ],
      }),
    ).toThrow();
    expect(materials.getMaterials(created.id)).toEqual([
      expect.objectContaining({
        material_variant_id: piecesVariantId,
        default_quantity: 4,
      }),
    ]);
  });

  test("rejects a zero default quantity through the database check", () => {
    const created = addTemplate();

    expect(() =>
      db.client
        .insert(templateMaterialSchema)
        .values({
          product_template_id: created.id,
          material_variant_id: piecesVariantId,
          default_quantity: 0,
        })
        .run(),
    ).toThrow();
    expect(materials.getMaterials(created.id)).toEqual([]);
  });

  test("groups materials for several templates", () => {
    const first = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
    ]);
    const second = addTemplate([
      { material_variant_id: metersVariantId, default_quantity: 1250 },
    ]);
    addTemplate();

    const grouped = materials.getMaterialsFor([first.id, second.id]);

    expect(grouped.get(first.id)).toHaveLength(1);
    expect(grouped.get(second.id)).toHaveLength(1);
    expect(grouped.size).toBe(2);
    expect(materials.getMaterialsFor([])).toEqual(new Map());
  });

  test("hasProductItems is false without items and true with an item", () => {
    const created = addTemplate();
    expect(templates.hasProductItems(created.id)).toBe(false);

    db.client
      .insert(productItemSchema)
      .values({ product_template_id: created.id })
      .run();

    expect(templates.hasProductItems(created.id)).toBe(true);
  });

  test("hard delete removes the template and its materials", () => {
    const created = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
    ]);

    service.delete(created.id);

    expect(
      db.client
        .select()
        .from(productTemplateSchema)
        .where(eq(productTemplateSchema.id, created.id))
        .get(),
    ).toBeUndefined();
    expect(materials.getMaterials(created.id)).toEqual([]);
  });

  test("cascades child removal when the parent is deleted directly", () => {
    const created = addTemplate([
      { material_variant_id: piecesVariantId, default_quantity: 4 },
    ]);

    db.client
      .delete(productTemplateSchema)
      .where(eq(productTemplateSchema.id, created.id))
      .run();

    expect(
      db.client
        .select()
        .from(templateMaterialSchema)
        .where(eq(templateMaterialSchema.product_template_id, created.id))
        .all(),
    ).toEqual([]);
  });
});
