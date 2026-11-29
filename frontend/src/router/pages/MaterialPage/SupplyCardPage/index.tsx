import { useState } from "react";
import { useParams, useSearchParams } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useSupplierData from "@/features/Supplier/useSupplier";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import { useSupply } from "@/features/Supply/useSupply";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import HiddenMessage from "@/router/pages/MaterialPage/HiddenMessage";
import SupplyCard from "@/router/pages/MaterialPage/SuppliesPage/SupplyCard";
import { resolveSupplyContext } from "@/router/pages/MaterialPage/SuppliesPage/supplyContext";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import Typography from "@ui/Typography";

import SupplyEditForm from "./SupplyEditForm";

export default function SupplyCardPage() {
  const { supplyId } = useParams();
  const [searchParams] = useSearchParams();
  const id = Number(supplyId);
  const validId = Number.isInteger(id) && id > 0;
  const supply = useSupply(id);
  const suppliers = useSupplierData();
  const variants = useVariantData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const [editingId, setEditingId] = useState<number>();
  const [movedVariantId, setMovedVariantId] = useState<number>();
  const variantParam = searchParams.get("variant");
  const back = {
    to:
      variantParam !== null
        ? `${pathsRouter.supplies}?variant=${encodeURIComponent(variantParam)}`
        : pathsRouter.supplies,
    label: "Поставки",
  };

  if (!supply.isLoading && (supply.error || !supply.data)) {
    const notFound =
      !validId ||
      (supply.error instanceof ApiError && supply.error.status === 404);

    return (
      <PageLayout
        back={back}
        title={
          notFound ? "Поставка не найдена" : "Не удалось загрузить поставку"
        }
      />
    );
  }

  if (supply.isLoading || !supply.data) {
    return <PageLayout back={back} title="" />;
  }

  const currentSupply = supply.data;
  const requiresSupplier =
    currentSupply.supplier_id !== null &&
    currentSupply.supplier_id !== undefined;

  if (
    variants.query.error ||
    materials.query.error ||
    types.query.error ||
    (requiresSupplier && suppliers.query.error)
  ) {
    return <PageLayout back={back} title="Не удалось загрузить поставку" />;
  }

  if (
    variants.query.isLoading ||
    materials.query.isLoading ||
    types.query.isLoading ||
    (requiresSupplier && suppliers.query.isLoading)
  ) {
    return <PageLayout back={back} title="" />;
  }

  const supplierMap = suppliers.getMap();
  const variantMap = variants.getMap();
  const context = resolveSupplyContext(currentSupply, {
    variants: variantMap,
    materials: materials.getMap(),
    types: types.getMap(),
    suppliers: supplierMap,
  });
  const title = context.variant?.name ?? "Поставка";
  const currentVariantId = currentSupply.material_variant_id;
  const editing = editingId === currentSupply.id;
  const movedVariant =
    movedVariantId === undefined ? undefined : variantMap.get(movedVariantId);

  function onDone(updated: SupplyModel) {
    setMovedVariantId(
      updated.material_variant_id === currentVariantId
        ? undefined
        : updated.material_variant_id,
    );
    setEditingId(undefined);
  }

  if (editing) {
    return (
      <PageLayout back={back} title={title}>
        <SupplyEditForm
          supply={currentSupply}
          context={context}
          onDone={onDone}
          onCancel={() => setEditingId(undefined)}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      back={back}
      title={title}
      actions={
        currentSupply.deleted_at ? undefined : (
          <Button
            onClick={() => {
              setMovedVariantId(undefined);
              setEditingId(currentSupply.id);
            }}
          >
            Редактировать
          </Button>
        )
      }
    >
      {currentSupply.deleted_at ? <HiddenMessage /> : null}
      {movedVariant ? (
        <Typography>
          {`Поставка перенесена в «${movedVariant.name}»`}
        </Typography>
      ) : null}
      <SupplyCard supply={currentSupply} context={context} showPurchasePrice />
    </PageLayout>
  );
}
