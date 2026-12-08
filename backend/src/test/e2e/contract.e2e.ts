import { Express } from "express";
import request from "supertest";

import { ErrorMessages } from "@/constants/Errors.js";
import DbSingleton from "@/db/index.js";
import { PHOTO_MAX_BYTES } from "@/features/materialVariant/materialVariant.zod.js";
import { ErrorResponseZ } from "@/openapi/common.zod.js";

import { bodyOf } from "../e2eHelpers.js";
import { bootstrap, truncate } from "../e2eSetup.js";

function expectError(res: request.Response, status: number) {
  expect(res.status).toBe(status);
  expect(res.type).toBe("application/json");
  expect(ErrorResponseZ.safeParse(res.body).success).toBe(true);
}

describe("contract e2e", () => {
  let app: Express;

  beforeAll(() => {
    app = bootstrap();
  });

  afterAll(() => {
    DbSingleton.close();
  });

  beforeEach(() => {
    truncate();
  });

  test("list routes answer 200 with a JSON array", async () => {
    const paths = [
      "/api/material-type",
      "/api/material",
      "/api/material-variant",
      "/api/supply",
      "/api/supplier",
      "/api/product/templates",
      "/api/product/items",
    ];
    for (const path of paths) {
      const res = await request(app).get(path);
      expect(res.status).toBe(200);
      expect(res.type).toBe("application/json");
      expect(Array.isArray(res.body)).toBe(true);
    }
  });

  test("missing resources answer 404 with a validated error body", async () => {
    const paths = [
      "/api/material-type/999",
      "/api/material/999",
      "/api/material-variant/999",
      "/api/supply/999",
      "/api/supply/stock/999",
      "/api/supplier/999",
      "/api/product/templates/999",
      "/api/product/items/999",
    ];
    for (const path of paths) {
      const res = await request(app).get(path);
      expectError(res, 404);
    }
  });

  test("unmounted product paths answer 404", async () => {
    for (const path of ["/api/product-template"]) {
      const res = await request(app).get(path);
      expect(res.status).toBe(404);
    }
  });

  test("unknown request fields are rejected with 400 on body routes", async () => {
    const posts = [
      ["/api/material-type", { name: "Wood", extra: true }],
      ["/api/material", { name: "Oak", material_type_id: 1, extra: true }],
      [
        "/api/material-variant",
        { name: "Oak plank", unit: "pieces", material_id: 1, extra: true },
      ],
      [
        "/api/supply",
        {
          items: [{ material_variant_id: 1, quantity: 1, purchase_price: 1 }],
          extra: true,
        },
      ],
      ["/api/supplier", { name: "Timber Co", extra: true }],
      ["/api/settings", { work_hour_cost: 100, extra: true }],
      ["/api/product/templates", { name: "Shelf", extra: true }],
    ] as const;
    for (const [path, body] of posts) {
      const res = await request(app).post(path).send(body);
      expectError(res, 400);
    }
  });

  test("malformed JSON bodies answer 400 with a validated error body", async () => {
    const res = await request(app)
      .post("/api/settings")
      .set("Content-Type", "application/json")
      .send("{not json");
    expectError(res, 400);
  });

  test("updating a missing resource answers 404 with a validated error body", async () => {
    const patches = [
      ["/api/material-type/999", { name: "new" }],
      ["/api/material/999", { name: "new" }],
      ["/api/material-variant/999", { name: "new" }],
      ["/api/supply/999", { quantity: 1 }],
      ["/api/supplier/999", { name: "new" }],
      ["/api/product/templates/999", { name: "new" }],
    ] as const;
    for (const [path, body] of patches) {
      const res = await request(app).patch(path).send(body);
      expectError(res, 404);
    }
  });

  test("restoring a missing resource answers 404 with a validated error body", async () => {
    for (const path of [
      "/api/material-type/restore/999",
      "/api/material/restore/999",
      "/api/material-variant/restore/999",
      "/api/supply/restore/999",
      "/api/supplier/restore/999",
      "/api/product/templates/restore/999",
    ]) {
      const res = await request(app).post(path);
      expectError(res, 404);
    }
  });

  test("malformed ids answer 400 instead of 404", async () => {
    for (const path of ["/api/material-type/abc", "/api/material/abc"]) {
      const res = await request(app).get(path);
      expectError(res, 400);
    }

    const res = await request(app).post("/api/material-type/restore/abc");
    expectError(res, 400);
  });

  test("success responses match the documented row schema", async () => {
    const res = await request(app)
      .post("/api/settings")
      .send({ work_hour_cost: 500 });
    expect(res.status).toBe(200);

    const readback = await request(app).get("/api/settings");
    expect(readback.status).toBe(200);
    expect("work_hour_cost" in readback.body).toBe(true);
    expect("created_at" in readback.body).toBe(true);
  });

  test("photo uploads validate type and size at the transport boundary", async () => {
    const unsupported = await request(app)
      .put("/api/material-variant/photo/999")
      .set("Content-Type", "application/pdf")
      .send(Buffer.from("x"));
    expectError(unsupported, 415);
    expect(bodyOf(unsupported).message).toBe(
      ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED,
    );

    const oversized = await request(app)
      .put("/api/material-variant/photo/999")
      .set("Content-Type", "image/png")
      .send(Buffer.alloc(PHOTO_MAX_BYTES + 1));
    expectError(oversized, 413);
    expect(bodyOf(oversized).message).toBe(ErrorMessages.PHOTO_TOO_LARGE);
  });

  test("photo endpoints validate ids and missing variants", async () => {
    expectError(await request(app).get("/api/material-variant/photo/abc"), 400);

    const put = await request(app)
      .put("/api/material-variant/photo/999")
      .set("Content-Type", "image/png")
      .send(Buffer.from("x"));
    expectError(put, 404);
    expectError(await request(app).get("/api/material-variant/photo/999"), 404);
    expectError(
      await request(app).delete("/api/material-variant/photo/999"),
      404,
    );
  });
});
