import { getTestDbWithMigrations } from "@/db/dbTestHelpers.js";
import { transaction } from "@/db/transaction.js";

import { materialSchema } from "../../material/material.schema.js";
import { materialTypeSchema } from "../../materialType/materialType.schema.js";
import { materialVariantSchema } from "../../materialVariant/materialVariant.schema.js";
import { productItemSchema } from "../../product/items/productItem.schema.js";
import { materialUsageSchema } from "../../product/materialUsages/materialUsage.schema.js";
import { productTemplateSchema } from "../../product/templates/productTemplate.schema.js";
import { supplySchema } from "../supply.schema.js";

import { SupplyConsumptionRepository } from "./supplyConsumption.repository.js";
import { supplyConsumptionSchema } from "./supplyConsumption.schema.js";

import type { TestDbWithMigrations } from "@/db/dbTestHelpers.js";

describe("SupplyConsumptionRepository", () => {
  let db: TestDbWithMigrations;
  let repository: SupplyConsumptionRepository;
  let variantId: number;
  let itemId: number;

  beforeEach(() => {
    db = getTestDbWithMigrations();
    repository = new SupplyConsumptionRepository(db);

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
    const [template] = db.client
      .insert(productTemplateSchema)
      .values({ name: "Shelf" })
      .returning()
      .all();
    const [item] = db.client
      .insert(productItemSchema)
      .values({ product_template_id: template!.id })
      .returning()
      .all();
    variantId = variant!.id;
    itemId = item!.id;
  });

  afterEach(() => {
    db.close();
  });

  function addUsage() {
    const [usage] = db.client
      .insert(materialUsageSchema)
      .values({
        product_item_id: itemId,
        material_variant_id: variantId,
        actual_quantity: 0,
      })
      .returning()
      .all();
    return usage!.id;
  }

  function addConsumption(usageId: number) {
    const [supply] = db.client
      .insert(supplySchema)
      .values({
        purchase_price: 100,
        quantity: 10,
        material_variant_id: variantId,
      })
      .returning()
      .all();
    db.client
      .insert(supplyConsumptionSchema)
      .values({
        material_usage_id: usageId,
        supply_id: supply!.id,
        consumed_quantity: 1,
      })
      .run();
  }

  test("deleteForUsages succeeds when the usage has no consumptions", () => {
    const usageId = addUsage();

    const deleted = transaction(
      (tx) => repository.deleteForUsages([usageId], tx),
      db.client,
    );

    expect(deleted).toBe(true);
    expect(repository.getForUsages([usageId])).toEqual([]);
    expect(db.client.select().from(materialUsageSchema).all()).toHaveLength(1);
  });

  test("deleteForUsages removes only the given usages' consumptions", () => {
    const usageId = addUsage();
    const otherUsageId = addUsage();
    addConsumption(usageId);
    addConsumption(otherUsageId);

    expect(repository.deleteForUsages([usageId])).toBe(true);
    expect(repository.getForUsages([usageId])).toEqual([]);
    expect(repository.getForUsages([otherUsageId])).toHaveLength(1);
  });
});
