import { Express } from "express";
import request from "supertest";

import DbSingleton from "@/db/index.js";

import { bodyOf, listOf, Row, supplyBatchBody } from "../e2eHelpers.js";
import { bootstrap, truncate } from "../e2eSetup.js";

interface ItemResponse extends Row {
  product_template_id: number;
  is_recorded_existing: boolean;
  status: string;
  notes: string | null;
  modifications: string | null;
  actual_production_work_hours: number;
  additional_cost: number;
  cost: {
    material_cost: number;
    labor_cost: number;
    additional_cost: number;
    total_cost: number;
  } | null;
  materials: {
    id: number;
    material_variant_id: number;
    unit: string;
    actual_quantity: number;
    consumptions: {
      id: number;
      supply_id: number;
      consumed_quantity: number;
    }[];
  }[];
}

async function catalog(app: Express) {
  const type = await request(app)
    .post("/api/material-type")
    .send({ name: "Wood" });
  const material = await request(app)
    .post("/api/material")
    .send({
      name: "Oak",
      material_type_id: bodyOf(type).id,
    });
  const variant = await request(app)
    .post("/api/material-variant")
    .send({
      name: "Board",
      unit: "pieces",
      material_id: bodyOf(material).id,
    });
  const template = await request(app)
    .post("/api/product/templates")
    .send({
      name: "Shelf",
      materials: [{ material_variant_id: bodyOf(variant).id, quantity: 3 }],
      expected_production_work_hours: 2.5,
    });
  await request(app).post("/api/settings").send({ work_hour_cost: 10000 });
  return {
    variant: bodyOf(variant),
    template: bodyOf(template),
  };
}

async function supply(
  app: Express,
  variantId: number,
  quantity: number,
  price: number,
) {
  const res = await request(app)
    .post("/api/supply")
    .send(
      supplyBatchBody({
        material_variant_id: variantId,
        quantity,
        purchase_price: price,
      }),
    );
  expect(res.status).toBe(200);
  const rows = listOf(res);
  return rows[0]!.id;
}

function itemPath(id: number) {
  return `/api/product/items/${String(id)}`;
}

function produceBody(
  templateId: number,
  variantId: number,
  supplyIds: number[],
  quantity: number,
) {
  return {
    mode: "produce" as const,
    product_template_id: templateId,
    actual_production_work_hours: 2.5,
    additional_cost: 50.5,
    materials: [
      {
        material_variant_id: variantId,
        actual_quantity: quantity,
        supply_ids: supplyIds,
      },
    ],
  };
}

