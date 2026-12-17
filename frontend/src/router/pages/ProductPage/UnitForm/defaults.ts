import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";

import { proposeSupplyIds } from "../shared/supplyProposal";
import {
  emptyUnitFormValues,
  type UnitFormValues,
} from "../shared/unitFormValues";

export function productToUnitFormValues(
  product: ProductTemplateModel,
  supplies: SupplyModel[],
): UnitFormValues {
  return {
    ...emptyUnitFormValues,
    actualProductionWorkHours:
      product.expected_production_work_hours == null
        ? ""
        : String(product.expected_production_work_hours),
    materials: product.materials.map((row) => ({
      materialVariantId: String(row.material_variant_id),
      actualQuantity: String(row.quantity),
      length: "",
      width: "",
      supplyIds: proposeSupplyIds(supplies, row.material_variant_id).map(
        String,
      ),
    })),
  };
}
