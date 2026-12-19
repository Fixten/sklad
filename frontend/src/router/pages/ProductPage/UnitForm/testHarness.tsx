import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, generatePath, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import type { MaterialModel } from "@/features/Material/Material.model";
import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
  ProductItemDetailModel,
} from "@/features/ProductItem/ProductItem.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import type { Routes } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import UnitForm from "./index";

export interface PageFixtures {
  templates?: ProductTemplateModel[];
  materials?: MaterialModel[];
  variants?: VariantModel[];
  supplies?: SupplyModel[];
}

const created: ProductItemDetailModel = {
  id: 99,
  product_template_id: 10,
  is_recorded_existing: false,
  status: "In stock",
  notes: null,
  modifications: null,
  actual_production_work_hours: 2,
  additional_cost: 0,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: null,
  cost: null,
  materials: [],
};

export const createFixtures = {
  templates: [
    {
      id: 10,
      name: "Табурет",
      description: "Деревянный табурет",
      production_instructions: "Сначала распилить доску.",
      drawing_description: null,
      expected_production_work_hours: 2.5,
      development_work_hours: null,
      materials: [
        { material_variant_id: 100, quantity: 2 },
        { material_variant_id: 101, quantity: 4 },
      ],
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
  materials: [
    {
      id: 1,
      name: "Доска сосна",
      material_type_id: 1,
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
  variants: [
    {
      id: 100,
      name: "Доска 100x20",
      unit: "meters",
      material_id: 1,
      created_at: "2026-01-01T00:00:00.000Z",
      has_photo: false,
    },
    {
      id: 101,
      name: "Саморез 35",
      unit: "pieces",
      material_id: 1,
      created_at: "2026-01-01T00:00:00.000Z",
      has_photo: false,
    },
  ],
  supplies: [
    {
      id: 201,
      material_variant_id: 100,
      unit: "meters",
      quantity: 3,
      remaining_quantity: 3,
      purchase_price: 100,
      unit_purchase_cost: 100,
      created_at: "2026-02-01T00:00:00.000Z",
    },
    {
      id: 200,
      material_variant_id: 100,
      unit: "meters",
      quantity: 5,
      remaining_quantity: 5,
      purchase_price: 100,
      unit_purchase_cost: 100,
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 202,
      material_variant_id: 101,
      unit: "pieces",
      quantity: 10,
      remaining_quantity: 10,
      purchase_price: 10,
      unit_purchase_cost: 10,
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 203,
      material_variant_id: 100,
      unit: "meters",
      quantity: 9,
      remaining_quantity: 9,
      purchase_price: 100,
      unit_purchase_cost: 100,
      created_at: "2026-01-03T00:00:00.000Z",
      deleted_at: "2026-01-04T00:00:00.000Z",
    },
  ],
} satisfies PageFixtures;

export const createRoutes = (fixtures: PageFixtures = {}): Routes => ({
  "/api/product/templates": {
    get: () => fixtures.templates ?? createFixtures.templates,
  },
  "/api/material": {
    get: () => fixtures.materials ?? createFixtures.materials,
  },
  "/api/material-variant": {
    get: ({ search }) => {
      const variants: VariantModel[] =
        fixtures.variants ?? createFixtures.variants;
      return search.get("hidden") === "true"
        ? variants
        : variants.filter((row) => !row.deleted_at);
    },
  },
  "/api/supply": { get: () => fixtures.supplies ?? createFixtures.supplies },
  "/api/settings": {
    get: () => ({
      id: 1,
      work_hour_cost: 150000,
      created_at: "2026-01-01T00:00:00.000Z",
    }),
  },
  "/api/product/templates/restore/{id}": {
    post: () => {
      const template = createFixtures.templates[0];
      if (!template) throw new Error("No template fixture");
      return template;
    },
  },
  "/api/product/items": {
    post: ({ body }: { body: CreateProductItemDto }) => ({
      ...created,
      actual_production_work_hours: Number(body.actual_production_work_hours),
      additional_cost: Number(body.additional_cost),
      notes: body.notes ?? null,
      modifications: body.modifications ?? null,
    }),
  },
  "/api/product/items/batch": {
    post: ({ body }: { body: CreateProductItemBatchDto }) =>
      Array.from({ length: body.count }, (_, index) => ({
        ...created,
        id: 100 + index,
      })),
  },
});

interface RenderOptions {
  fixtures?: PageFixtures;
  routes?: Routes;
}

export const renderUnitForm = async (options: RenderOptions = {}) => {
  const requests = options.routes
    ? stubRoutes(options.routes)
    : stubRoutes(createRoutes(options.fixtures));
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const router = createMemoryRouter(
    [
      {
        path: pathsRouter.productUnitNew,
        element: <UnitForm />,
      },
      { path: "*", element: <div>Другая страница</div> },
    ],
    {
      initialEntries: [generatePath(pathsRouter.productUnitNew, { id: "10" })],
    },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests, router });
};