describe("product item e2e", () => {
  let app: Express;
  let variantId: number;
  let templateId: number;

  beforeAll(() => {
    app = bootstrap();
  });

  afterAll(() => {
    DbSingleton.close();
  });

  beforeEach(async () => {
    truncate();
    const catalogRow = await catalog(app);
    variantId = catalogRow.variant.id;
    templateId = catalogRow.template.id;
  });

  test("creates a produced item with ordered consumptions and derived cost", async () => {
    const first = await supply(app, variantId, 5, 500);
    const second = await supply(app, variantId, 5, 1000);

    const created = await request(app)
      .post("/api/product/items")
      .send(produceBody(templateId, variantId, [first, second], 7));

    expect(created.status).toBe(200);
    const item = bodyOf(created) as ItemResponse;
    expect(item.status).toBe("In stock");
    expect(item.is_recorded_existing).toBe(false);
    expect(item.actual_production_work_hours).toBe(2.5);
    expect(item.additional_cost).toBe(50.5);
    expect(item.materials[0]?.consumptions).toEqual([
      expect.objectContaining({ supply_id: first, consumed_quantity: 5 }),
      expect.objectContaining({ supply_id: second, consumed_quantity: 2 }),
    ]);
    expect(item.cost).toEqual({
      material_cost: 900,
      labor_cost: 250,
      additional_cost: 50.5,
      total_cost: 1200.5,
    });
    const supplies = listOf(await request(app).get("/api/supply"));
    expect(supplies.find((row) => row.id === first)?.remaining_quantity).toBe(
      0,
    );
    expect(supplies.find((row) => row.id === second)?.remaining_quantity).toBe(
      3,
    );
  });

  test("creates a record-existing item without stock impact or cost", async () => {
    const first = await supply(app, variantId, 5, 500);

    const created = await request(app)
      .post("/api/product/items")
      .send({
        mode: "record-existing",
        product_template_id: templateId,
        actual_production_work_hours: 2.5,
        additional_cost: 50.5,
        materials: [{ material_variant_id: variantId, actual_quantity: 7 }],
      });

    expect(created.status).toBe(200);
    const item = bodyOf(created) as ItemResponse;
    expect(item.is_recorded_existing).toBe(true);
    expect(item.cost).toBeNull();
    expect(item.materials[0]?.consumptions).toEqual([]);
    expect(item.actual_production_work_hours).toBe(2.5);
    expect(item.additional_cost).toBe(50.5);
    expect(
      bodyOf(await request(app).get(`/api/supply/${String(first)}`))
        .remaining_quantity,
    ).toBe(5);
  });

  test("creates a produce batch from one shared pool", async () => {
    const first = await supply(app, variantId, 5, 500);
    const second = await supply(app, variantId, 5, 1000);
    const third = await supply(app, variantId, 5, 1500);

    const created = await request(app)
      .post("/api/product/items/batch")
      .send({
        product_template_id: templateId,
        count: 3,
        actual_production_work_hours: 1,
        additional_cost: 0,
        materials: [
          {
            material_variant_id: variantId,
            actual_quantity: 4,
            supply_ids: [first, second, third],
          },
        ],
      });

    expect(created.status).toBe(200);
    const items = listOf(created) as unknown as ItemResponse[];
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.materials[0]?.consumptions.length)).toEqual(
      [1, 2, 2],
    );
    expect(listOf(await request(app).get("/api/product/items"))).toHaveLength(
      3,
    );
  });

  test("edits a produced item and reallocates its consumptions", async () => {
    const first = await supply(app, variantId, 5, 500);
    const second = await supply(app, variantId, 5, 1000);
    const third = await supply(app, variantId, 5, 1500);
    const created = await request(app)
      .post("/api/product/items")
      .send(produceBody(templateId, variantId, [first, second], 7));
    const id = bodyOf(created).id;

    const updated = await request(app)
      .patch(itemPath(id))
      .send({
        materials: [
          {
            material_variant_id: variantId,
            actual_quantity: 7,
            supply_ids: [third, second],
          },
        ],
        actual_production_work_hours: 1,
        notes: "reallocated",
      });

    expect(updated.status).toBe(200);
    const item = bodyOf(updated) as ItemResponse;
    expect(item.notes).toBe("reallocated");
    expect(item.materials[0]?.consumptions.map((c) => c.supply_id)).toEqual([
      third,
      second,
    ]);
    const supplies = listOf(await request(app).get("/api/supply"));
    expect(supplies.find((row) => row.id === first)?.remaining_quantity).toBe(
      5,
    );
    expect(supplies.find((row) => row.id === third)?.remaining_quantity).toBe(
      0,
    );
  });

  test("rejects insufficient stock with 409 and no partial write", async () => {
    const first = await supply(app, variantId, 5, 500);

    const res = await request(app)
      .post("/api/product/items")
      .send(produceBody(templateId, variantId, [first], 6));

    expect(res.status).toBe(409);
    expect(bodyOf(res).message).toBe("Insufficient supply stock");
    expect(listOf(await request(app).get("/api/product/items"))).toEqual([]);
  });

  test("lists and gets items, and hard deletes a produced item", async () => {
    const first = await supply(app, variantId, 5, 500);
    const created = await request(app)
      .post("/api/product/items")
      .send(produceBody(templateId, variantId, [first], 3));
    const id = bodyOf(created).id;

    const list = listOf(await request(app).get("/api/product/items"));
    expect(list).toHaveLength(1);
    expect(bodyOf(await request(app).get(itemPath(id)))).toMatchObject({
      id,
      status: "In stock",
    });

    const removed = await request(app).delete(itemPath(id));
    expect(removed.status).toBe(200);
    expect(bodyOf(removed).message).toBe(`${String(id)} deleted`);
    expect((await request(app).get(itemPath(id))).status).toBe(404);
    expect(listOf(await request(app).get("/api/product/items"))).toEqual([]);
    expect(
      bodyOf(await request(app).get(`/api/supply/${String(first)}`))
        .remaining_quantity,
    ).toBe(5);
  });

  test("deletes an item created without material rows", async () => {
    const empty = await request(app)
      .post("/api/product/templates")
      .send({ name: "Empty" });
    const created = await request(app)
      .post("/api/product/items")
      .send({
        mode: "record-existing",
        product_template_id: bodyOf(empty).id,
        actual_production_work_hours: 0,
        additional_cost: 0,
        materials: [],
      });
    expect(created.status).toBe(200);
    expect((bodyOf(created) as ItemResponse).materials).toEqual([]);

    const removed = await request(app).delete(itemPath(bodyOf(created).id));
    expect(removed.status).toBe(200);
    expect(listOf(await request(app).get("/api/product/items"))).toEqual([]);
  });
});
