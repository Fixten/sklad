import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import { useProductTemplateMutations } from "@/features/ProductTemplate/useProductTemplate";
import useVariantData from "@/features/Variant/useVariant";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { toastSuccess } from "@ui/Toast";

import MaterialsSection from "./MaterialsSection";
import {
  createTemplateFormSchema,
  templateFormDefaults,
  type TemplateDraft,
  type TemplateFormValues,
} from "./schema";

export interface TemplateFormProps {
  template?: ProductTemplateModel;
  duplicate?: boolean;
  onDone: () => void;
}

function toFormValues(
  template: ProductTemplateModel,
  duplicate: boolean,
): TemplateFormValues {
  return {
    name: duplicate ? `${template.name} (копия)` : template.name,
    description: template.description ?? "",
    productionInstructions: template.production_instructions ?? "",
    drawingDescription: template.drawing_description ?? "",
    expectedProductionHours:
      template.expected_production_work_hours == null
        ? ""
        : String(template.expected_production_work_hours),
    developmentHours:
      template.development_work_hours == null
        ? ""
        : String(template.development_work_hours),
    materials: template.materials.map((row) => ({
      variantId: String(row.material_variant_id),
      quantity: String(row.quantity),
    })),
  };
}

export default function FullTemplateForm(props: TemplateFormProps) {
  const navigate = useNavigate();
  const variants = useVariantData();
  const { addMutation, updateMutation } = useProductTemplateMutations();
  const isEdit = Boolean(props.template) && !props.duplicate;
  const template = props.template;

  const schema = createTemplateFormSchema(
    (variantId) => variants.getMap().get(variantId)?.unit,
  );
  const form = useZodForm({
    schema,
    defaultValues: template
      ? toFormValues(template, Boolean(props.duplicate))
      : templateFormDefaults,
  });

  async function onSubmit(draft: TemplateDraft) {
    form.rootError.clear();

    try {
      if (isEdit && template) {
        await updateMutation.mutateAsync({
          id: template.id,
          dto: draft,
        });
        toastSuccess("Шаблон сохранён");
        props.onDone();
      } else {
        const created = await addMutation.mutateAsync(draft);
        toastSuccess("Шаблон создан");
        void navigate(
          generatePath(pathsRouter.productTemplate, {
            id: String(created.id),
          }),
        );
      }
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError ? error.message : "Не удалось сохранить",
      );
    }
  }

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex max-w-2xl flex-col gap-6"
    >
      <FieldGroup className="gap-6">
        <FormInputField control={form.control} name="name" label="Название" />
        <FormInputField
          control={form.control}
          name="description"
          label="Описание"
        />
        <FormInputField
          control={form.control}
          name="productionInstructions"
          label="Инструкция по производству"
        />
        <FormInputField
          control={form.control}
          name="drawingDescription"
          label="Описание чертежа"
        />
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <FormInputField
            control={form.control}
            name="expectedProductionHours"
            label="Ожидаемые часы производства"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.001"
          />
          <FormInputField
            control={form.control}
            name="developmentHours"
            label="Часы разработки"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.001"
          />
        </FieldGroup>
      </FieldGroup>

      <MaterialsSection />

      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={addMutation.isPending || updateMutation.isPending}
          pendingLabel="Сохраняем"
        >
          Сохранить
        </Button>
        <Button variant="outline" onClick={props.onDone}>
          Отмена
        </Button>
      </div>
    </Form>
  );
}
