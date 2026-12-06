import { useNavigate } from "react-router";

import type { SupplyDTO } from "@/features/Supply/Supply.model";
import { useSupplyMutations } from "@/features/Supply/useSupply";
import pathsRouter from "@/router/paths.router";
import { toastSuccess } from "@ui/Toast";

import type { SupplyBatchDraft } from "./supplyForm";

export function toSupplyBatchDto(draft: SupplyBatchDraft): SupplyDTO {
  return {
    supplier_id: draft.supplierId,
    description: draft.description,
    items: draft.rows.map((row) => ({
      material_variant_id: row.variantId,
      quantity: row.quantity,
      purchase_price: row.purchasePrice,
      url: row.url,
    })),
  };
}

export default function useSupplyCreateSubmit() {
  const navigate = useNavigate();
  const { addMutation: addSupply } = useSupplyMutations();

  const submit = async (draft: SupplyBatchDraft, onSuccess?: () => void) => {
    await addSupply.mutateAsync(toSupplyBatchDto(draft));
    onSuccess?.();
    toastSuccess("Поставки созданы");
    void navigate(pathsRouter.material);
  };

  return { submit };
}
