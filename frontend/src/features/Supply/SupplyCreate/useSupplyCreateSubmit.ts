import { useNavigate } from "react-router";

import { useSupplyMutations } from "@/features/Supply/useSupply";
import pathsRouter from "@/router/paths.router";
import { toastSuccess } from "@ui/Toast";

import type { SupplyBatchDraft } from "./supplyForm";

const trimmedDetail = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed === "" ? undefined : trimmed;
};

export default function useSupplyCreateSubmit() {
  const navigate = useNavigate();
  const { addMutation: addSupply } = useSupplyMutations();

  const submit = async (draft: SupplyBatchDraft, onSuccess?: () => void) => {
    const dto = {
      supplier_id: draft.supplierId,
      description: trimmedDetail(draft.description),
      items: draft.rows.map((row) => ({
        material_variant_id: row.variantId,
        quantity: row.quantity,
        purchase_price: row.purchasePrice,
        url: trimmedDetail(row.url),
      })),
    };

    await addSupply.mutateAsync(dto);
    onSuccess?.();
    toastSuccess("Поставки созданы");
    void navigate(pathsRouter.material);
  };

  return { submit };
}
