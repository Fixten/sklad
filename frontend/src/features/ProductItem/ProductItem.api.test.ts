import { afterEach, expect, it, vi } from "vitest";

import { stubRoutes, takeUnhandledRequests } from "@/test/apiStub.vitest";

import ProductItemApi from "./ProductItem.api";
import type { ProductItemModel } from "./ProductItem.model";

const productItem: ProductItemModel = {
  id: 1,
  product_template_id: 10,
  is_recorded_existing: false,
  status: "In stock",
  notes: null,
  modifications: null,
  actual_production_work_hours: 2,
  additional_cost: 100,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: null,
  cost: {
    material_cost: 10,
    labor_cost: 20,
    additional_cost: 100,
    total_cost: 130,
  },
  materials: [
    {
      id: 1,
      material_variant_id: 100,
      unit: "pieces",
      actual_quantity: 2,
      consumptions: [],
    },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

it("getAll() fetches the product items list", async () => {
  const requests = stubRoutes({
    "/api/product/items": { get: () => [productItem] },
  });
  const api = new ProductItemApi();

  await expect(api.getAll()).resolves.toEqual([productItem]);

  expect(requests.at(-1)).toMatchObject({
    path: "/api/product/items",
    method: "GET",
  });
  expect(takeUnhandledRequests()).toEqual([]);
});
