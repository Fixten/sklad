import { ApiError } from "@/api/api-error";
import type { MaterialModel } from "@/features/Material/Material.model";
import type { ProductItemDetailModel } from "@/features/ProductItem/ProductItem.model";
import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import MaterialRows from "@/router/pages/ProductPage/CreateProductPage/MaterialRows";
import {
  createProductItemFormSchema,
  type ProductItemDraft,
} from "@/router/pages/ProductPage/CreateProductPage/productItemForm";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { toastSuccess } from "@ui/Toast";

import { detailToFormValues } from "../detailForm";
import { toPatchDto } from "../patchDto";

interface Props {
  item: ProductItemDetailModel;
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  onDone: () => void;
}

export default function ProductItemEditForm(props: Props) {
  const recordedExisting = props.item.is_recorded_existing;
  const { updateMutation } = useProductItemMutations();
  const schema = createProductItemFormSchema(
    (variantId) => props.variantMap.get(variantId)?.unit,
  );
  const form = useZodForm({
    schema,
    defaultValues: detailToFormValues(props.item),
  });
  const dirtyFields = form.formState.dirtyFields;

  async function onSubmit(values: ProductItemDraft) {
    form.rootError.clear();

    try {
      await updateMutation.mutateAsync({
        dto: toPatchDto(values, dirtyFields, recordedExisting),
        id: props.item.id,
      });
      toastSuccess("Изделие сохранено");
      props.onDone();
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError
          ? error.message
          : "Не удалось сохранить изделие",
      );
    }
  }

  return (
    <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-6">
      <MaterialRows
        variantMap={props.variantMap}
        materialMap={props.materialMap}
        supplies={props.supplies}
        mode={recordedExisting ? "record-existing" : "produce"}
      />

      <FieldGroup className="gap-6">
        <FormInputField
          control={form.control}
          name="actualProductionWorkHours"
          label="Фактические часы производства"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.001"
        />
        <FormInputField
          control={form.control}
          name="additionalCost"
          label="Дополнительные расходы"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          unit="₽"
        />
        <FormInputField control={form.control} name="notes" label="Заметки" />
        <FormInputField
          control={form.control}
          name="modifications"
          label="Изменения"
        />
      </FieldGroup>

      <InlineError message={form.rootError.message} />
      <Button
        type="submit"
        pending={form.formState.isSubmitting}
        pendingLabel="Сохраняем…"
        className="self-start"
      >
        Сохранить
      </Button>
    </Form>
  );
}
