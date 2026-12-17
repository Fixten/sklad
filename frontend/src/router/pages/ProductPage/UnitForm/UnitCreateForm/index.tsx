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
import { FormRadioGroup } from "@ui/RadioGroup";
import { toastSuccess } from "@ui/Toast";

import { allocationForRows } from "../../shared/allocation";
import MaterialRows from "../../shared/MaterialRows";
import {
  createUnitFormSchema,
  variantRule,
  type UnitDraft,
} from "../../shared/unitFormSchema";
import { productToUnitFormValues } from "../defaults";
import { toExistingDto, toProduceDto } from "../dto";
import ProduceSection from "../ProduceSection";

interface Props {
  product: ProductTemplateModel;
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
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

export default function UnitCreateForm(props: Props) {
  const navigate = useNavigate();
  const { createMutation, createBatchMutation } = useProductItemMutations();
  const schema = createUnitFormSchema((variantId) =>
    variantRule(props.variantMap.get(variantId)),
  );
  const form = useZodForm({
    schema,
    defaultValues: productToUnitFormValues(props.product, props.supplies),
  });
  const mode = useWatch({ control: form.control, name: "mode" });

  function setSubmitError(error: unknown) {
    form.rootError.set(
      error instanceof ApiError ? error.message : "Не удалось сохранить",
    );
  }

  function openUnit(unitId: number) {
    void navigate(
      generatePath(pathsRouter.productUnit, { unitId: String(unitId) }),
    );
  }

  async function onSubmit(values: UnitDraft) {
    form.rootError.clear();

    if (values.mode === "produce") {
      const allocation = allocationForRows(
        values.materials.map((row) => ({
          quantity: row.actualQuantity,
          supplyIds: row.supplyIds,
        })),
        props.supplies,
        values.count,
      );
      if (allocation.some((row) => row.shortfall > 1e-9)) {
        form.rootError.set("Недостаточно материала на выбранных поставках.");
        return;
      }

      try {
        const created = await createBatchMutation.mutateAsync(
          toProduceDto(props.product.id, values),
        );
        if (created.length === 1 && created[0]) {
          toastSuccess("Экземпляр создан");
          openUnit(created[0].id);
        } else {
          toastSuccess(`Создано экземпляров: ${String(created.length)}`);
          void navigate(
            generatePath(pathsRouter.product, {
              id: String(props.product.id),
            }),
          );
        }
      } catch (error) {
        setSubmitError(error);
      }
      return;
    }

    try {
      const created = await createMutation.mutateAsync(
        toExistingDto(props.product.id, values),
      );
      toastSuccess("Экземпляр создан");
      openUnit(created.id);
    } catch (error) {
      setSubmitError(error);
    }
  }

  return (
    <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormRadioGroup
        control={form.control}
        name="mode"
        label="Способ создания"
        options={modeOptions}
      />

      {mode === "produce" ? (
        <ProduceSection instructions={props.product.production_instructions} />
      ) : null}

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
          type="text"
          inputMode="decimal"
        />
        <FormInputField
          control={form.control}
          name="additionalCost"
          label="Дополнительные расходы"
          type="text"
          inputMode="decimal"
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
