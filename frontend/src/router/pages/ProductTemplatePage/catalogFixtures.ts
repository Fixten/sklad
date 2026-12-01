import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { createApiStub } from "@/test/apiStub";

export interface PageFixtures {
  templates?: ProductTemplateModel[];
  materials?: MaterialModel[];
  types?: MaterialTypeModel[];
  variants?: VariantModel[];
}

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
    },
    {
      id: 101,
      name: "Саморез 35",
      unit: "pieces",
      material_id: 11,
      created_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: 102,
      name: "Скрытый вариант",
      unit: "pieces",
      material_id: 10,
      created_at: "2026-01-01T00:00:00.000Z",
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
} satisfies PageFixtures;

export const pageRoutes = (fixtures: PageFixtures = {}) => {
  const templates = (fixtures.templates ?? []).map((row) => ({ ...row }));
  const materials = (fixtures.materials ?? []).map((row) => ({ ...row }));
  const types = (fixtures.types ?? []).map((row) => ({ ...row }));
  const variants = (fixtures.variants ?? []).map((row) => ({ ...row }));

  const active = <T extends { deleted_at?: string | null }>(rows: T[]) =>
    rows.filter((row) => !row.deleted_at);
  const list =
    <T extends { deleted_at?: string | null }>(rows: T[]) =>
    ({ search }: { search: URLSearchParams }) =>
      search.get("hidden") === "true" ? rows : active(rows);

  return {
    "/api/product-template": { get: list(templates) },
    "/api/material": { get: list(materials) },
    "/api/material-type": { get: list(types) },
    "/api/material-variant": { get: list(variants) },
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
