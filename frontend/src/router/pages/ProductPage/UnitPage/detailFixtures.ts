import type { ProductItemDetailModel } from "@/features/ProductItem/ProductItem.model";

export const produceItem: ProductItemDetailModel = {
  id: 1,
  product_template_id: 10,
  is_recorded_existing: false,
  status: "In stock",
  notes: "Заметка",
  modifications: "Замена ножек",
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
  materials: [
    {
      id: 1,
      material_variant_id: 100,
      unit: "meters",
      actual_quantity: 2,
      consumptions: [
        { id: 1, supply_id: 200, consumed_quantity: 1.5 },
        { id: 2, supply_id: 201, consumed_quantity: 0.5 },
      ],
    },
  ],
};

export const recordExistingItem: ProductItemDetailModel = {
  id: 2,
  product_template_id: 10,
  is_recorded_existing: true,
  status: "In stock",
  notes: null,
  modifications: null,
  actual_production_work_hours: 1,
  additional_cost: 0,
  created_at: "2026-01-03T10:00:00.000Z",
  updated_at: null,
  cost: {
    material_cost: 0,
    labor_cost: 0,
    additional_cost: 0,
    total_cost: 0,
  },
  materials: [
    {
      id: 2,
      material_variant_id: 100,
      unit: "meters",
      actual_quantity: 1.5,
      consumptions: [{ id: 3, supply_id: 200, consumed_quantity: 1 }],
    },
  ],
};
