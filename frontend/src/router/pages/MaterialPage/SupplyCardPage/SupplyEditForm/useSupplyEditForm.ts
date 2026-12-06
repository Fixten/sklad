import { ApiError } from "@/api/api-error";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import {
  createSupplyFormSchema,
  supplyFormDefaults,
} from "@/features/Supply/SupplyCreate/supplyForm";
import type { SupplyDraft } from "@/features/Supply/SupplyCreate/supplyForm";
import { useSupplyMutations } from "@/features/Supply/useSupply";
import type { SupplyContext } from "@/router/pages/MaterialPage/SuppliesPage/supplyContext";
import { useZodForm } from "@ui/Form";

const supplyFormSchema = createSupplyFormSchema();

export default function useSupplyEditForm(
  supply: SupplyModel,
  context: SupplyContext,
  onDone: (supply: SupplyModel) => void,
) {
  const { updateMutation } = useSupplyMutations();
  const supplierId =
    supply.supplier_id === undefined || supply.supplier_id === null
      ? ""
      : String(supply.supplier_id);
  const form = useZodForm({
    schema: supplyFormSchema,
    defaultValues: {
      ...supplyFormDefaults,
      typeId: String(context.material?.material_type_id ?? ""),
      materialId: String(context.variant?.material_id ?? ""),
      variantId: String(supply.material_variant_id),
      unit: context.unit,
      quantity: String(supply.quantity),
      length: "",
      width: "",
      price: String(supply.purchase_price),
      supplierId,
      description: supply.description ?? "",
      url: supply.url ?? "",
    },
  });

  async function onSubmit(draft: SupplyDraft) {
    form.rootError.clear();

    try {
      const updated = await updateMutation.mutateAsync({
        id: supply.id,
        dto: {
          material_variant_id: draft.variantId,
          quantity: draft.quantity,
          purchase_price: draft.purchasePrice,
          supplier_id: draft.supplierId ?? null,
          description: draft.description ?? "",
          url: draft.url ?? "",
        },
      });
      onDone(updated);
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError
          ? error.message
          : "Не удалось сохранить поставку",
      );
    }
  }

  return { form, onSubmit };
}
