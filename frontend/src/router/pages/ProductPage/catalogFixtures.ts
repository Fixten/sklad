import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { createApiStub, errorResponse } from "@/test/apiStub";

export interface PageFixtures {
  templates?: ProductTemplateModel[];
  items?: ProductItemModel[];
  materials?: MaterialModel[];
  types?: MaterialTypeModel[];
  variants?: VariantModel[];
  referencedTemplateIds?: number[];
}

export const productItem = (
  id: number,
  productTemplateId: number,
  status: ProductItemModel["status"],
  createdAt = "2026-01-01T00:00:00.000Z",
): ProductItemModel => ({
  id,
  product_template_id: productTemplateId,
  is_recorded_existing: false,
  status,
  notes: null,
  modifications: null,
  actual_production_work_hours: 1,
  additional_cost: 0,
  created_at: createdAt,
  updated_at: null,
  cost: null,
  materials: [],
});

export const catalogFixtures = {
  types: [
    {
      id: 1,
      name: "Древесина",
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      name: "Металл",
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
  materials: [
    {
      id: 10,
      name: "Доска сосна",
      material_type_id: 1,
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 11,
      name: "Болт",
      material_type_id: 2,
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
  variants: [
    {
      id: 100,
      name: "Доска 100x20",
      unit: "meters",
      material_id: 10,
      created_at: "2026-01-01T00:00:00.000Z",
      has_photo: false,
    },
    {
      id: 101,
      name: "Саморез 35",
      unit: "pieces",
      material_id: 11,
      created_at: "2026-01-01T00:00:00.000Z",
      has_photo: false,
    },
    {
      id: 102,
      name: "Скрытый вариант",
      unit: "pieces",
      material_id: 10,
      created_at: "2026-01-01T00:00:00.000Z",
      has_photo: false,
      deleted_at: "2026-01-02T00:00:00.000Z",
    },
  ],
  templates: [
    {
      id: 1,
      name: "Табурет",
      description: "Простой табурет",
      production_instructions: "Собрать по инструкции",
      drawing_description: "Чертёж 1",
      expected_production_work_hours: 2.5,
      development_work_hours: 1,
      materials: [
        { material_variant_id: 100, quantity: 2 },
        { material_variant_id: 101, quantity: 4 },
      ],
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      name: "Полка",
      description: "Настенная полка",
      production_instructions: null,
      drawing_description: null,
      expected_production_work_hours: null,
      development_work_hours: null,
      materials: [],
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
  items: [
    {
      ...productItem(1, 1, "In stock", "2026-01-05T12:00:00.000Z"),
      cost: {
        material_cost: 10,
        labor_cost: 20,
        additional_cost: 0,
        total_cost: 30,
      },
    },
    productItem(2, 1, "In stock", "2026-01-03T12:00:00.000Z"),
    {
      ...productItem(3, 1, "Sold", "2026-01-01T12:00:00.000Z"),
      is_recorded_existing: true,
    },
  ],
} satisfies PageFixtures;

export const pageRoutes = (fixtures: PageFixtures = {}) => {
  const templates = (fixtures.templates ?? []).map((row) => ({ ...row }));
  const items = (fixtures.items ?? []).map((row) => ({ ...row }));
  const materials = (fixtures.materials ?? []).map((row) => ({ ...row }));
  const types = (fixtures.types ?? []).map((row) => ({ ...row }));
  const variants = (fixtures.variants ?? []).map((row) => ({ ...row }));
  const referencedTemplateIds = new Set(fixtures.referencedTemplateIds ?? []);

  const active = <T extends { deleted_at?: string | null }>(rows: T[]) =>
    rows.filter((row) => !row.deleted_at);
  const list =
    <T extends { deleted_at?: string | null }>(rows: T[]) =>
    ({ search }: { search: URLSearchParams }) =>
      search.get("hidden") === "true" ? rows : active(rows);
  const idFrom = (path: string) => Number(path.split("/").pop());

  return {
    "/api/product/templates": {
      get: list(templates),
      post: ({ body }: { body: Record<string, unknown> }) => {
        const id = Math.max(0, ...templates.map((row) => row.id)) + 1;
        const row: ProductTemplateModel = {
          id,
          name: String(body.name),
          description:
            typeof body.description === "string" ? body.description : null,
          production_instructions:
            typeof body.production_instructions === "string"
              ? body.production_instructions
              : null,
          drawing_description:
            typeof body.drawing_description === "string"
              ? body.drawing_description
              : null,
          expected_production_work_hours:
            typeof body.expected_production_work_hours === "number"
              ? body.expected_production_work_hours
              : null,
          development_work_hours:
            typeof body.development_work_hours === "number"
              ? body.development_work_hours
              : null,
          materials: Array.isArray(body.materials)
            ? (body.materials as ProductTemplateModel["materials"])
            : [],
          created_at: "2026-04-01T10:00:00.000Z",
          updated_at: "2026-04-01T10:00:00.000Z",
          deleted_at: null,
        };
        templates.push(row);
        return row;
      },
    },
    "/api/product/templates/{id}": {
      patch: ({
        body,
        path,
      }: {
        body: Record<string, unknown>;
        path: string;
      }) => {
        const row = templates.find((template) => template.id === idFrom(path));
        if (!row) return errorResponse(404, "not found");
        Object.assign(row, body);
        return row;
      },
      delete: ({ path }: { path: string }) => {
        const id = idFrom(path);
        const index = templates.findIndex((template) => template.id === id);
        if (index === -1) return errorResponse(404, "not found");
        const row = templates[index];
        if (!row) return errorResponse(404, "not found");
        if (referencedTemplateIds.has(id)) {
          row.deleted_at = "2026-04-01T10:00:00.000Z";
        } else {
          templates.splice(index, 1);
        }
        return { message: "deleted" };
      },
    },
    "/api/product/templates/restore/{id}": {
      post: ({ path }: { path: string }) => {
        const row = templates.find((template) => template.id === idFrom(path));
        if (!row) return errorResponse(404, "not found");
        row.deleted_at = null;
        return row;
      },
    },
    "/api/material": { get: list(materials) },
    "/api/material-type": { get: list(types) },
    "/api/material-variant": { get: list(variants) },
    "/api/product/items": { get: () => items },
  };
};

export const stubCatalogApi = (fixtures: PageFixtures = {}) => {
  const originalFetch = window.fetch.bind(window);
  const { fetch } = createApiStub(pageRoutes(fixtures));
  window.fetch = fetch;

  return () => {
    window.fetch = originalFetch;
  };
};
