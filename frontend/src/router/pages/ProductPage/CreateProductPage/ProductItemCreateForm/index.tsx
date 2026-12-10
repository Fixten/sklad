import { useEffect, useRef } from "react";
import { useWatch } from "react-hook-form";
import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import type { MaterialModel } from "@/features/Material/Material.model";
import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import { FormRadioGroup } from "@ui/RadioGroup";
import { toastSuccess } from "@ui/Toast";

import MaterialRows from "../MaterialRows";
import { toBatchDto, toCreateDto } from "../productItemDto";
import {
  createProductItemFormSchema,
  emptyProductItemFormValues,
  templateToFormValues,
  type ProductItemDraft,
  type ProductItemFormValues,
} from "../productItemForm";

interface Props {
  templates: ProductTemplateModel[];
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  initialValues?: ProductItemFormValues;
}

const modeOptions = [
  {
    value: "produce",
    label: "Произвести",
    description: "Спишет материалы с поставок, стоимость рассчитается",
  },
  {
    value: "record-existing",
    label: "Записать существующее",
    description: "Запасы не изменятся, стоимость не рассчитается",
  },
];

export default function ProductItemCreateForm(props: Props) {
  const navigate = useNavigate();
  const { createMutation, createBatchMutation } = useProductItemMutations();
  const schema = createProductItemFormSchema(
    (variantId) => props.variantMap.get(variantId)?.unit,
  );
  const form = useZodForm({
    schema,
    defaultValues: props.initialValues ?? emptyProductItemFormValues,
  });
  const mode = useWatch({ control: form.control, name: "mode" });
  const isBatch = useWatch({ control: form.control, name: "batch" });
  const templateId = useWatch({ control: form.control, name: "templateId" });
  const appliedTemplateId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (appliedTemplateId.current === templateId) return;
    appliedTemplateId.current = templateId;
    const template = props.templates.find(
      (row) => String(row.id) === templateId,
    );
    if (!template) return;

    const values = templateToFormValues(template);
    form.setValue("materials", values.materials);
    form.setValue(
      "actualProductionWorkHours",
      values.actualProductionWorkHours,
    );
  }, [templateId, props.templates, form]);

  async function onSubmit(values: ProductItemDraft) {
    form.rootError.clear();

    try {
      if (values.mode === "produce" && values.batch) {
        const created = await createBatchMutation.mutateAsync(
          toBatchDto(values),
        );
        toastSuccess(`Создано изделий: ${String(created.length)}`);
        void navigate(pathsRouter.products);
      } else {
        const created = await createMutation.mutateAsync(toCreateDto(values));
        toastSuccess("Изделие создано");
        void navigate(
          generatePath(pathsRouter.productItem, { id: String(created.id) }),
        );
      }
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError
          ? error.message
          : "Не удалось создать изделие",
      );
    }
  }

  return (
    <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-6">
      <FieldGroup className="gap-6">
        <FormRadioGroup
          control={form.control}
          name="mode"
          label="Способ создания"
          options={modeOptions}
        />
        <FormOptionPicker
          control={form.control}
          name="templateId"
          label="Шаблон"
          options={props.templates.map((template) => ({
            value: String(template.id),
            label: template.name,
          }))}
        />
        {mode === "produce" ? (
          <>
            <Button
              variant={isBatch ? "secondary" : "outline"}
              className="w-fit"
              aria-pressed={isBatch}
              onClick={() => form.setValue("batch", !isBatch)}
            >
              Партия
            </Button>
            {isBatch ? (
              <FormInputField
                control={form.control}
                name="count"
                label="Количество изделий"
                type="number"
                inputMode="numeric"
                min="1"
                max="100"
                step="1"
              />
            ) : null}
          </>
        ) : null}
      </FieldGroup>

      <MaterialRows
        variantMap={props.variantMap}
        materialMap={props.materialMap}
        supplies={props.supplies}
        showAllocation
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
