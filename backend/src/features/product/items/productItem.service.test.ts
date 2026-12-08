import { eq } from "drizzle-orm";

import { ErrorMessages } from "@/constants/Errors.js";
import { getTestDbWithMigrations } from "@/db/dbTestHelpers.js";
import { transaction } from "@/db/transaction.js";
import { materialSchema } from "@/features/material/material.schema.js";
import { materialTypeSchema } from "@/features/materialType/materialType.schema.js";
import { materialVariantSchema } from "@/features/materialVariant/materialVariant.schema.js";
import { MaterialUsageRepository } from "@/features/product/materialUsages/materialUsage.repository.js";
import { materialUsageSchema } from "@/features/product/materialUsages/materialUsage.schema.js";
import MaterialUsageService from "@/features/product/materialUsages/materialUsage.service.js";
import { RepairDetailsRepository } from "@/features/product/repairDetails/repairDetails.repository.js";
import RepairDetailsService from "@/features/product/repairDetails/repairDetails.service.js";
import { ReservedDetailsRepository } from "@/features/product/reservedDetails/reservedDetails.repository.js";
import ReservedDetailsService from "@/features/product/reservedDetails/reservedDetails.service.js";
import { SoldDetailsRepository } from "@/features/product/soldDetails/soldDetails.repository.js";
import SoldDetailsService from "@/features/product/soldDetails/soldDetails.service.js";
import { ProductItemStatusRepository } from "@/features/product/status/productItemStatus.repository.js";
import { productItemStatusSchema } from "@/features/product/status/productItemStatus.schema.js";
import ProductItemStatusService from "@/features/product/status/productItemStatus.service.js";
import SettingsService from "@/features/settings/settings.service.js";
import { SupplyConsumptionRepository } from "@/features/supply/consumption/supplyConsumption.repository.js";
import { supplyConsumptionSchema } from "@/features/supply/consumption/supplyConsumption.schema.js";
import SupplyConsumptionService from "@/features/supply/consumption/supplyConsumption.service.js";
import { SupplyRepository } from "@/features/supply/supply.repository.js";
import { supplySchema } from "@/features/supply/supply.schema.js";
import SupplyService from "@/features/supply/supply.service.js";

import { TemplateMaterialRepository } from "../templateMaterials/templateMaterial.repository.js";
import { templateMaterialSchema } from "../templateMaterials/templateMaterial.schema.js";
import TemplateMaterialService from "../templateMaterials/templateMaterial.service.js";
import { ProductTemplateRepository } from "../templates/productTemplate.repository.js";
import { productTemplateSchema } from "../templates/productTemplate.schema.js";
import { ProductTemplateService } from "../templates/productTemplate.service.js";

import { ProductItemRepository } from "./productItem.repository.js";
import { productItemSchema } from "./productItem.schema.js";
import { ProductItemService } from "./productItem.service.js";

import type { ProduceItemCreate } from "./productItem.zod.js";
import type { TestDbWithMigrations } from "@/db/dbTestHelpers.js";

const HOURS = "2.500";
const ADDITIONAL_COST = "50.50";

interface Harness {
  db: TestDbWithMigrations;
  service: ProductItemService;
  items: ProductItemRepository;
  usages: MaterialUsageService;
  consumptions: SupplyConsumptionRepository;
  status: ProductItemStatusService;
  supply: SupplyService;
  templateId: number;
  variantId: number;
  otherVariantId: number;
  addSupply: (quantity: number, price: number) => number;
}

