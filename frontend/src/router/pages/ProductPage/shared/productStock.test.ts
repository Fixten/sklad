import { expect, test } from "vitest";

import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";

import productStock, { stockOf } from "./productStock";

const unit = (
  product_template_id: number,
  status: ProductItemModel["status"],
): Pick<ProductItemModel, "product_template_id" | "status"> => ({
  product_template_id,
  status,
});

test("counts in-stock units per product", () => {
  const stock = productStock([
    unit(1, "In stock"),
    unit(1, "In stock"),
    unit(2, "In stock"),
  ]);

  expect(stock.get(1)).toBe(2);
  expect(stock.get(2)).toBe(1);
});

test("ignores units that are not in stock", () => {
  const stock = productStock([
    unit(1, "Sold"),
    unit(1, "Repair"),
    unit(1, "Reserved"),
  ]);

  expect(stockOf(stock, 1)).toBe(0);
});

test("a product with no units has zero stock", () => {
  const stock = productStock([unit(1, "In stock")]);

  expect(stockOf(stock, 2)).toBe(0);
});
