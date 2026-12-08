import type { components } from "@/api/schema";
import type { JsonBody, JsonQuery } from "@/api/schema-helpers";

export type ProductTemplateModel = components["schemas"]["ProductTemplate"];
export type ProductTemplateDTO = JsonBody<"/api/product/templates", "post">;
export type ProductTemplatePatchDTO = JsonBody<
  "/api/product/templates/{id}",
  "patch"
>;
export type ProductTemplateListQuery = JsonQuery<
  "/api/product/templates",
  "get"
>;
