import type { components } from "@/api/schema";
import type { JsonBody } from "@/api/schema-helpers";

export type ProductItemModel = components["schemas"]["ProductItem"];
export type ProductItemDetailModel = components["schemas"]["ProductItemDetail"];
export type CreateProductItemDto = JsonBody<"/api/product/items", "post">;
export type CreateProductItemBatchDto = JsonBody<
  "/api/product/items/batch",
  "post"
>;
export type UpdateProductItemDto = JsonBody<"/api/product/items/{id}", "patch">;
