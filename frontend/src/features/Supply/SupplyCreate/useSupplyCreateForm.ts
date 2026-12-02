import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import useSupplierData from "@/features/Supplier/useSupplier";
import useVariantData from "@/features/Variant/useVariant";
import { useZodForm } from "@ui/Form";

import { createSupplyFormSchema, supplyFormDefaults } from "./supplyForm";
import type { SupplyDraft } from "./supplyForm";
import useSupplyCreateSubmit from "./useSupplyCreateSubmit";

const supplyFormSchema = createSupplyFormSchema();

function isSettled(query: {
  isSuccess: boolean;
  isError: boolean;
  isFetching: boolean;
}) {
  return query.isSuccess || (query.isError && !query.isFetching);
}

export default function useSupplyCreateForm() {
  const { submit } = useSupplyCreateSubmit();
  const form = useZodForm({
    schema: supplyFormSchema,
    defaultValues: supplyFormDefaults,
  });
  const [searchParams] = useSearchParams();
  const variants = useVariantData();
  const materials = useMaterialData();
  const suppliers = useSupplierData();
  const variantParam = searchParams.get("variant");
  const supplierParam = searchParams.get("supplier");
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

  useEffect(() => {
    if (prefilled.current || form.formState.isDirty) {
      return;
    }

    const wantsVariant = variantParam !== null;
    const wantsSupplier = supplierParam !== null;
    if (!wantsVariant && !wantsSupplier) {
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
    form.reset({
      ...supplyFormDefaults,
      ...variantPrefill,
      ...supplierPrefill,
    });
  });

  const onSubmit = async (values: SupplyDraft) => {
    form.rootError.clear();

    try {
      await submit(values);
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError
          ? error.message
          : "Не удалось создать поставку",
      );
    }
  };

  return { form, onSubmit };
}
