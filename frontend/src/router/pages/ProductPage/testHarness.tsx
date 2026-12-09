import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import pathsRouter from "@/router/paths.router";
import type { RecordedRequest } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";

import ProductPage from "./index";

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

export const pageRoutes = (fixtures: PageFixtures = {}) => ({
  "/api/product/items": { get: () => fixtures.items ?? [] },
  "/api/product/items/{id}": { delete: () => ({ message: "deleted" }) },
  "/api/product/templates": { get: () => fixtures.templates ?? [] },
});

export const stubPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(pageRoutes(fixtures));

export const renderPage = async (requests: RecordedRequest[] = []) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [
      { path: pathsRouter.products, element: <ProductPage /> },
      { path: "*", element: <div>Другая страница</div> },
    ],
    { initialEntries: [pathsRouter.products] },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests, router });
};