function setup(hourlyRate = 10000): Harness {
  const db = getTestDbWithMigrations();
  const [type] = db.client
    .insert(materialTypeSchema)
    .values({ name: "Wood" })
    .returning()
    .all();
  const [material] = db.client
    .insert(materialSchema)
    .values({ name: "Oak", material_type_id: type!.id })
    .returning()
    .all();
  const [variant] = db.client
    .insert(materialVariantSchema)
    .values({ name: "Board", material_id: material!.id, unit: "pieces" })
    .returning()
    .all();
  const [other] = db.client
    .insert(materialVariantSchema)
    .values({ name: "Strip", material_id: material!.id, unit: "pieces" })
    .returning()
    .all();
  const [template] = db.client
    .insert(productTemplateSchema)
    .values({ name: "Shelf", expected_production_work_hours: 2500 })
    .returning()
    .all();
  db.client
    .insert(templateMaterialSchema)
    .values({
      product_template_id: template!.id,
      material_variant_id: variant!.id,
      default_quantity: 3,
    })
    .run();

  const items = new ProductItemRepository(db);
  const usages = new MaterialUsageService(new MaterialUsageRepository(db));
  const consumptions = new SupplyConsumptionRepository(db);
  const status = new ProductItemStatusService(
    new ProductItemStatusRepository(db),
    new SoldDetailsService(new SoldDetailsRepository(db)),
    new RepairDetailsService(new RepairDetailsRepository(db)),
    new ReservedDetailsService(new ReservedDetailsRepository(db)),
    (operation) => transaction(operation, db.client),
  );
  const templates = new ProductTemplateService(
    new ProductTemplateRepository(db),
    new TemplateMaterialService(new TemplateMaterialRepository(db)),
    (operation) => transaction(operation, db.client),
  );
  const supply = new SupplyService(
    new SupplyRepository(db),
    new SupplyConsumptionService(consumptions),
  );
  const settings: Pick<SettingsService, "getConfig"> = {
    getConfig: () => ({
      id: 1,
      work_hour_cost: hourlyRate,
      created_at: new Date(),
      updated_at: null,
      deleted_at: null,
    }),
  };
  const runTransaction: typeof transaction = (operation) =>
    db.client.transaction(operation, { behavior: "immediate" });

  return {
    db,
    items,
    usages,
    consumptions,
    status,
    supply,
    service: new ProductItemService(
      items,
      usages,
      templates,
      supply,
      status,
      settings,
      runTransaction,
    ),
    templateId: template!.id,
    variantId: variant!.id,
    otherVariantId: other!.id,
    addSupply: (quantity, price) => {
      const [row] = db.client
        .insert(supplySchema)
        .values({
          material_variant_id: variant!.id,
          quantity,
          purchase_price: price,
        })
        .returning()
        .all();
      return row!.id;
    },
  };
}

function produce(
  supplyIds: number[],
  actualQuantity: number,
  overrides: Partial<ProduceItemCreate> = {},
): ProduceItemCreate {
  return {
    mode: "produce",
    product_template_id: 1,
    actual_production_work_hours: HOURS,
    additional_cost: ADDITIONAL_COST,
    materials: [
      {
        material_variant_id: 1,
        actual_quantity: actualQuantity,
        supply_ids: supplyIds,
      },
    ],
    ...overrides,
  };
}

