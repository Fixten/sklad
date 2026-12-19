import { useWatch } from "react-hook-form";
import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import type { MaterialModel } from "@/features/Material/Material.model";
import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import useSettings from "@/features/Settings/useSettings";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { formatAmount } from "@/lib/amount";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import InputFieldGroup from "@ui/InputFieldGroup";
import { LeaveGuard } from "@ui/LeaveGuard";
import { FormRadioGroup } from "@ui/RadioGroup";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import { allocationForRows } from "../../shared/allocation";
import MaterialRows from "../../shared/MaterialRows";
import {
  createUnitFormSchema,
  variantRule,
  type UnitDraft,
} from "../../shared/unitFormSchema";
import { materialRowQuantity, unitCount } from "../../shared/unitFormValues";
import { productToUnitFormValues } from "../defaults";
import { toExistingDto, toProduceDto } from "../dto";
import { estimateUnitCost } from "../estimate";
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
  const settings = useSettings();
  const schema = createUnitFormSchema((variantId) =>
    variantRule(props.variantMap.get(variantId)),
  );
  const form = useZodForm({
    schema,
    defaultValues: productToUnitFormValues(props.product, props.supplies),
  });
  const mode = useWatch({ control: form.control, name: "mode" });
  const rows = useWatch({ control: form.control, name: "materials" });
  const count = useWatch({ control: form.control, name: "count" });
  const hours = useWatch({
    control: form.control,
    name: "actualProductionWorkHours",
  });
  const additionalCost = useWatch({
    control: form.control,
    name: "additionalCost",
  });

  const allocation =
    mode === "produce"
      ? allocationForRows(
          rows.map((row) => ({
            quantity: materialRowQuantity(
              row,
              props.variantMap.get(Number(row.materialVariantId))?.unit,
            ),
            supplyIds: row.supplyIds.map(Number),
          })),
          props.supplies,
          unitCount(count),
        )
      : undefined;
  const fullyCovered = allocation?.every((row) => row.shortfall <= 1e-9);
  const estimate = fullyCovered
    ? estimateUnitCost(
        allocation,
        new Map(
          props.supplies.map((supply) => [
            supply.id,
            supply.unit_purchase_cost,
          ]),
        ),
        hours,
        additionalCost,
        settings.query.data?.work_hour_cost,
      )
    : undefined;
  const rootError = form.formState.errors.root;
  const rootType =
    rootError && !Array.isArray(rootError) ? rootError.type : undefined;
  const inlineRootError =
    rootType === "submit" ? undefined : form.rootError.message;
  const submitRootError =
    rootType === "submit" ? form.rootError.message : undefined;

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
      const submittedAllocation = allocationForRows(
        values.materials.map((row) => ({
          quantity: row.actualQuantity,
          supplyIds: row.supplyIds,
        })),
        props.supplies,
        values.count,
      );
      if (submittedAllocation.some((row) => row.shortfall > 1e-9)) {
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
      <LeaveGuard
        shouldBlock={form.formState.isDirty && !form.formState.isSubmitting}
      />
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
        allocation={allocation}
      />

      {inlineRootError ? <InlineError message={inlineRootError} /> : null}

      <InputFieldGroup label="Затраты и заметки">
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
      </InputFieldGroup>

      <div className="bg-background border-border sticky bottom-0 flex flex-col gap-3 border-t pt-3 pb-4 sm:static sm:border-t-0 sm:p-0">
        {estimate === undefined ? null : (
          <div className="flex items-baseline gap-2">
            <Typography variant="caption" className="text-muted-foreground">
              Предварительная себестоимость
            </Typography>
            <Typography variant="data">
              {`${formatAmount(estimate)} ₽`}
            </Typography>
          </div>
        )}
        {submitRootError ? <InlineError message={submitRootError} /> : null}
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем…"
          className="self-start"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
