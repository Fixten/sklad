import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

import { IdParamsDocZ } from "@/openapi/common.zod.js";
import {
  bodyOf,
  deletedContent,
  errors,
  itemPath,
  jsonContent,
  paramsOf,
  queryOf,
} from "@/openapi/registry.js";
import { getFullPathname } from "@/utils/getFullPathname.js";

import { productPath } from "../productUrls.js";

import {
  productItemBatchCreateZ,
  productItemCreateZ,
  productItemDetailZ,
  productItemListQueryZ,
  productItemPatchZ,
  productItemRowZ,
} from "./productItem.zod.js";

export function registerProductItemOpenApi(registry: OpenAPIRegistry) {
  const productItem = registry.register("ProductItem", productItemRowZ);
  const productItemDetail = registry.register(
    "ProductItemDetail",
    productItemDetailZ,
  );
  const base = getFullPathname(productPath("items"));

  registry.registerPath({
    method: "get",
    path: base,
    tags: ["Product Item"],
    summary: "List product items",
    request: queryOf(productItemListQueryZ),
    responses: {
      200: {
        description: "Product items",
        content: jsonContent(z.array(productItem)),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "post",
    path: base,
    tags: ["Product Item"],
    summary: "Create a product item",
    description:
      "mode is request-only: produce consumes stock, record-existing does not.",
    request: bodyOf(productItemCreateZ),
    responses: {
      200: {
        description: "The created product item",
        content: jsonContent(productItemDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "post",
    path: `${base}/batch`,
    tags: ["Product Item"],
    summary: "Create a batch of produced product items",
    request: bodyOf(productItemBatchCreateZ),
    responses: {
      200: {
        description: "The created product items",
        content: jsonContent(z.array(productItemDetail)),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "get",
    path: itemPath(productPath("items")),
    tags: ["Product Item"],
    summary: "Get a product item by id",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: {
        description: "The product item",
        content: jsonContent(productItemDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "patch",
    path: itemPath(productPath("items")),
    tags: ["Product Item"],
    summary: "Update a product item",
    description:
      "Template and creation mode are immutable; cost-driving fields cannot change while sold.",
    request: { ...paramsOf(IdParamsDocZ), ...bodyOf(productItemPatchZ) },
    responses: {
      200: {
        description: "The updated product item",
        content: jsonContent(productItemDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "delete",
    path: itemPath(productPath("items")),
    tags: ["Product Item"],
    summary: "Delete a product item and its dependent records",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: { description: "Delete confirmation", content: deletedContent },
      ...errors,
    },
  });
}