describe("ProductItemService", () => {
  let h: Harness;

  beforeEach(() => {
    h = setup();
  });

  afterEach(() => {
    h.db.close();
  });

  test("allocates produce quantity in selected order and derives cost", () => {
    const first = h.addSupply(5, 50000);
    const second = h.addSupply(5, 100000);

    const created = h.service.create({
      ...produce([first, second], 7, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 7,
            supply_ids: [first, second],
          },
        ],
      }),
    });

    expect(created.status).toBe("In stock");
    expect(created.is_recorded_existing).toBe(false);
    expect(
      created.materials[0]?.consumptions.map((c) => [
        c.supply_id,
        c.consumed_quantity,
      ]),
    ).toEqual([
      [first, 5],
      [second, 2],
    ]);
    expect(h.supply.get(first).remaining_quantity).toBe(0);
    expect(h.supply.get(second).remaining_quantity).toBe(3);
    expect(created.cost).toEqual({
      material_cost: 900,
      labor_cost: 250,
      additional_cost: 50.5,
      total_cost: 1200.5,
    });
  });

  test("fails the whole create when selected supplies are insufficient", () => {
    const first = h.addSupply(5, 50000);
    const second = h.addSupply(5, 100000);

    expect(() =>
      h.service.create({
        ...produce([first, second], 11, {
          product_template_id: h.templateId,
          materials: [
            {
              material_variant_id: h.variantId,
              actual_quantity: 11,
              supply_ids: [first, second],
            },
          ],
        }),
      }),
    ).toThrow(ErrorMessages.INSUFFICIENT_SUPPLY_STOCK);
    expect(h.items.getAll()).toEqual([]);
    expect(h.supply.get(first).remaining_quantity).toBe(5);
  });

  test("record-existing creates no consumptions, keeps stock and has no cost", () => {
    const first = h.addSupply(5, 50000);

    const created = h.service.create({
      mode: "record-existing",
      product_template_id: h.templateId,
      actual_production_work_hours: HOURS,
      additional_cost: ADDITIONAL_COST,
      materials: [{ material_variant_id: h.variantId, actual_quantity: 7 }],
    });

    expect(created.is_recorded_existing).toBe(true);
    expect(created.cost).toBeNull();
    expect(created.actual_production_work_hours).toBe(2.5);
    expect(created.additional_cost).toBe(50.5);
    expect(created.materials[0]?.consumptions).toEqual([]);
    expect(h.supply.get(first).remaining_quantity).toBe(5);
    expect(h.consumptions.getForUsages([created.materials[0]!.id])).toEqual([]);
  });

  test("batch shares one pool per material and is all-or-nothing", () => {
    const first = h.addSupply(5, 50000);
    const second = h.addSupply(5, 100000);
    const third = h.addSupply(5, 150000);
    const input = {
      product_template_id: h.templateId,
      count: 3,
      actual_production_work_hours: HOURS,
      additional_cost: 0,
      materials: [
        {
          material_variant_id: h.variantId,
          actual_quantity: 4,
          supply_ids: [first, second, third],
        },
      ],
    };

    const created = h.service.createBatch(input);

    expect(created).toHaveLength(3);
    expect(
      created.map((item) =>
        item.materials[0]?.consumptions.map((c) => [
          c.supply_id,
          c.consumed_quantity,
        ]),
      ),
    ).toEqual([
      [[first, 4]],
      [
        [first, 1],
        [second, 3],
      ],
      [
        [second, 2],
        [third, 2],
      ],
    ]);
    expect(h.supply.get(first).remaining_quantity).toBe(0);
    expect(h.supply.get(second).remaining_quantity).toBe(0);
    expect(h.supply.get(third).remaining_quantity).toBe(3);

    expect(() => h.service.createBatch({ ...input, count: 4 })).toThrow(
      ErrorMessages.INSUFFICIENT_SUPPLY_STOCK,
    );
    expect(h.items.getAll()).toHaveLength(3);
    expect(
      h.db.client.select().from(supplyConsumptionSchema).all(),
    ).toHaveLength(5);
    expect(h.supply.get(first).remaining_quantity).toBe(0);
    expect(h.supply.get(second).remaining_quantity).toBe(0);
    expect(h.supply.get(third).remaining_quantity).toBe(3);
  });

  test("produce edit releases the old allocation and reallocates", () => {
    const first = h.addSupply(5, 50000);
    const second = h.addSupply(5, 100000);
    const third = h.addSupply(5, 150000);
    const created = h.service.create({
      ...produce([first, second], 7, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 7,
            supply_ids: [first, second],
          },
        ],
      }),
    });

    const updated = h.service.update(created.id, {
      materials: [
        {
          material_variant_id: h.variantId,
          actual_quantity: 7,
          supply_ids: [third, second],
        },
      ],
    });

    expect(
      updated.materials[0]?.consumptions.map((c) => [
        c.supply_id,
        c.consumed_quantity,
      ]),
    ).toEqual([
      [third, 5],
      [second, 2],
    ]);
    expect(h.supply.get(first).remaining_quantity).toBe(5);
    expect(h.supply.get(second).remaining_quantity).toBe(3);
    expect(h.supply.get(third).remaining_quantity).toBe(0);
    expect(
      h.consumptions.getForUsages(
        h.usages.getForItem(created.id).map((u) => u.id),
      ),
    ).toHaveLength(2);
  });

  test("hard delete removes all dependent rows and restores stock", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 3, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 3,
            supply_ids: [first],
          },
        ],
      }),
    });

    h.service.delete(created.id);

    expect(h.items.getAll()).toEqual([]);
    expect(h.usages.getForItem(created.id)).toEqual([]);
    expect(h.consumptions.getForUsages([created.materials[0]!.id])).toEqual([]);
    expect(h.db.client.select().from(productItemStatusSchema).all()).toEqual(
      [],
    );
    expect(h.supply.get(first).remaining_quantity).toBe(5);
  });

  test("creates exactly one open In stock period", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 1, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    });

    const history = h.db.client
      .select()
      .from(productItemStatusSchema)
      .where(eq(productItemStatusSchema.product_item_id, created.id))
      .all();
    expect(history).toHaveLength(1);
    expect(history[0]?.status).toBe("In stock");
    expect(history[0]?.ended_at).toBeNull();
  });

  test("list and get return stored inputs for both modes", () => {
    const first = h.addSupply(5, 50000);
    const produced = h.service.create({
      ...produce([first], 1, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    });
    const recorded = h.service.create({
      mode: "record-existing",
      product_template_id: h.templateId,
      actual_production_work_hours: 1,
      additional_cost: 0,
      materials: [{ material_variant_id: h.variantId, actual_quantity: 2 }],
    });

    expect(h.service.getAll().map((item) => item.id)).toEqual([
      produced.id,
      recorded.id,
    ]);
    expect(h.service.get(recorded.id).additional_cost).toBe(0);
    expect(h.service.get(produced.id).materials[0]?.unit).toBe("pieces");
  });

  test("zero quantity allocates nothing", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 0, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 0,
            supply_ids: [first],
          },
        ],
      }),
    });

    expect(created.materials[0]?.consumptions).toEqual([]);
    expect(created.cost?.material_cost).toBe(0);
    expect(h.supply.get(first).remaining_quantity).toBe(5);
  });

  test("rejects unknown variants, duplicates and deleted supplies", () => {
    const first = h.addSupply(5, 50000);
    const input = produce([first], 1, {
      product_template_id: h.templateId,
      materials: [
        {
          material_variant_id: h.variantId,
          actual_quantity: 1,
          supply_ids: [first],
        },
      ],
    });

    expect(() =>
      h.service.create({
        ...input,
        materials: [
          {
            material_variant_id: h.otherVariantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    ).toThrow(ErrorMessages.MATERIALS_DO_NOT_MATCH_TEMPLATE);
    expect(() =>
      h.service.create({
        ...input,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first, first],
          },
        ],
      }),
    ).toThrow(ErrorMessages.DUPLICATE_SUPPLY_SELECTION);

    h.db.client
      .update(supplySchema)
      .set({ deleted_at: new Date() })
      .where(eq(supplySchema.id, first))
      .run();
    expect(() => h.service.create(input)).toThrow(
      ErrorMessages.SUPPLY_NOT_SELECTABLE,
    );
  });

  test("rejects invalid quantities, hours, cost and mode-shaped edits", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 1, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    });

    expect(() =>
      h.service.update(created.id, { actual_production_work_hours: -1 }),
    ).toThrow(ErrorMessages.HOURS_NEGATIVE);
    expect(() => h.service.update(created.id, { additional_cost: -1 })).toThrow(
      ErrorMessages.PRICE_NEGATIVE,
    );
    expect(() =>
      h.service.update(created.id, {
        materials: [{ material_variant_id: h.variantId, actual_quantity: 1 }],
      }),
    ).toThrow(ErrorMessages.INVALID_MODE);
    expect(() =>
      h.service.create({
        ...produce([first], 1, {
          product_template_id: h.templateId,
          materials: [
            {
              material_variant_id: h.variantId,
              actual_quantity: 1.5,
              supply_ids: [first],
            },
          ],
        }),
      }),
    ).toThrow(ErrorMessages.INVALID_DECIMAL_PRECISION);
  });

  test("refuses cost-driving edits while sold", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 1, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    });
    const [open] = h.db.client
      .select()
      .from(productItemStatusSchema)
      .where(eq(productItemStatusSchema.product_item_id, created.id))
      .all();
    h.db.client
      .update(productItemStatusSchema)
      .set({ ended_at: new Date() })
      .where(eq(productItemStatusSchema.id, open!.id))
      .run();
    h.db.client
      .insert(productItemStatusSchema)
      .values({ product_item_id: created.id, status: "Sold" })
      .run();

    expect(() => h.service.update(created.id, { additional_cost: 10 })).toThrow(
      ErrorMessages.COST_EDIT_WHILE_SOLD,
    );
    expect(h.service.update(created.id, { notes: "only notes" }).notes).toBe(
      "only notes",
    );
  });

  test("projections stay consistent after a produce edit", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 2, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 2,
            supply_ids: [first],
          },
        ],
      }),
    });

    const updated = h.service.update(created.id, {
      actual_production_work_hours: 1,
      additional_cost: 10,
      notes: "repaired",
    });

    expect(updated.materials[0]?.actual_quantity).toBe(2);
    expect(updated.materials[0]?.consumptions[0]?.consumed_quantity).toBe(2);
    expect(updated.cost).toEqual({
      material_cost: 200,
      labor_cost: 100,
      additional_cost: 10,
      total_cost: 310,
    });
    expect(updated.notes).toBe("repaired");
  });

  test("repositories write only their own tables", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 1, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 1,
            supply_ids: [first],
          },
        ],
      }),
    });
    const usage = h.usages.getForItem(created.id)[0]!;
    const consumption = h.consumptions.getForUsages([usage.id])[0]!;

    expect(created.materials[0]?.id).toBe(usage.id);
    expect(consumption.material_usage_id).toBe(usage.id);
    expect(h.db.client.select().from(productItemSchema).all()).toHaveLength(1);
    expect(h.db.client.select().from(materialUsageSchema).all()).toHaveLength(
      1,
    );
    expect(
      h.db.client.select().from(supplyConsumptionSchema).all(),
    ).toHaveLength(1);
  });

  test("reads and edits an item independently of a later template deletion", () => {
    const first = h.addSupply(5, 50000);
    const created = h.service.create({
      ...produce([first], 2, {
        product_template_id: h.templateId,
        materials: [
          {
            material_variant_id: h.variantId,
            actual_quantity: 2,
            supply_ids: [first],
          },
        ],
      }),
    });

    h.db.client
      .update(productTemplateSchema)
      .set({ deleted_at: new Date() })
      .where(eq(productTemplateSchema.id, h.templateId))
      .run();

    expect(h.service.get(created.id).materials[0]?.unit).toBe("pieces");
    const updated = h.service.update(created.id, {
      materials: [
        {
          material_variant_id: h.variantId,
          actual_quantity: 3,
          supply_ids: [first],
        },
      ],
    });
    expect(updated.materials[0]?.actual_quantity).toBe(3);
    expect(() =>
      h.service.create(
        produce([first], 1, {
          product_template_id: h.templateId,
          materials: [
            {
              material_variant_id: h.variantId,
              actual_quantity: 1,
              supply_ids: [first],
            },
          ],
        }),
      ),
    ).toThrow(ErrorMessages.REFERENCED_ITEM_DELETED);
  });

  test("deletes an item created without material usages", () => {
    const [empty] = h.db.client
      .insert(productTemplateSchema)
      .values({ name: "Empty" })
      .returning()
      .all();
    const created = h.service.create({
      mode: "record-existing",
      product_template_id: empty!.id,
      actual_production_work_hours: 0,
      additional_cost: 0,
      materials: [],
    });

    expect(created.materials).toEqual([]);
    expect(() => {
      h.service.delete(created.id);
    }).not.toThrow();
    expect(h.items.getAll()).toEqual([]);
    expect(h.db.client.select().from(productItemStatusSchema).all()).toEqual(
      [],
    );
  });
});
