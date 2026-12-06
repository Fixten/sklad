import { describe, expect, it } from "vitest";

import type { SupplyBatchDraft } from "./supplyForm";
import { toSupplyBatchDto } from "./useSupplyCreateSubmit";

describe("toSupplyBatchDto", () => {
  it("maps batch rows and shared fields to the api payload", () => {
    const draft: SupplyBatchDraft = {
      supplierId: 5,
      description: "партия",
      rows: [
        {
          variantId: 100,
          quantity: 2,
          purchasePrice: 500,
          url: undefined,
        },
        {
          variantId: 102,
          quantity: 3,
          purchasePrice: 150,
          url: "https://example.com",
        },
      ],
    };

    expect(toSupplyBatchDto(draft)).toEqual({
      supplier_id: 5,
      description: "партия",
      items: [
        {
          material_variant_id: 100,
          quantity: 2,
          purchase_price: 500,
          url: undefined,
        },
        {
          material_variant_id: 102,
          quantity: 3,
          purchase_price: 150,
          url: "https://example.com",
        },
      ],
    });
  });

  it("keeps empty optional fields undefined", () => {
    const draft: SupplyBatchDraft = {
      supplierId: undefined,
      description: undefined,
      rows: [
        {
          variantId: 102,
          quantity: 2.5,
          purchasePrice: 0,
          url: undefined,
        },
      ],
    };

    expect(toSupplyBatchDto(draft)).toEqual({
      supplier_id: undefined,
      description: undefined,
      items: [
        {
          material_variant_id: 102,
          quantity: 2.5,
          purchase_price: 0,
          url: undefined,
        },
      ],
    });
  });
});
