import { useEffect } from "react";
import { useWatch } from "react-hook-form";
import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import useSettings from "@/features/Settings/useSettings";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import { useZodForm } from "@ui/Form";
import { toastSuccess } from "@ui/Toast";

import {
  allocationForRows,
  type SupplyAllocationRow,
} from "../../shared/allocation";
import {
  createUnitFormSchema,
  variantRule,
  type UnitDraft,
} from "../../shared/unitFormSchema";
import {
  materialRowQuantity,
  unitCount,
  type UnitFormMode,
  type UnitFormValues,
} from "../../shared/unitFormValues";
import { productToUnitFormValues } from "../defaults";
import { toExistingDto, toProduceDto } from "../dto";
import { estimateUnitCost } from "../estimate";

function allocationFromDraft(
  mode: UnitFormMode,
  rows: UnitFormValues["materials"],
  variantMap: Map<number, VariantModel>,
  supplies: SupplyModel[],
  count: string,
): SupplyAllocationRow[] | undefined {
  if (mode !== "produce") return undefined;

  return allocationForRows(
    rows.map((row) => ({
      quantity: materialRowQuantity(
        row,
        variantMap.get(Number(row.materialVariantId))?.unit,
      ),
      supplyIds: row.supplyIds.map(Number),
    })),
    supplies,
    unitCount(count),
  );
}

function coveredEstimate(
  allocation: SupplyAllocationRow[] | undefined,
  unitAllocation: SupplyAllocationRow[] | undefined,
  supplies: SupplyModel[],
  hours: string,
  additionalCost: string,
  workHourCost: number | undefined,
): number | undefined {
  if (!allocation || !unitAllocation) return undefined;
  if (allocation.some((row) => row.shortfall > 1e-9)) return undefined;

  return estimateUnitCost(
    unitAllocation,
    new Map(supplies.map((supply) => [supply.id, supply.unit_purchase_cost])),
    hours,
    additionalCost,
    workHourCost,
  );
}

export default function useUnitCreateForm(
  product: ProductTemplateModel,
  variantMap: Map<number, VariantModel>,
  supplies: SupplyModel[],
) {
  const navigate = useNavigate();
  const { createMutation, createBatchMutation } = useProductItemMutations();
  const settings = useSettings();
  const schema = createUnitFormSchema((variantId) =>
    variantRule(variantMap.get(variantId)),
  );
  const form = useZodForm({
    schema,
    defaultValues: productToUnitFormValues(product, supplies),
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

  const allocation = allocationFromDraft(
    mode,
    rows,
    variantMap,
    supplies,
    count,
  );
  const unitAllocation = allocationFromDraft(
    mode,
    rows,
    variantMap,
    supplies,
    "1",
  );
  const estimate = coveredEstimate(
    allocation,
    unitAllocation,
    supplies,
    hours,
    additionalCost,
    settings.query.data?.work_hour_cost,
  );

  useEffect(() => {
    const subscription = form.watch(() => {
      form.rootError.clear();
    });

    return () => subscription.unsubscribe();
  }, [form]);
  const rootError = form.formState.errors.root;
  const rootType = Array.isArray(rootError) ? undefined : rootError?.type;
  const rootMessage = form.rootError.message;
  const inlineRootError = rootType === "submit" ? undefined : rootMessage;
  const submitRootError = rootType === "submit" ? rootMessage : undefined;

  function setMode(nextMode: UnitFormMode) {
    form.setValue("mode", nextMode, {
      shouldDirty: true,
      shouldValidate: false,
    });
  }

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

  async function submitUnit(values: UnitDraft) {
    if (values.mode !== "produce") {
      const unit = await createMutation.mutateAsync(
        toExistingDto(product.id, values),
      );
      return [unit];
    }

    const submittedAllocation = allocationForRows(
      values.materials.map((row) => ({
        quantity: row.actualQuantity,
        supplyIds: row.supplyIds,
      })),
      supplies,
      values.count,
    );
    if (submittedAllocation.some((row) => row.shortfall > 1e-9)) {
      form.rootError.set("Недостаточно материала на выбранных поставках.");
      return undefined;
    }

    return createBatchMutation.mutateAsync(toProduceDto(product.id, values));
  }

  async function onSubmit(values: UnitDraft) {
    form.rootError.clear();

    try {
      const created = await submitUnit(values);
      if (!created) return;

      if (created.length === 1 && created[0]) {
        toastSuccess("Экземпляр создан");
        openUnit(created[0].id);
        return;
      }

      toastSuccess(`Создано экземпляров: ${String(created.length)}`);
      void navigate(
        generatePath(pathsRouter.product, { id: String(product.id) }),
      );
    } catch (error) {
      setSubmitError(error);
    }
  }

  return {
    form,
    mode,
    setMode,
    onSubmit,
    allocation,
    estimate,
    inlineRootError,
    submitRootError,
  };
}
