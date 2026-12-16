import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { Routes } from "@/test/apiStub";
import { createApiStub } from "@/test/apiStub";

export interface PageFixtures {
  items?: ProductItemModel[];
  templates?: ProductTemplateModel[];
}

export const productFixtures = {
  items: [
    {
      id: 1,
      product_template_id: 10,
      is_recorded_existing: false,
      status: "In stock",
      notes: null,
      modifications: null,
      actual_production_work_hours: 2,
      additional_cost: 100,
      created_at: "2026-01-02T10:00:00.000Z",
      updated_at: null,
      cost: {
        material_cost: 10,
        labor_cost: 20,
        additional_cost: 100,
        total_cost: 130,
      },
      materials: [],
    },
    {
      id: 2,
      product_template_id: 11,
      is_recorded_existing: true,
      status: "In stock",
      notes: null,
      modifications: null,
      actual_production_work_hours: 1,
      additional_cost: 0,
      created_at: "2026-01-03T10:00:00.000Z",
      updated_at: null,
      cost: null,
      materials: [],
    },
  ],
  templates: [
    {
      id: 10,
      name: "Табурет",
      description: null,
      production_instructions: null,
      drawing_description: null,
      expected_production_work_hours: 2,
      development_work_hours: null,
      materials: [],
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 11,
      name: "Полка",
      description: null,
      production_instructions: null,
      drawing_description: null,
      expected_production_work_hours: null,
      development_work_hours: null,
      materials: [],
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
} satisfies PageFixtures;

export const pageRoutes = (fixtures: PageFixtures = {}): Routes => ({
  "/api/product/items": { get: () => fixtures.items ?? [] },
  "/api/product/items/{id}": { delete: () => ({ message: "deleted" }) },
  "/api/product/templates": { get: () => fixtures.templates ?? [] },
});

export const stubProductsApi = (fixtures: PageFixtures = {}) => {
  const originalFetch = window.fetch.bind(window);
  const { fetch } = createApiStub(pageRoutes(fixtures));
  window.fetch = fetch;

  return () => {
    window.fetch = originalFetch;
  };
};
