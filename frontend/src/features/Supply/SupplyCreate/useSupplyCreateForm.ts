import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import useSupplierData from "@/features/Supplier/useSupplier";
import { UnitSchema } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import {
  clearFormDraft,
  hasFormDraft,
  readFormDraft,
  writeFormDraft,
} from "@/lib/formDraft";
import { useZodForm } from "@ui/Form";
import { toastInfo } from "@ui/Toast";

import {
  createSupplyBatchFormSchema,
  supplyBatchFormDefaults,
  supplyRowDefaults,
} from "./supplyForm";
import type { SupplyBatchDraft, SupplyBatchFormValues } from "./supplyForm";
import useSupplyCreateSubmit from "./useSupplyCreateSubmit";

const supplyFormSchema = createSupplyBatchFormSchema();

export const SUPPLY_CREATE_DRAFT_KEY = "sklad:draft:supply-create";

function isSettled(query: {
  isSuccess: boolean;
  isError: boolean;
  isFetching: boolean;
}) {
  return query.isSuccess || (query.isError && !query.isFetching);
}

function isRowEmpty(row: SupplyBatchFormValues["rows"][number]) {
  return JSON.stringify(row) === JSON.stringify(supplyRowDefaults);
}

function withDimensionFields(row: SupplyBatchFormValues["rows"][number]) {
  const legacy = row as Partial<SupplyBatchFormValues["rows"][number]>;

  return {
    ...row,
    length: legacy.length ?? "",
    width: legacy.width ?? "",
  };
}

function isDefaultDraft(values: SupplyBatchFormValues) {
  return (
    values.supplierId === "" &&
    values.description === "" &&
    values.rows.length === 1 &&
    isRowEmpty(values.rows[0] ?? supplyRowDefaults)
  );
}

function isDraftShape(values: unknown): values is SupplyBatchFormValues {
  if (!values || typeof values !== "object") return false;
  const v = values as Record<string, unknown>;
  if (typeof v.supplierId !== "string" || typeof v.description !== "string")
    return false;
  if (!Array.isArray(v.rows) || v.rows.length === 0) return false;
  return v.rows.every((row) => {
    if (!row || typeof row !== "object") return false;
    const r = row as Record<string, unknown>;
    return (
      typeof r.typeId === "string" &&
      typeof r.materialId === "string" &&
      typeof r.variantId === "string" &&
      (r.unit === "" || UnitSchema.safeParse(r.unit).success) &&
      typeof r.quantity === "string" &&
      typeof r.price === "string" &&
      typeof r.url === "string"
    );
  });
}

export default function useSupplyCreateForm() {
  const { submit } = useSupplyCreateSubmit();
  const form = useZodForm({
    schema: supplyFormSchema,
    defaultValues: {
      ...supplyBatchFormDefaults,
      rows: [{ ...supplyRowDefaults }],
    },
  });
  const [searchParams] = useSearchParams();
  const variants = useVariantData();
  const materials = useMaterialData();
  const suppliers = useSupplierData();
  const variantParam = searchParams.get("variant");
  const supplierParam = searchParams.get("supplier");
  const wantsVariant = variantParam !== null;
  const wantsSupplier = supplierParam !== null;
  const hasUrlPrefill = wantsVariant || wantsSupplier;
  const variant = variantParam
    ? variants.getActiveData().find((row) => row.id === Number(variantParam))
    : undefined;
  const material = variant
    ? materials.getMap().get(variant.material_id)
    : undefined;
  const supplier = supplierParam
    ? suppliers.getActiveData().find((row) => row.id === Number(supplierParam))
    : undefined;
  const prefilled = useRef(false);
  const prefillApplied = useRef(false);
  const isRestoring = useRef(false);
  const [draftAvailable, setDraftAvailable] = useState(() =>
    hasFormDraft(SUPPLY_CREATE_DRAFT_KEY),
  );

  const saveDraft = useCallback(() => {
    const values = form.getValues();
    if (isDefaultDraft(values)) {
      clearFormDraft(SUPPLY_CREATE_DRAFT_KEY);
      setDraftAvailable(false);
      return;
    }
    writeFormDraft(SUPPLY_CREATE_DRAFT_KEY, values);
    setDraftAvailable(false);
  }, [form]);

  const discardDraft = useCallback(() => {
    clearFormDraft(SUPPLY_CREATE_DRAFT_KEY);
    setDraftAvailable(false);
  }, []);

  useEffect(() => {
    const subscription = form.watch(() => {
      if (isRestoring.current) return;
      saveDraft();
    });
    return () => subscription.unsubscribe();
  }, [form, saveDraft]);

  useEffect(() => {
    if (prefilled.current || form.formState.isDirty) {
      return;
    }

    if (!hasUrlPrefill) {
      return;
    }

    const variantQueries = [variants.query, materials.query];
    const variantReady = !wantsVariant || variantQueries.every(isSettled);
    const supplierReady = !wantsSupplier || isSettled(suppliers.query);
    if (!variantReady || !supplierReady) {
      return;
    }

    const variantPrefill =
      wantsVariant &&
      variantQueries.every((query) => query.isSuccess) &&
      variant &&
      material
        ? {
            typeId: String(material.material_type_id),
            materialId: String(material.id),
            variantId: String(variant.id),
            unit: variant.unit,
          }
        : undefined;
    const supplierPrefill =
      wantsSupplier && suppliers.query.isSuccess && supplier
        ? { supplierId: String(supplier.id) }
        : undefined;

    if (!variantPrefill && !supplierPrefill) {
      return;
    }

    prefilled.current = true;
    prefillApplied.current = true;
    isRestoring.current = true;
    form.reset({
      ...supplyBatchFormDefaults,
      ...(supplierPrefill ?? {}),
      rows: [
        {
          ...supplyRowDefaults,
          ...(variantPrefill ?? {}),
        },
      ],
    });
    isRestoring.current = false;
  });

  const restoreDraft = useCallback(() => {
    const draft = readFormDraft(SUPPLY_CREATE_DRAFT_KEY);
    if (!draft || !isDraftShape(draft.values)) {
      clearFormDraft(SUPPLY_CREATE_DRAFT_KEY);
      setDraftAvailable(false);
      toastInfo("Черновик не удалось восстановить");
      return;
    }

    const values = draft.values;
    const hasUserInput =
      form.formState.isDirty || !isDefaultDraft(form.getValues());
    if (prefillApplied.current || hasUserInput) {
      toastInfo(
        "Чтобы восстановить черновик, откройте пустую форму создания поставки",
      );
      return;
    }

    isRestoring.current = true;
    form.reset(
      { ...values, rows: values.rows.map(withDimensionFields) },
      { keepDefaultValues: true },
    );
    clearFormDraft(SUPPLY_CREATE_DRAFT_KEY);
    setDraftAvailable(false);
    isRestoring.current = false;
  }, [form]);

  const onSubmit = async (values: SupplyBatchDraft) => {
    form.rootError.clear();

    try {
      await submit(values, discardDraft);
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError
          ? error.message
          : "Не удалось создать поставку",
      );
    }
  };

  return {
    form,
    onSubmit,
    saveDraft,
    discardDraft,
    restoreDraft,
    hasDraft: draftAvailable,
  };
}

export type SupplyCreateForm = ReturnType<typeof useSupplyCreateForm>;
